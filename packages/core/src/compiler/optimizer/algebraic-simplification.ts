import { SSA } from '../ssa-ir';
import { SSABinaryInstruction, SSAMoveInstruction } from '../ssa-ir/instructions';
import { SSALiteralNumberValue, SSAValue } from '../ssa-ir/values';
import { toWord } from './constant-folding';
import { Optimization } from './optimization';

/*
Before:
_T0 = a0 + 0
_T1 = b0 * 1
_T2 = c0 * 0

After:
_T0 = a0
_T1 = b0
_T2 = 0
*/
export class AlgebraicSimplification extends Optimization {
  public run(ssa: SSA) {
    const isLiteral = (value: SSAValue, number: number) => value instanceof SSALiteralNumberValue && toWord(value.value) === number;
    let changed = false;
    for (const block of ssa.allBlocks) {
      block.instructions = block.instructions.map(instruction => {
        if (!(instruction instanceof SSABinaryInstruction)) return instruction;
        const { left, right, operation, dest } = instruction;
        let result: SSAValue | undefined;
        if ((operation === '+' || operation === '-') && isLiteral(right, 0)) result = left;
        else if (operation === '+' && isLiteral(left, 0)) result = right;
        else if ((operation === '*' || operation === '/') && isLiteral(right, 1)) result = left;
        else if (operation === '*' && isLiteral(left, 1)) result = right;
        else if (operation === '*' && (isLiteral(left, 0) || isLiteral(right, 0))) result = new SSALiteralNumberValue(0, dest.type);
        if (!result) return instruction;
        changed = true;
        return new SSAMoveInstruction(dest, result);
      });
    }
    return changed;
  }
}

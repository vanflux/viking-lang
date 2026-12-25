import { SSA } from '../ssa-ir';
import { SSABinaryInstruction, SSAInstruction } from '../ssa-ir/instructions';
import { SSALiteralNumberValue, SSAVariable } from '../ssa-ir/values';
import { toWord } from './constant-folding';
import { Optimization } from './optimization';

/*
Before:
_T0 = i0 + 1
_T1 = _T0 - 1

After:
_T0 = i0 + 1
_T1 = i0 + 0
*/
export class OffsetReassociation extends Optimization {
  public run(ssa: SSA) {
    const offsetOf = (instruction: SSAInstruction): [SSAVariable, number] | undefined => {
      if (!(instruction instanceof SSABinaryInstruction)) return undefined;
      const { left, right, operation } = instruction;
      if (operation === '+' && left instanceof SSAVariable && right instanceof SSALiteralNumberValue) return [left, right.value];
      if (operation === '+' && left instanceof SSALiteralNumberValue && right instanceof SSAVariable) return [right, left.value];
      if (operation === '-' && left instanceof SSAVariable && right instanceof SSALiteralNumberValue) return [left, -right.value];
      return undefined;
    };
    const offsets = new Map<SSAVariable, [SSAVariable, number]>();
    for (const block of ssa.allBlocks) {
      for (const instruction of block.instructions) {
        const offset = offsetOf(instruction);
        if (offset) offsets.set(instruction.dest!, offset);
      }
    }
    let changed = false;
    for (const block of ssa.allBlocks) {
      block.instructions = block.instructions.map(instruction => {
        const offset = offsetOf(instruction);
        const inner = offset && offsets.get(offset[0]);
        if (!offset || !inner) return instruction;
        changed = true;
        const literal = new SSALiteralNumberValue(toWord(inner[1] + offset[1]), instruction.dest!.type);
        return new SSABinaryInstruction(instruction.dest!, inner[0], literal, '+');
      });
    }
    return changed;
  }
}

import { SSA } from '../ssa-ir';
import { SSABinaryInstruction, SSAInstruction } from '../ssa-ir/instructions';
import { SSALiteralNumberValue, SSAVariable } from '../ssa-ir/values';
import { toWord } from './constant-folding';
import { Optimization } from './optimization';

/*
Before:
_T1 = b0 * 8

After:
_T2 = b0 + b0
_T3 = _T2 + _T2
_T1 = _T3 + _T3
*/
export class PowerOfTwoMultiplication extends Optimization {
  public run(ssa: SSA) {
    let changed = false;
    for (const block of ssa.allBlocks) {
      const instructions: SSAInstruction[] = [];
      for (const instruction of block.instructions) {
        if (!(instruction instanceof SSABinaryInstruction) || instruction.operation !== '*') {
          instructions.push(instruction);
          continue;
        }
        const { left, right } = instruction;
        const variable = left instanceof SSAVariable ? left : right instanceof SSAVariable ? right : undefined;
        const literal = left instanceof SSALiteralNumberValue ? left : right instanceof SSALiteralNumberValue ? right : undefined;
        const power = variable && literal ? Math.log2(toWord(literal.value)) : NaN;
        if (!variable || !Number.isInteger(power) || power < 1) {
          instructions.push(instruction);
          continue;
        }
        let value = variable;
        for (let i = 1; i <= power; i++) {
          const dest = i === power ? instruction.dest : block.getTmp(true);
          instructions.push(new SSABinaryInstruction(dest, value, value, '+'));
          value = dest;
        }
        changed = true;
      }
      block.instructions = instructions;
    }
    return changed;
  }
}

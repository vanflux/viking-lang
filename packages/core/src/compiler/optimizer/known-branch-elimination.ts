import { SSA } from '../ssa-ir';
import { SSABranchGoInstruction, SSABranchNZInstruction, SSAMoveInstruction } from '../ssa-ir/instructions';
import { SSALiteralNumberValue, SSAVariable } from '../ssa-ir/values';
import { toWord } from './constant-folding';
import { Optimization } from './optimization';

/*
Before:
_T0 = 1
BR.NZ _T0 f_1(a0) f_2()
...
BR.NZ b0 f_3(c0) f_3(c0)

After:
_T0 = 1
BR.GO f_1(a0)
...
BR.GO f_3(c0)
*/
export class KnownBranchElimination extends Optimization {
  public run(ssa: SSA) {
    const constants = new Map<SSAVariable, number>();
    for (const block of ssa.allBlocks) {
      for (const instruction of block.instructions) {
        if (instruction instanceof SSAMoveInstruction && instruction.input instanceof SSALiteralNumberValue) {
          constants.set(instruction.dest, toWord(instruction.input.value));
        }
      }
    }
    let changed = false;
    for (const block of ssa.allBlocks) {
      block.instructions = block.instructions.map(instruction => {
        if (!(instruction instanceof SSABranchNZInstruction)) return instruction;
        const { input, destTrue, paramsTrue, destFalse, paramsFalse } = instruction;
        const sameTarget = destTrue === destFalse && paramsTrue.every((param, i) => param === paramsFalse[i]);
        if (!sameTarget && !constants.has(input)) return instruction;
        changed = true;
        if (sameTarget || constants.get(input) !== 0) return new SSABranchGoInstruction(destTrue, paramsTrue);
        return new SSABranchGoInstruction(destFalse, paramsFalse);
      });
    }
    return changed;
  }
}

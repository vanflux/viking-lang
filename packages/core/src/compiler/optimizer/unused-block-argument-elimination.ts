import { SSA } from '../ssa-ir';
import { SSABlock } from '../ssa-ir/blocks';
import { SSABranchGoInstruction, SSABranchNZInstruction } from '../ssa-ir/instructions';
import { Optimization } from './optimization';

/*
Before:
BR.GO f_1(a0, b0)

f_1(int a0, int b0):
RET b0

After:
BR.GO f_1(b0)

f_1(int b0):
RET b0
*/
export class UnusedBlockArgumentElimination extends Optimization {
  public run(ssa: SSA) {
    const unused = new Map<SSABlock, number[]>();
    for (const block of ssa.allBlocks) {
      if (block.seq === 0) continue;
      const used = new Set(block.instructions.flatMap(instruction => instruction.uses()));
      const indexes = block.args.flatMap((arg, i) => (used.has(arg.variable) ? [] : [i]));
      if (indexes.length > 0) unused.set(block, indexes);
    }
    for (const block of ssa.allBlocks) {
      for (const instruction of block.instructions) {
        if (instruction instanceof SSABranchGoInstruction && unused.has(instruction.target)) {
          instruction.params = instruction.params.filter((_, i) => !unused.get(instruction.target)!.includes(i));
        } else if (instruction instanceof SSABranchNZInstruction) {
          if (unused.has(instruction.destTrue)) {
            instruction.paramsTrue = instruction.paramsTrue.filter((_, i) => !unused.get(instruction.destTrue)!.includes(i));
          }
          if (unused.has(instruction.destFalse)) {
            instruction.paramsFalse = instruction.paramsFalse.filter((_, i) => !unused.get(instruction.destFalse)!.includes(i));
          }
        }
      }
    }
    for (const [block, indexes] of unused) {
      block.args = block.args.filter((_, i) => !indexes.includes(i));
    }
    return unused.size > 0;
  }
}

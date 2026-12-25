import { SSA } from '../ssa-ir';
import { SSABlock } from '../ssa-ir/blocks';
import { SSABranchGoInstruction, SSABranchNZInstruction, SSACallInstruction } from '../ssa-ir/instructions';
import { Optimization } from './optimization';

/*
Before:
main_0():
RET 0

unused_0(int a0):
RET a0

After:
main_0():
RET 0
*/
export class UnreachableBlockElimination extends Optimization {
  public run(ssa: SSA) {
    const mainBlock = ssa.blocksPerFunction.get('main')?.[0];
    if (!mainBlock) return false;
    const reached = new Set<SSABlock>([mainBlock]);
    for (const block of reached) {
      for (const instruction of block.instructions) {
        if (instruction instanceof SSABranchGoInstruction) reached.add(instruction.target);
        if (instruction instanceof SSABranchNZInstruction) reached.add(instruction.destTrue).add(instruction.destFalse);
        if (instruction instanceof SSACallInstruction) reached.add(instruction.func);
      }
    }
    const blockCount = ssa.allBlocks.length;
    ssa.allBlocks = ssa.allBlocks.filter(block => reached.has(block));
    for (const [functionId, blocks] of ssa.blocksPerFunction) {
      const kept = blocks.filter(block => reached.has(block));
      if (kept.length > 0) ssa.blocksPerFunction.set(functionId, kept);
      else ssa.blocksPerFunction.delete(functionId);
    }
    return ssa.allBlocks.length !== blockCount;
  }
}

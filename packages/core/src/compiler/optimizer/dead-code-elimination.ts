import { SSA } from '../ssa-ir';
import { Optimization } from './optimization';
import { SSAVariable } from '../ssa-ir/values';

export class DeadCodeElimination extends Optimization {
  public run(ssa: SSA) {
    const used = new Set<SSAVariable>();
    for (const block of ssa.allBlocks) {
      for (const instruction of block.instructions) {
        instruction.uses().forEach(variable => used.add(variable));
      }
    }
    let changed = false;
    for (const block of ssa.allBlocks) {
      const kept = block.instructions.filter(instruction => instruction.hasSideEffects || !instruction.dest || used.has(instruction.dest));
      if (kept.length !== block.instructions.length) changed = true;
      block.instructions = kept;
    }
    return changed;
  }
}

import { SSA } from '../ssa-ir';
import { SSABlock } from '../ssa-ir/blocks';
import {
  SSABranchGoInstruction,
  SSABranchInstruction,
  SSABranchNZInstruction,
  SSAMoveInstruction,
  SSARetInstruction,
} from '../ssa-ir/instructions';
import { Optimization } from './optimization';

/*
Before:
f_0(int a0):
_T0 = a0 + 5
BR.GO f_1(_T0)

f_1(int r0):
_T1 = r0 + r0
RET _T1

After:
f_0(int a0):
_T0 = a0 + 5
r0 = _T0
_T1 = r0 + r0
RET _T1

f_1(int r0):
*/
export class BlockMerging extends Optimization {
  public run(ssa: SSA) {
    const predecessors = new Map<SSABlock, number>();
    for (const block of ssa.allBlocks) {
      for (const instruction of block.instructions) {
        const targets =
          instruction instanceof SSABranchGoInstruction
            ? [instruction.target]
            : instruction instanceof SSABranchNZInstruction
            ? [instruction.destTrue, instruction.destFalse]
            : [];
        targets.forEach(target => predecessors.set(target, (predecessors.get(target) ?? 0) + 1));
      }
    }
    let changed = false;
    for (const block of ssa.allBlocks) {
      const jump = block.instructions[block.instructions.length - 1];
      if (!(jump instanceof SSABranchGoInstruction)) continue;
      const next = jump.target;
      const nextLast = next.instructions[next.instructions.length - 1];
      if (next === block || next.seq === 0 || predecessors.get(next) !== 1) continue;
      if (!(nextLast instanceof SSABranchInstruction || nextLast instanceof SSARetInstruction)) continue;
      block.instructions = [
        ...block.instructions.slice(0, -1),
        ...next.args.map((arg, i) => new SSAMoveInstruction(arg.variable, jump.params[i])),
        ...next.instructions,
      ];
      block.variables.unshift(...next.variables);
      next.instructions = [];
      changed = true;
    }
    return changed;
  }
}

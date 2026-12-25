import { SSA } from '../ssa-ir';
import { SSARetInstruction } from '../ssa-ir/instructions';
import { Optimization } from './optimization';

/*
Before:
_T0 = a0 + 1
RET _T0
_T1 = a0 * 3
BR.GO f_2(_T1)

After:
_T0 = a0 + 1
RET _T0
*/
export class CodeAfterReturnElimination extends Optimization {
  public run(ssa: SSA) {
    let changed = false;
    for (const block of ssa.allBlocks) {
      const index = block.instructions.findIndex(instruction => instruction instanceof SSARetInstruction);
      if (index < 0 || index === block.instructions.length - 1) continue;
      block.instructions = block.instructions.slice(0, index + 1);
      changed = true;
    }
    return changed;
  }
}

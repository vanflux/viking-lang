import { SSA } from '../ssa-ir';
import { Optimization } from './optimization';
import { SSAMoveInstruction } from '../ssa-ir/instructions';
import { SSALiteralNumberValue, SSAValue, SSAVariable } from '../ssa-ir/values';

/*
Before:
b0 = a0
c0 = 5
_T0 = b0 + c0

After:
b0 = a0
c0 = 5
_T0 = a0 + 5
*/
export class CopyPropagation extends Optimization {
  public run(ssa: SSA) {
    const copies = new Map<SSAVariable, SSAValue>();
    for (const block of ssa.allBlocks) {
      for (const instruction of block.instructions) {
        if (
          instruction instanceof SSAMoveInstruction &&
          (instruction.input instanceof SSAVariable || instruction.input instanceof SSALiteralNumberValue)
        ) {
          copies.set(instruction.dest, instruction.input);
        }
      }
    }
    let changed = false;
    for (const block of ssa.allBlocks) {
      for (const instruction of block.instructions) {
        for (const use of instruction.uses()) {
          let value = copies.get(use);
          while (value instanceof SSAVariable && copies.has(value)) value = copies.get(value);
          if (value && instruction.replaceUse(use, value)) changed = true;
        }
      }
    }
    return changed;
  }
}

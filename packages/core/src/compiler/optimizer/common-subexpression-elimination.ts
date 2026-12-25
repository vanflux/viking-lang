import { SSA } from '../ssa-ir';
import {
  SSABinaryInstruction,
  SSAFrameAddressInstruction,
  SSAInstruction,
  SSAMoveInstruction,
  SSAUnaryInstruction,
} from '../ssa-ir/instructions';
import { SSALiteralNumberValue, SSASymbolValue, SSAValue } from '../ssa-ir/values';
import { Optimization } from './optimization';

/*
Before:
_T0 = &console_writec
_T1 = a0 + b0
STORE _T0, _T1
_T2 = &console_writec
_T3 = a0 + b0
STORE _T2, _T3

After:
_T0 = &console_writec
_T1 = a0 + b0
STORE _T0, _T1
_T2 = _T0
_T3 = _T1
STORE _T2, _T3
*/
export class CommonSubexpressionElimination extends Optimization {
  public run(ssa: SSA) {
    const same = (x: SSAValue, y: SSAValue) =>
      x === y ||
      (x instanceof SSALiteralNumberValue && y instanceof SSALiteralNumberValue && x.value === y.value) ||
      (x instanceof SSASymbolValue && y instanceof SSASymbolValue && x.name === y.name);
    const matches = (x: SSAInstruction, y: SSAInstruction) => {
      if (x instanceof SSABinaryInstruction && y instanceof SSABinaryInstruction) {
        return x.operation === y.operation && same(x.left, y.left) && same(x.right, y.right);
      }
      if (x instanceof SSAUnaryInstruction && y instanceof SSAUnaryInstruction) {
        return x.operation === y.operation && same(x.input, y.input);
      }
      if (x instanceof SSAMoveInstruction && y instanceof SSAMoveInstruction) {
        return x.input instanceof SSASymbolValue && same(x.input, y.input);
      }
      if (x instanceof SSAFrameAddressInstruction && y instanceof SSAFrameAddressInstruction) {
        return x.offsetWords === y.offsetWords && x.sizeWords === y.sizeWords;
      }
      return false;
    };
    let changed = false;
    for (const block of ssa.allBlocks) {
      block.instructions = block.instructions.map((instruction, i) => {
        const earlier = block.instructions.slice(0, i).find(other => matches(other, instruction));
        if (!earlier) return instruction;
        changed = true;
        return new SSAMoveInstruction(instruction.dest!, earlier.dest!);
      });
    }
    return changed;
  }
}

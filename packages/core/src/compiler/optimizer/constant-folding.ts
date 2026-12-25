import { SSA } from '../ssa-ir';
import { Optimization } from './optimization';
import { SSABinaryInstruction, SSAMoveInstruction, SSAUnaryInstruction } from '../ssa-ir/instructions';
import { SSALiteralNumberValue } from '../ssa-ir/values';

export const toWord = (value: number) => (value << 16) >> 16;

const BINARY: Record<string, (x: number, y: number) => number | undefined> = {
  '+': (x, y) => x + y,
  '-': (x, y) => x - y,
  '*': (x, y) => x * y,
  '/': (x, y) => (y === 0 || (x === -32768 && y === -1) ? undefined : Math.trunc(x / y)),
  '<': (x, y) => (x < y ? 1 : 0),
  '>': (x, y) => (x > y ? 1 : 0),
  '<u': (x, y) => ((x & 0xffff) < (y & 0xffff) ? 1 : 0),
  '&': (x, y) => x & y,
  '|': (x, y) => x | y,
};

const UNARY: Record<string, (x: number) => number> = {
  '-': x => -x,
};

/*
Before:
_T0 = 2 * 3
_T1 = - 5
_T2 = 30000 + 30000

After:
_T0 = 6
_T1 = -5
_T2 = -5536
*/
export class ConstantFolding extends Optimization {
  public run(ssa: SSA) {
    let changed = false;
    for (const block of ssa.allBlocks) {
      block.instructions = block.instructions.map(instruction => {
        let result: number | undefined;
        if (
          instruction instanceof SSABinaryInstruction &&
          instruction.left instanceof SSALiteralNumberValue &&
          instruction.right instanceof SSALiteralNumberValue
        ) {
          result = BINARY[instruction.operation]?.(toWord(instruction.left.value), toWord(instruction.right.value));
        } else if (instruction instanceof SSAUnaryInstruction && instruction.input instanceof SSALiteralNumberValue) {
          result = UNARY[instruction.operation]?.(toWord(instruction.input.value));
        }
        if (result === undefined) return instruction;
        changed = true;
        return new SSAMoveInstruction(instruction.dest!, new SSALiteralNumberValue(toWord(result), instruction.dest!.type));
      });
    }
    return changed;
  }
}

import { SSA } from '../ssa-ir';
import { SSABlock } from '../ssa-ir/blocks';
import { SSABranchGoInstruction, SSABranchNZInstruction } from '../ssa-ir/instructions';
import { SSAVariable } from '../ssa-ir/values';
import { Optimization } from './optimization';

/*
Before:
f_0(int a0):
BR.NZ a0 f_1(a0) f_2(a0)

f_2(int b0):
BR.GO f_3(b0)

After:
f_0(int a0):
BR.NZ a0 f_1(a0) f_3(a0)

f_2(int b0):
BR.GO f_3(b0)
*/
export class EmptyBlockSkipping extends Optimization {
  public run(ssa: SSA) {
    const jumps = new Map<SSABlock, SSABranchGoInstruction>();
    for (const block of ssa.allBlocks) {
      const [instruction] = block.instructions;
      if (
        block.instructions.length === 1 &&
        instruction instanceof SSABranchGoInstruction &&
        instruction.target !== block &&
        instruction.params.every(param => block.args.some(arg => arg.variable === param))
      ) {
        jumps.set(block, instruction);
      }
    }
    let changed = false;
    const skip = (target: SSABlock, params: SSAVariable[]): [SSABlock, SSAVariable[]] => {
      const jump = jumps.get(target);
      if (!jump || jumps.has(jump.target)) return [target, params];
      changed = true;
      return [jump.target, jump.params.map(param => params[target.args.findIndex(arg => arg.variable === param)])];
    };
    for (const block of ssa.allBlocks) {
      for (const instruction of block.instructions) {
        if (instruction instanceof SSABranchGoInstruction) {
          [instruction.target, instruction.params] = skip(instruction.target, instruction.params);
        } else if (instruction instanceof SSABranchNZInstruction) {
          [instruction.destTrue, instruction.paramsTrue] = skip(instruction.destTrue, instruction.paramsTrue);
          [instruction.destFalse, instruction.paramsFalse] = skip(instruction.destFalse, instruction.paramsFalse);
        }
      }
    }
    return changed;
  }
}

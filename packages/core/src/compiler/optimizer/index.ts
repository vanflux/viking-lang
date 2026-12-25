import { SSA } from '../ssa-ir';
import { ConstantFolding } from './constant-folding';
import { CopyPropagation } from './copy-propagation';
import { DeadCodeElimination } from './dead-code-elimination';
import { Optimization } from './optimization';
import { UnreachableBlockElimination } from './unreachable-block-elimination';

export * from './optimization';

export const OPTIMIZATIONS: Optimization[] = [
  new ConstantFolding(),
  new CopyPropagation(),
  new DeadCodeElimination(),
  new UnreachableBlockElimination(),
];

export function optimize(ssa: SSA, optimizations = OPTIMIZATIONS) {
  let changed = true;
  while (changed) {
    changed = false;
    for (const optimization of optimizations) {
      if (optimization.run(ssa)) changed = true;
    }
  }
}

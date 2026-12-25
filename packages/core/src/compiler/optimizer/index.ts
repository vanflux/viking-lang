import { SSA } from '../ssa-ir';
import { AlgebraicSimplification } from './algebraic-simplification';
import { BlockMerging } from './block-merging';
import { CodeAfterReturnElimination } from './code-after-return-elimination';
import { CommonSubexpressionElimination } from './common-subexpression-elimination';
import { ConstantFolding } from './constant-folding';
import { CopyPropagation } from './copy-propagation';
import { DeadCodeElimination } from './dead-code-elimination';
import { EmptyBlockSkipping } from './empty-block-skipping';
import { KnownBranchElimination } from './known-branch-elimination';
import { OffsetReassociation } from './offset-reassociation';
import { Optimization } from './optimization';
import { PowerOfTwoMultiplication } from './power-of-two-multiplication';
import { UnreachableBlockElimination } from './unreachable-block-elimination';
import { UnusedBlockArgumentElimination } from './unused-block-argument-elimination';

export * from './optimization';

export const OPTIMIZATIONS: Optimization[] = [
  new ConstantFolding(),
  new AlgebraicSimplification(),
  new PowerOfTwoMultiplication(),
  new OffsetReassociation(),
  new CommonSubexpressionElimination(),
  new CopyPropagation(),
  new CodeAfterReturnElimination(),
  new DeadCodeElimination(),
  new KnownBranchElimination(),
  new EmptyBlockSkipping(),
  new BlockMerging(),
  new UnusedBlockArgumentElimination(),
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

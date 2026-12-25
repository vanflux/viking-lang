import { SSA } from '../ssa-ir';

export abstract class Optimization {
  public abstract run(ssa: SSA): boolean;
}

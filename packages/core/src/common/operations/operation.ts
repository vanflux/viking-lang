import { Simulation } from '../../simulator';

export type Operation = BasicOperation | PseudoOperation;

export abstract class BasicOperation {
  abstract getName(): string;
  abstract getOpcode(): number;
  isPseudo() {
    return false;
  }
  affectsCarry() {
    return false;
  }
  getMaxImmediate() {
    return 127;
  }
  abstract supportR(): boolean;
  abstract supportI(): boolean;
  abstract executeR(simulation: Simulation, rst: string, rsa: string, rsb: string): void;
  abstract executeI(simulation: Simulation, rst: string, immediate: number): void;
}

export class PseudoOperation {
  constructor(private name: string) {}
  getName() {
    return this.name;
  }
  isPseudo() {
    return true;
  }
}

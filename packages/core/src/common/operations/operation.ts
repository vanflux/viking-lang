import { Simulation } from '../../simulator';

export interface Doc {
  signature: string;
  description: string;
  example: string;
}

export interface NamedDoc extends Doc {
  name: string;
}

export type Operation = BasicOperation | PseudoOperation;

export abstract class BasicOperation {
  abstract getName(): string;
  abstract getOpcode(): number;
  abstract getDoc(): Doc;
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
  constructor(private name: string, private doc: Doc) {}
  getName() {
    return this.name;
  }
  getDoc() {
    return this.doc;
  }
  isPseudo() {
    return true;
  }
}

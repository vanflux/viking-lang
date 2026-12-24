import { Simulation } from '../../../simulator';
import { BasicOperation, Doc } from '../operation';

export class B_Or extends BasicOperation {
  getName() {
    return 'or';
  }
  getOpcode() {
    return 0x1000;
  }
  getDoc(): Doc {
    return {
      signature: 'or rst, rsa, rsb\nor rst, imm',
      description: 'Bitwise OR. The immediate form is zero-extended (0 to 255).',
      example: 'or r1, r2, r3\nor r1, 0x80',
    };
  }
  getMaxImmediate() {
    return 255;
  }
  supportR() {
    return true;
  }
  supportI() {
    return true;
  }
  executeR(simulation: Simulation, rst: string, rsa: string, rsb: string) {
    let registerBank = simulation.getRegisterBank();

    registerBank.setValue(rst, registerBank.getValue(rsa) | registerBank.getValue(rsb));
  }
  executeI(simulation: Simulation, rst: string, immediate: number): void {
    let registerBank = simulation.getRegisterBank();

    registerBank.setValue(rst, registerBank.getValue(rst) | (immediate & 0xff));
  }
}

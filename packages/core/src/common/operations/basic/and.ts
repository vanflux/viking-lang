import { Simulation } from '../../../simulator';
import { BasicOperation, Doc } from '../operation';

export class B_And extends BasicOperation {
  getName() {
    return 'and';
  }
  getOpcode() {
    return 0x0000;
  }
  getDoc(): Doc {
    return {
      signature: 'and rst, rsa, rsb\nand rst, imm',
      description: 'Bitwise AND. The immediate form is zero-extended (0 to 255).',
      example: 'and r1, r2, r3\nand r1, 0xff',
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

    registerBank.setValue(rst, registerBank.getUValue(rsa) & registerBank.getUValue(rsb));
  }
  executeI(simulation: Simulation, rst: string, immediate: number): void {
    let registerBank = simulation.getRegisterBank();

    registerBank.setValue(rst, registerBank.getUValue(rst) & (immediate & 0xff));
  }
}

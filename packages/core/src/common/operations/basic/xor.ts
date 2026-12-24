import { Simulation } from '../../../simulator';
import { BasicOperation, Doc } from '../operation';

export class B_Xor extends BasicOperation {
  getName() {
    return 'xor';
  }
  getOpcode() {
    return 0x2000;
  }
  getDoc(): Doc {
    return {
      signature: 'xor rst, rsa, rsb\nxor rst, imm',
      description: 'Bitwise XOR. The immediate is sign-extended, so `xor r1, -1` inverts every bit.',
      example: 'xor r1, r2, r3\nxor r1, 1',
    };
  }
  supportR() {
    return true;
  }
  supportI() {
    return true;
  }
  executeR(simulation: Simulation, rst: string, rsa: string, rsb: string) {
    let registerBank = simulation.getRegisterBank();

    registerBank.setValue(rst, registerBank.getUValue(rsa) ^ registerBank.getUValue(rsb));
  }
  executeI(simulation: Simulation, rst: string, immediate: number): void {
    let registerBank = simulation.getRegisterBank();

    registerBank.setValue(rst, registerBank.getUValue(rst) ^ immediate);
  }
}

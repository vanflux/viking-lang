import { Simulation } from '../../../simulator';
import { BasicOperation, Doc } from '../operation';

export class B_Slt extends BasicOperation {
  getName() {
    return 'slt';
  }
  getOpcode() {
    return 0x3000;
  }
  getDoc(): Doc {
    return {
      signature: 'slt rst, rsa, rsb\nslt rst, imm',
      description: 'Set if less than (signed): rst becomes 1 when rsa < rsb (or rst < imm), else 0.',
      example: 'slt r1, r2, r3\nslt r1, 10',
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

    registerBank.setValue(rst, registerBank.getValue(rsa) < registerBank.getValue(rsb) ? 1 : 0);
  }
  executeI(simulation: Simulation, rst: string, immediate: number): void {
    let registerBank = simulation.getRegisterBank();

    registerBank.setValue(rst, registerBank.getValue(rst) < immediate ? 1 : 0);
  }
}

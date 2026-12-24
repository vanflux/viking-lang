import { Simulation } from '../../../simulator';
import { BasicOperation, Doc } from '../operation';

export class B_Bez extends BasicOperation {
  getName() {
    return 'bez';
  }
  getOpcode() {
    return 0xc000;
  }
  getDoc(): Doc {
    return {
      signature: 'bez rcond, raddr\nbez rcond, label\nbez rcond, offset',
      description:
        'Branches when rcond is zero: to the address in raddr, to a label, or by a byte offset counted from the next instruction.',
      example: 'bez r1, done\nbez r1, 4',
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

    if (registerBank.getValue(rsa) === 0) {
      simulation.setPC(registerBank.getValue(rsb) - 2);
    }
  }
  executeI(simulation: Simulation, rst: string, immediate: number): void {
    let registerBank = simulation.getRegisterBank();

    if (registerBank.getValue(rst) === 0) {
      simulation.setPC(simulation.getPC() + immediate);
    }
  }
}

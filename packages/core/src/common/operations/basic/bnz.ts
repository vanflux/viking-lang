import { Simulation } from '../../../simulator';
import { BasicOperation, Doc } from '../operation';

export class B_Bnz extends BasicOperation {
  getName() {
    return 'bnz';
  }
  getOpcode() {
    return 0xd000;
  }
  getDoc(): Doc {
    return {
      signature: 'bnz rcond, raddr\nbnz rcond, label\nbnz rcond, offset',
      description:
        'Branches when rcond is not zero: to the address in raddr, to a label, or by a byte offset counted from the next instruction. `bnz sp, label` always jumps.',
      example: 'bnz r1, loop\nbnz sp, lr',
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

    if (registerBank.getValue(rsa) !== 0) {
      simulation.setPC(registerBank.getValue(rsb) - 2);
    }
  }
  executeI(simulation: Simulation, rst: string, immediate: number): void {
    let registerBank = simulation.getRegisterBank();

    if (registerBank.getValue(rst) !== 0) {
      simulation.setPC(simulation.getPC() + immediate);
    }
  }
}

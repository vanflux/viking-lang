import { Simulation } from '../../../simulator';
import { BasicOperation, Doc } from '../operation';

export class B_Ldw extends BasicOperation {
  getName() {
    return 'ldw';
  }
  getOpcode() {
    return 0x4002;
  }
  getDoc(): Doc {
    return {
      signature: 'ldw rst, raddr\nldw rst, addr',
      description: 'Loads the word at the address in raddr, or at a label or literal address, into rst.',
      example: 'ldw r1, sp\nldw r2, counter',
    };
  }
  supportR() {
    return true;
  }
  supportI() {
    return false;
  }
  executeR(simulation: Simulation, rst: string, rsa: string, rsb: string) {
    let registerBank = simulation.getRegisterBank();
    let memory = simulation.getMemory();

    let value = memory.readWord(registerBank.getUValue(rsb));
    if (simulation.isWaitingIO()) return;
    registerBank.setValue(rst, value);
  }
  executeI(simulation: Simulation, rst: string, immediate: number): void {
    throw new Error('Method not implemented.');
  }
}

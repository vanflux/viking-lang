import { Simulation } from '../../../simulator';
import { BasicOperation, Doc } from '../operation';

export class B_Stb extends BasicOperation {
  getName() {
    return 'stb';
  }
  getOpcode() {
    return 0x1002;
  }
  getDoc(): Doc {
    return {
      signature: 'stb rsrc, raddr\nstb rsrc, addr',
      description: 'Stores the low byte of rsrc at the address in raddr, or at a label or literal address.',
      example: 'stb r1, r2\nstb r1, console_writec',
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

    memory.writeByte(registerBank.getUValue(rsb), registerBank.getUValue(rsa));
  }
  executeI(simulation: Simulation, rst: string, immediate: number): void {
    throw new Error('Method not implemented.');
  }
}

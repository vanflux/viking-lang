import { Simulation } from '../../../simulator';
import { BasicOperation, Doc } from '../operation';

export class B_Ldr extends BasicOperation {
  getName() {
    return 'ldr';
  }
  getOpcode() {
    return 0x8000;
  }
  getDoc(): Doc {
    return {
      signature: 'ldr rst, imm',
      description: 'Loads a sign-extended 8-bit immediate (-128 to 127) into rst. Prefer `ldi`, which takes any value or label.',
      example: 'ldr r1, 42',
    };
  }
  getMaxImmediate() {
    return 255;
  }
  supportR() {
    return false;
  }
  supportI() {
    return true;
  }
  executeR(simulation: Simulation, rst: string, rsa: string, rsb: string): void {
    throw new Error('Method not implemented.');
  }
  executeI(simulation: Simulation, rst: string, immediate: number): void {
    let registerBank = simulation.getRegisterBank();

    registerBank.setValue(rst, immediate);
  }
}

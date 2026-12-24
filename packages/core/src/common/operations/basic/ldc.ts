import { Simulation } from '../../../simulator';
import { BasicOperation, Doc } from '../operation';

export class B_Ldc extends BasicOperation {
  getName() {
    return 'ldc';
  }
  getOpcode() {
    return 0x9000;
  }
  getDoc(): Doc {
    return {
      signature: 'ldc rst, imm',
      description: 'Shifts rst left by 8 bits and puts the 8-bit immediate in the low byte. Two `ldc` load a 16-bit constant.',
      example: 'ldc r1, 0x12\nldc r1, 0x34',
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

    registerBank.setValue(rst, (registerBank.getUValue(rst) << 8) | (immediate & 0xff));
  }
}

import { Simulation } from '../../../simulator';
import { BasicOperation, Doc } from '../operation';

export class B_Lsr extends BasicOperation {
  getName() {
    return 'lsr';
  }
  getOpcode() {
    return 0xa000;
  }
  getDoc(): Doc {
    return {
      signature: 'lsr rst, rsa',
      description: 'Logical shift right by one bit. The bit shifted out goes to the carry.',
      example: 'lsr r1, r1',
    };
  }
  affectsCarry() {
    return true;
  }
  supportR() {
    return true;
  }
  supportI() {
    return false;
  }
  executeR(simulation: Simulation, rst: string, rsa: string, rsb: string) {
    let registerBank = simulation.getRegisterBank();

    let value = registerBank.getUValue(rsa);
    simulation.setCarry(value & 1);
    registerBank.setValue(rst, value >>> 1);
  }
  executeI(simulation: Simulation, rst: string, immediate: number): void {
    throw new Error('Method not implemented.');
  }
}

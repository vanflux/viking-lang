import { Simulation } from '../../../simulator';
import { BasicOperation, Doc } from '../operation';

export class B_Adc extends BasicOperation {
  getName() {
    return 'adc';
  }
  getOpcode() {
    return 0x5001;
  }
  getDoc(): Doc {
    return {
      signature: 'adc rst, rsa, rsb',
      description: 'Adds two registers plus the carry. Sets the carry on unsigned overflow. Used to chain multi-word additions.',
      example: 'add r1, r1, r3\nadc r2, r2, r4',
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
    let carry = simulation.getCarry();

    let result = registerBank.getUValue(rsa) + registerBank.getUValue(rsb) + carry;
    registerBank.setValue(rst, result);
    simulation.setCarry(result > simulation.getArchitecture().getMask() ? 1 : 0);
  }
  executeI(simulation: Simulation, rst: string, immediate: number): void {
    throw new Error('Method not implemented.');
  }
}

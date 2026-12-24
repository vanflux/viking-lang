import { Simulation } from '../../../simulator';
import { BasicOperation } from '../operation';

export class B_Adc extends BasicOperation {
  getName() {
    return 'adc';
  }
  getOpcode() {
    return 0x5001;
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

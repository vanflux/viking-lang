import { Simulation } from '../../../simulator';
import { BasicOperation } from '../operation';
import { signedToUnsigned } from '../../utils';

export class B_Sltu extends BasicOperation {
  getName() {
    return 'sltu';
  }
  getOpcode() {
    return 0x4000;
  }
  supportR() {
    return true;
  }
  supportI() {
    return true;
  }
  executeR(simulation: Simulation, rst: string, rsa: string, rsb: string) {
    let registerBank = simulation.getRegisterBank();

    registerBank.setValue(rst, registerBank.getUValue(rsa) < registerBank.getUValue(rsb) ? 1 : 0);
  }
  executeI(simulation: Simulation, rst: string, immediate: number): void {
    let registerBank = simulation.getRegisterBank();

    let value = signedToUnsigned(immediate, simulation.getArchitecture().getByteWidth());
    registerBank.setValue(rst, registerBank.getUValue(rst) < value ? 1 : 0);
  }
}

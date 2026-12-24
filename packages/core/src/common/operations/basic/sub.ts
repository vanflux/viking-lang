import { Simulation } from '../../../simulator';
import { BasicOperation, Doc } from '../operation';
import { signedToUnsigned } from '../../utils';

export class B_Sub extends BasicOperation {
  getName() {
    return 'sub';
  }
  getOpcode() {
    return 0x6000;
  }
  getDoc(): Doc {
    return {
      signature: 'sub rst, rsa, rsb\nsub rst, imm',
      description: 'Subtracts rsb from rsa, or a sign-extended immediate from rst. The carry is set when it borrows.',
      example: 'sub r1, r2, r3\nsub sp, 2',
    };
  }
  affectsCarry() {
    return true;
  }
  supportR() {
    return true;
  }
  supportI() {
    return true;
  }
  executeR(simulation: Simulation, rst: string, rsa: string, rsb: string) {
    let registerBank = simulation.getRegisterBank();

    let result = registerBank.getUValue(rsa) - registerBank.getUValue(rsb);
    registerBank.setValue(rst, result);
    simulation.setCarry(result < 0 ? 1 : 0);
  }
  executeI(simulation: Simulation, rst: string, immediate: number): void {
    let registerBank = simulation.getRegisterBank();

    let value = signedToUnsigned(immediate, simulation.getArchitecture().getByteWidth());
    let result = registerBank.getUValue(rst) - value;
    registerBank.setValue(rst, result);
    simulation.setCarry(result < 0 ? 1 : 0);
  }
}

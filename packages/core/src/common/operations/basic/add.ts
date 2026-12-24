import { Simulation } from '../../../simulator';
import { BasicOperation, Doc } from '../operation';
import { signedToUnsigned } from '../../utils';

export class B_Add extends BasicOperation {
  getName() {
    return 'add';
  }
  getOpcode() {
    return 0x5000;
  }
  getDoc(): Doc {
    return {
      signature: 'add rst, rsa, rsb\nadd rst, imm',
      description: 'Adds two registers, or adds a sign-extended immediate to rst. Sets the carry on unsigned overflow.',
      example: 'add r1, r2, r3\nadd r1, 4',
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

    let result = registerBank.getUValue(rsa) + registerBank.getUValue(rsb);
    registerBank.setValue(rst, result);
    simulation.setCarry(result > simulation.getArchitecture().getMask() ? 1 : 0);
  }
  executeI(simulation: Simulation, rst: string, immediate: number): void {
    let registerBank = simulation.getRegisterBank();

    let value = signedToUnsigned(immediate, simulation.getArchitecture().getByteWidth());
    let result = registerBank.getUValue(rst) + value;
    registerBank.setValue(rst, result);
    simulation.setCarry(result > simulation.getArchitecture().getMask() ? 1 : 0);
  }
}

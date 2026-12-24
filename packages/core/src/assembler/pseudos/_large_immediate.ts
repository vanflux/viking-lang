import { Architecture } from '../../common';
import { Instruction } from '../../common';
import { Operand } from '../../common';
import { OperationsManager } from '../../common';
import { Pseudo } from '../pseudoConverter';

let branchOpNames = new Set(['bez', 'bnz']);
let supportedOpNames = new Set(['and', 'or', 'xor', 'slt', 'sltu', 'add', 'sub', 'bez', 'bnz']);

export class PC__Large_Immediate implements Pseudo {
  convert(instruction: Instruction, architecture: Architecture) {
    const operationLdi = OperationsManager.getOperationByName('ldi');
    if (!supportedOpNames.has(instruction.getOperation().getName())) return [];

    let operands = instruction.getOperands();
    if (operands.length !== 2) return [];

    if (operands[0].getType() === 'register') {
      switch (operands[1].getType()) {
        case 'literal':
          let literal = operands[1].getValue();
          let name = instruction.getOperation().getName();
          if (!instruction.fitsImmediate()) {
            let rst = branchOpNames.has(name) ? new Operand('r0', Operand.REGISTER) : operands[0];
            return [
              new Instruction(operationLdi, [new Operand('at', Operand.REGISTER), new Operand(literal, Operand.LITERAL)]),
              new Instruction(instruction.getOperation(), [rst, operands[0], new Operand('at', Operand.REGISTER)]),
            ];
          }
          break;
        default:
      }
    }

    return [];
  }
}

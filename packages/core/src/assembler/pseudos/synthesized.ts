import { Architecture, Instruction, Operand } from '../../common';
import { InstructionParser } from '../instructionParser';
import { Pseudo } from '../pseudoConverter';

const pseudos: { [name: string]: { operands: string[]; code: string[] } } = {
  rol: { operands: ['rst', 'a'], code: ['adc rst,a,a'] },

  lsrm: { operands: ['rst', 'count'], code: ['bez count,6', 'lsr rst,rst', 'sub count,1', 'bnz count,-6'] },
  asrm: { operands: ['rst', 'count'], code: ['bez count,6', 'asr rst,rst', 'sub count,1', 'bnz count,-6'] },
  lslm: { operands: ['rst', 'count'], code: ['bez count,6', 'lsl rst,rst', 'sub count,1', 'bnz count,-6'] },

  seq: { operands: ['rst', 'a', 'b'], code: ['sub rst,a,b', 'sltu rst,1'] },
  sne: { operands: ['rst', 'a', 'b'], code: ['sub rst,a,b', 'sltu rst,1', 'xor rst,1'] },
  sge: { operands: ['rst', 'a', 'b'], code: ['slt rst,a,b', 'xor rst,1'] },
  sgeu: { operands: ['rst', 'a', 'b'], code: ['sltu rst,a,b', 'xor rst,1'] },
  sgt: { operands: ['rst', 'a', 'b'], code: ['slt rst,b,a'] },
  sle: { operands: ['rst', 'a', 'b'], code: ['sge rst,b,a'] },
  sgtu: { operands: ['rst', 'a', 'b'], code: ['sltu rst,b,a'] },
  sleu: { operands: ['rst', 'a', 'b'], code: ['sgeu rst,b,a'] },

  beq: { operands: ['a', 'b', 'addr'], code: ['ldi at,addr', 'sub a,a,b', 'bez a,at'] },
  bne: { operands: ['a', 'b', 'addr'], code: ['ldi at,addr', 'sub a,a,b', 'bnz a,at'] },
  blt: { operands: ['a', 'b', 'addr'], code: ['ldi at,addr', 'slt a,a,b', 'bnz a,at'] },
  bge: { operands: ['a', 'b', 'addr'], code: ['ldi at,addr', 'slt a,a,b', 'bez a,at'] },
  bltu: { operands: ['a', 'b', 'addr'], code: ['ldi at,addr', 'sltu a,a,b', 'bnz a,at'] },
  bgeu: { operands: ['a', 'b', 'addr'], code: ['ldi at,addr', 'sltu a,a,b', 'bez a,at'] },
  bgt: { operands: ['a', 'b', 'addr'], code: ['blt b,a,addr'] },
  ble: { operands: ['a', 'b', 'addr'], code: ['bge b,a,addr'] },
  bgtu: { operands: ['a', 'b', 'addr'], code: ['bltu b,a,addr'] },
  bleu: { operands: ['a', 'b', 'addr'], code: ['bgeu b,a,addr'] },

  jmp: { operands: ['addr'], code: ['ldi at,addr', 'bnz sp,at'] },
  jal: { operands: ['addr'], code: ['ldi at,addr', 'ldi lr,$return', 'bnz sp,at'] },
  jmpr: { operands: ['a'], code: ['bnz sp,a'] },
  jalr: { operands: ['a'], code: ['ldi lr,$return', 'bnz sp,a'] },
  ret: { operands: [], code: ['bnz sp,lr'] },

  mul: {
    operands: ['rst', 'a', 'b'],
    code: ['push a', 'push b', 'push lr', 'ldi lr,$return', 'ldi sr,mulsi3', 'bnz sp,sr', 'ldw lr,sp', 'add sp,6', 'mov rst,sr'],
  },
  div: {
    operands: ['rst', 'a', 'b'],
    code: ['push a', 'push b', 'push lr', 'ldi lr,$return', 'ldi sr,divsi3', 'bnz sp,sr', 'ldw lr,sp', 'add sp,6', 'mov rst,sr'],
  },
  rem: {
    operands: ['rst', 'a', 'b'],
    code: ['push a', 'push b', 'push lr', 'ldi lr,$return', 'ldi sr,modsi3', 'bnz sp,sr', 'ldw lr,sp', 'add sp,6', 'mov rst,sr'],
  },
};

export class PC_Synthesized implements Pseudo {
  convert(instruction: Instruction, architecture: Architecture) {
    const pseudo = pseudos[instruction.getOperation().getName()];
    if (!pseudo) return [];

    const operands = instruction.getOperands();
    if (operands.length !== pseudo.operands.length) return [];

    const values: { [name: string]: string } = {};
    for (let i = 0; i < operands.length; i++) {
      const isRegister = operands[i].getType() === Operand.REGISTER;
      const needsRegister = pseudo.operands[i] !== 'addr';
      if (isRegister !== needsRegister) return [];
      values[pseudo.operands[i]] = operands[i].getValue();
    }

    const parser = new InstructionParser(architecture);
    return pseudo.code.map(line => parser.parse(line.replace(/\w+/g, word => values[word] ?? word)));
  }
}

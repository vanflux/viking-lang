import { Architecture } from '../common';
import { Instruction } from '../common';

const haltCode = 0x0003;

export class Disassembler {
  private architecture: Architecture;

  constructor(architecture: Architecture) {
    this.architecture = architecture;
  }

  disassemble(rawHex: string) {
    if (rawHex.length === 0) return [];

    let result = [];
    let arrayLiteral = rawHex.match(/.{1,4}/g)?.map(x => parseInt(x, 16));

    if (!arrayLiteral) return [];

    let pc = 0;
    for (let code of arrayLiteral) {
      let instruction;
      try {
        instruction = Instruction.disassemble(code, this.architecture);
      } catch (exc) {}

      let value = code === haltCode ? 'hcf' : instruction ? instruction.toString() : '????';

      result.push({
        instruction,
        value,
        pc,
        code,
      });

      pc += 2;
    }

    return result;
  }
}

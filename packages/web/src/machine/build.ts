import { Assembler, CodeGen, Compiler, Disassembler, getAllPseudos, PseudoConverter } from '@vanflux/viking-core';
import type { Machine } from './machine';

export type Language = 'asm' | 'viking';

export interface BuildResult {
  assembly: string;
  objectCode: string;
  disassembly: string;
  symbolTable: Record<string, number>;
  symbolLines: Record<string, number>;
}

export function build({ architecture, simulation }: Machine, language: Language, source: string): BuildResult {
  const assembly = language === 'viking' ? new Compiler(architecture, new CodeGen()).compile(source).code : source;

  const assembler = new Assembler(architecture, new PseudoConverter(getAllPseudos()));
  assembler.addExtraSymbolTable(simulation.getPortsSymbolTable());
  const { rawObjectCode = '', symbolTable, additionalInfos } = assembler.assemble(assembly);

  const symbolLines: Record<string, number> = {};
  for (const { parsed, lineNumber } of additionalInfos) {
    if (parsed?.symbol) symbolLines[parsed.symbol] = lineNumber;
  }

  return {
    assembly,
    objectCode: rawObjectCode,
    disassembly: new Disassembler(architecture)
      .disassemble(rawObjectCode)
      .map(({ value }) => value)
      .join('\n'),
    symbolTable,
    symbolLines,
  };
}

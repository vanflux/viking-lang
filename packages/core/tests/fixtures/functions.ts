import { CharStreams, CommonTokenStream } from "antlr4ts";
import { Assembler, getAllPseudos, PseudoConverter } from "../../src/assembler";
import { ArchitectureManager } from "../../src/common";
import { Ast, Compiler, CodeGen, Lexer, LinearScan, Parser, SSA } from "../../src/compiler";
import { CanvasDevice, ConsoleDevice, Memory, RegisterBank, Simulation } from "../../src/simulator";

export interface SimulationResult {
  numbers: number[];
  chars: string[];
}

export function genAst(code: string) {
  const inputStream = CharStreams.fromString(code);
  const lexer = new Lexer(inputStream);
  const tokenStream = new CommonTokenStream(lexer);
  const parser = new Parser(tokenStream);
  const parseTree = parser.entry();
  const astIr = new Ast(parseTree);
  return astIr
}

export function genSSA(astIr: Ast) {
  const ssaIr = new SSA(astIr);
  return ssaIr;
}

export function processRegisterAllocations(ssaIr: SSA) {
  const registerAllocator = new LinearScan();
  registerAllocator.process(ssaIr, {
    registerCount: 4,
  });
  return registerAllocator;
}

export function compile(code: string) {
  const architecture = ArchitectureManager.getViking16Arch();
  const compiler = new Compiler(architecture, new CodeGen());
  return compiler.compile(code);
}

export function assemble(code: string) {
  const architecture = ArchitectureManager.getViking16Arch();
  const pseudoConverter = new PseudoConverter(getAllPseudos());
  const assembler = new Assembler(architecture, pseudoConverter);
  return assembler.assemble(code);
}

export async function compileAndRun(code: string): Promise<SimulationResult> {
  const architecture = ArchitectureManager.getViking16Arch();

  const compiler = new Compiler(architecture, new CodeGen());
  const { code: asmCode } = compiler.compile(code);
  
  const numbers: number[] = [];
  const chars: string[] = [];
  const memory = Memory.createFromArchitecture(architecture);
  const registerBank = RegisterBank.createFromArchitecture(architecture);
  const simulation = new Simulation(architecture, memory, registerBank);
  const consoleDevice = new ConsoleDevice();
  consoleDevice.on('write int', num => numbers.push(num));
  consoleDevice.on('write char', char => chars.push(char));
  simulation.registerPorts(consoleDevice.getPorts());
  const canvasDevice = new CanvasDevice();
  simulation.registerPorts(canvasDevice.getPorts());
  simulation.setStepInterval(0);

  const pseudoConverter = new PseudoConverter(getAllPseudos());
  const assembler = new Assembler(architecture, pseudoConverter);
  assembler.addExtraSymbolTable(simulation.getPortsSymbolTable());
  const { rawObjectCode } = assembler.assemble(asmCode);
  if (!rawObjectCode) return { numbers: [], chars: [] };
  simulation.setRawObjCode(rawObjectCode);

  return new Promise(resolve => {
    simulation.on('run ended', () => resolve({ numbers, chars }));
    simulation.run();
  });
}

export function runAsm(code: string) {
  const architecture = ArchitectureManager.getViking16Arch();
  const memory = Memory.createFromArchitecture(architecture);
  const registerBank = RegisterBank.createFromArchitecture(architecture);
  const simulation = new Simulation(architecture, memory, registerBank);
  simulation.setRawObjCode(assemble(code).rawObjectCode!);

  for (let i = 0; i < 10000 && !simulation.hasEnded(); i++) simulation.step();
  if (!simulation.hasEnded()) throw new Error('The program did not end');

  return {
    r1: registerBank.getValue('r1'),
    r2: registerBank.getValue('r2'),
    r3: registerBank.getValue('r3'),
    r4: registerBank.getValue('r4'),
    r5: registerBank.getValue('r5'),
  };
}

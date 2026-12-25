import { ICodeGen } from '.';
import { Ast } from '../ast-ir';
import { LinearScan } from '../register-allocator';
import { optimize } from '../optimizer';
import { SSA } from '../ssa-ir';
import { SSABlockArgument } from '../ssa-ir/blocks';
import {
  SSABinaryInstruction,
  SSABranchGoInstruction,
  SSABranchNZInstruction,
  SSACallInstruction,
  SSAFrameAddressInstruction,
  SSAInstruction,
  SSALoadInstruction,
  SSAMoveInstruction,
  SSARetInstruction,
  SSAStoreInstruction,
  SSAUnaryInstruction,
} from '../ssa-ir/instructions';
import { GLOBAL_LABEL_PREFIX, SSALiteralNumberValue, SSALiteralStringValue, SSASymbolValue, SSAValue, SSAVariable } from '../ssa-ir/values';

type Location = { kind: 'reg'; reg: string } | { kind: 'frame'; pos: number } | { kind: 'out'; pos: number };

type MoveSource = Location | { kind: 'const'; value: number | string };

interface Move {
  src: MoveSource;
  dst: Location;
}

interface RegSpec {
  variable: SSAVariable;
  load?: boolean;
  save?: boolean;
}

const OUT_ARG_OFFSET = 6;
const STRING_LABEL_PREFIX = '__s_';

export class CodeGen implements ICodeGen {
  private code = '';
  private registerCount = 4;
  private allocatableRegs = new Array(this.registerCount).fill(0).map((_, i) => `r${i + 1}`);
  private spillSize = 0;
  private strings: string[] = [];

  generate(astIr: Ast) {
    this.code = '';
    this.strings = [];
    const ssaIr = new SSA(astIr);
    console.log('[SSA]');
    console.log(ssaIr.toString());
    optimize(ssaIr);
    console.log();
    console.log('[SSA Optimized]');
    console.log(ssaIr.toString());
    const registerAllocator = new LinearScan();
    registerAllocator.process(ssaIr, {
      registerCount: this.registerCount,
    });
    console.log();
    console.log('[SSA Post Allocations]');
    console.log(ssaIr.toString());
    console.log();

    const mainBlocks = ssaIr.blocksPerFunction.get('main');
    if (!mainBlocks?.length) throw new Error('Program has no main function');
    this.emit(`bnz r7, ${mainBlocks[0].id}`, undefined, false);

    for (const [functionId, blocks] of ssaIr.blocksPerFunction) {
      this.genFunction(ssaIr, functionId, blocks);
    }

    const packBytes = (bytes: number[]) => {
      const words: number[] = [];
      for (let i = 0; i < bytes.length; i += 2) words.push(((bytes[i] & 0xff) << 8) | ((bytes[i + 1] ?? 0) & 0xff));
      return words;
    };
    for (const [name, global] of ssaIr.globals) {
      const words = global.type === 'char*' && global.isArray ? packBytes(global.init) : global.init;
      this.code += `${GLOBAL_LABEL_PREFIX}${name} ${words.join(' ')}\n`;
    }
    this.strings.forEach((text, i) => {
      this.code += `${STRING_LABEL_PREFIX}${i} ${packBytes([...[...text].map(char => char.charCodeAt(0)), 0]).join(' ')}\n`;
    });

    return this.code;
  }

  private genFunction(ssaIr: SSA, functionId: string, blocks: SSA['allBlocks']) {
    if (blocks[0].instructions.length === 0 && !ssaIr.definedFunctions.has(functionId)) {
      throw new Error(`Function "${functionId}" is called but never defined`);
    }

    this.spillSize = 0;
    for (const block of blocks) {
      for (const variable of block.variables) {
        if (variable.stackPos !== undefined) this.spillSize = Math.max(this.spillSize, variable.stackPos + 2);
      }
    }
    const stackSize = this.spillSize + 2 * (ssaIr.arrayWordsPerFunction.get(functionId) ?? 0);
    const retBlockName = `${functionId}_ret`;
    let locationSeq = 0;

    this.code += `${blocks[0].id}\n`;
    this.emit('push lr');
    this.emit('push sr');
    this.emit('mov sr, sp');
    this.emit(`sub sp, ${stackSize}`);
    this.emit('sub sr, 2');

    for (const block of blocks) {
      if (block.seq > 0) this.code += `${block.id}\n`;

      for (const instruction of block.instructions) {
        const comment = instruction.toString();

        if (instruction instanceof SSAMoveInstruction) {
          const input = instruction.input;
          if (input instanceof SSALiteralNumberValue || input instanceof SSASymbolValue) {
            this.withRegs([{ variable: instruction.dest, load: false }], ([destReg]) => {
              this.emit(`ldi ${destReg}, ${input instanceof SSASymbolValue ? input.name : input.value}`, comment);
            });
          } else if (input instanceof SSALiteralStringValue) {
            this.strings.push(input.value);
            const label = `${STRING_LABEL_PREFIX}${this.strings.length - 1}`;
            this.withRegs([{ variable: instruction.dest, load: false }], ([destReg]) => {
              this.emit(`ldi ${destReg}, ${label}`, comment);
            });
          } else if (input instanceof SSAVariable) {
            this.withRegs(
              [
                { variable: instruction.dest, load: false },
                { variable: input, save: false },
              ],
              ([destReg, inputReg]) => {
                if (destReg !== inputReg) this.emit(`mov ${destReg}, ${inputReg}`, comment);
              }
            );
          } else {
            throw new Error('Not implemented ' + comment);
          }
        } else if (instruction instanceof SSABinaryInstruction) {
          this.genBinary(instruction, comment);
        } else if (instruction instanceof SSAUnaryInstruction) {
          if (instruction.operation !== '-') throw new Error('Not implemented ' + comment);
          const input = instruction.input;
          if (input instanceof SSALiteralNumberValue) {
            this.withRegs([{ variable: instruction.dest, load: false }], ([destReg]) => {
              this.emit(`ldi ${destReg}, ${-input.value}`, comment);
            });
          } else if (input instanceof SSAVariable) {
            this.withRegs(
              [
                { variable: instruction.dest, load: false },
                { variable: input, save: false },
              ],
              ([destReg, inputReg]) => {
                this.emit('ldi r0, 0', comment);
                this.emit(`sub ${destReg}, r0, ${inputReg}`, comment);
              }
            );
          } else {
            throw new Error('Not implemented ' + comment);
          }
        } else if (instruction instanceof SSALoadInstruction) {
          this.assertAllocated(instruction.address, instruction);
          this.withRegs(
            [
              { variable: instruction.dest, load: false },
              { variable: instruction.address, save: false },
            ],
            ([destReg, addrReg]) => {
              this.emit(`${instruction.bytes === 1 ? 'ldb' : 'ldw'} ${destReg}, ${addrReg}`, comment);
            }
          );
        } else if (instruction instanceof SSAStoreInstruction) {
          this.assertAllocated(instruction.address, instruction);
          this.assertAllocated(instruction.value, instruction);
          this.withRegs(
            [
              { variable: instruction.address, save: false },
              { variable: instruction.value, save: false },
            ],
            ([addrReg, valueReg]) => {
              this.emit(`${instruction.bytes === 1 ? 'stb' : 'stw'} ${valueReg}, ${addrReg}`, comment);
            }
          );
        } else if (instruction instanceof SSAFrameAddressInstruction) {
          const offset = this.spillSize + 2 * (instruction.offsetWords + instruction.sizeWords) - 2;
          this.withRegs([{ variable: instruction.dest, load: false }], ([destReg]) => {
            this.emit(`ldi r0, ${-offset}`, comment);
            this.emit(`add ${destReg}, sr, r0`, comment);
          });
        } else if (instruction instanceof SSABranchNZInstruction) {
          const condReg = this.loadToScratch(instruction.input, instruction);
          const destFalseBlockName = `${block.name}_nz_df_${locationSeq++}`;
          this.emit(`bez ${condReg}, ${destFalseBlockName}`, comment);
          this.parallelMove(this.blockArgMoves(instruction.paramsTrue, instruction.destTrue.args), comment);
          this.emit(`bnz r7, ${instruction.destTrue.id}`, comment);
          this.code += `${destFalseBlockName}\n`;
          this.parallelMove(this.blockArgMoves(instruction.paramsFalse, instruction.destFalse.args), comment);
          this.emit(`bnz r7, ${instruction.destFalse.id}`, comment);
        } else if (instruction instanceof SSABranchGoInstruction) {
          this.parallelMove(this.blockArgMoves(instruction.params, instruction.target.args), comment);
          this.emit(`bnz r7, ${instruction.target.id}`, comment);
        } else if (instruction instanceof SSARetInstruction) {
          const retVar = instruction.retVar;
          if (retVar instanceof SSALiteralNumberValue) {
            this.emit(`ldi r1, ${retVar.value}`, comment);
          } else if (retVar instanceof SSAVariable) {
            const loc = this.locationOf(retVar);
            if (loc?.kind === 'reg') {
              if (loc.reg !== 'r1') this.emit(`mov r1, ${loc.reg}`, comment);
            } else if (loc?.kind === 'frame') {
              this.emitAddress(loc, 0, comment);
              this.emit('ldw r1, r0', comment);
            }
          } else {
            throw new Error('Not implemented ' + comment);
          }
          this.emit(`bnz r7, ${retBlockName}`, comment);
        } else if (instruction instanceof SSACallInstruction) {
          if (instruction.args.length > instruction.func.args.length) throw new Error('Wrong args count ' + comment);
          const destReg = instruction.dest.register;
          const savedRegs = this.allocatableRegs.filter(reg => reg !== destReg);
          savedRegs.forEach(reg => this.emit(`push ${reg}`, comment));

          const moves: Move[] = [];
          instruction.func.args.forEach(({ variable: param }, i) => {
            const arg = instruction.args[i] ?? new SSALiteralNumberValue(0, 'int');
            const dst: Location | undefined =
              param.register !== undefined
                ? { kind: 'reg', reg: param.register }
                : param.stackPos !== undefined
                ? { kind: 'out', pos: param.stackPos }
                : undefined;
            const src = this.moveSourceOf(arg, instruction);
            if (dst && src) moves.push({ src, dst });
          });
          this.parallelMove(moves, comment);

          const postCallBlockName = `${block.name}_post_call_${locationSeq++}`;
          this.emit(`ldi lr, ${postCallBlockName}`, comment);
          this.emit(`bnz r7, ${instruction.func.id}`, comment);
          this.code += `${postCallBlockName}\n`;

          if (destReg !== undefined) {
            if (destReg !== 'r1') this.emit(`mov ${destReg}, r1`, comment);
          } else if (instruction.dest.stackPos !== undefined) {
            this.emitAddress({ kind: 'frame', pos: instruction.dest.stackPos }, 0, comment);
            this.emit('stw r1, r0', comment);
          }
          [...savedRegs].reverse().forEach(reg => this.emit(`pop ${reg}`, comment));
        } else {
          throw new Error('Not implemented ' + comment);
        }
      }
    }

    this.code += `${retBlockName}\n`;
    if (functionId !== 'main') {
      this.emit(`add sp, ${stackSize}`);
      this.emit('pop sr');
      this.emit('pop lr');
      this.emit('bnz r7, lr');
    } else {
      this.emit('hcf');
    }
  }

  private genBinary(instruction: SSABinaryInstruction, comment: string) {
    const ops = {
      '+': ['add', (x: number, y: number) => x + y, instruction.left, instruction.right],
      '-': ['sub', (x: number, y: number) => x - y, instruction.left, instruction.right],
      '<': ['slt', (x: number, y: number) => (x < y ? 1 : 0), instruction.left, instruction.right],
      '>': ['slt', (x: number, y: number) => (x < y ? 1 : 0), instruction.right, instruction.left],
      '<u': ['sltu', (x: number, y: number) => ((x & 0xffff) < (y & 0xffff) ? 1 : 0), instruction.left, instruction.right],
      '&': ['and', (x: number, y: number) => x & y, instruction.left, instruction.right],
      '|': ['or', (x: number, y: number) => x | y, instruction.left, instruction.right],
      '*': ['mul', (x: number, y: number) => x * y, instruction.left, instruction.right],
      '/': ['div', (x: number, y: number) => Math.trunc(x / y), instruction.left, instruction.right],
    } as const;
    const op = ops[instruction.operation as keyof typeof ops];
    if (!op) throw new Error('Not implemented ' + comment);
    const [opName, opFn, left, right] = op;
    const dest = instruction.dest;
    const emitOp = (d: string, l: string, r: string) => {
      if (opName === 'mul' || opName === 'div') {
        this.emit('push sr', comment);
        this.emit(`${opName} ${d}, ${l}, ${r}`, comment);
        this.emit('pop sr', comment);
      } else {
        this.emit(`${opName} ${d}, ${l}, ${r}`, comment);
      }
    };

    if (left instanceof SSAVariable && right instanceof SSAVariable) {
      this.withRegs(
        [
          { variable: dest, load: false },
          { variable: left, save: false },
          { variable: right, save: false },
        ],
        ([d, l, r]) => {
          emitOp(d, l, r);
        }
      );
    } else if (left instanceof SSAVariable && right instanceof SSALiteralNumberValue) {
      this.withRegs(
        [
          { variable: dest, load: false },
          { variable: left, save: false },
        ],
        ([d, l]) => {
          this.emit(`ldi r0, ${right.value}`, comment);
          emitOp(d, l, 'r0');
        }
      );
    } else if (left instanceof SSALiteralNumberValue && right instanceof SSAVariable) {
      this.withRegs(
        [
          { variable: dest, load: false },
          { variable: right, save: false },
        ],
        ([d, r]) => {
          this.emit(`ldi r0, ${left.value}`, comment);
          emitOp(d, 'r0', r);
        }
      );
    } else if (left instanceof SSALiteralNumberValue && right instanceof SSALiteralNumberValue) {
      this.withRegs([{ variable: dest, load: false }], ([d]) => {
        this.emit(`ldi ${d}, ${opFn((left.value << 16) >> 16, (right.value << 16) >> 16)}`, comment);
      });
    } else {
      throw new Error('Not implemented ' + comment);
    }
  }

  private emit(line: string, comment?: string, indent = true) {
    this.code += `${indent ? '  ' : ''}${line}${comment ? ` // ${comment}` : ''}\n`;
  }

  private isAllocated(variable: SSAVariable) {
    return variable.register !== undefined || variable.stackPos !== undefined;
  }

  private assertAllocated(variable: SSAVariable, instruction: SSAInstruction) {
    if (!this.isAllocated(variable)) {
      throw new Error(`Variable ${variable.toString()} has no allocation (used before definition?) in ${instruction.toString()}`);
    }
  }

  private locationOf(variable: SSAVariable): Location | undefined {
    if (variable.register !== undefined) return { kind: 'reg', reg: variable.register };
    if (variable.stackPos !== undefined) return { kind: 'frame', pos: variable.stackPos };
    return undefined;
  }

  private moveSourceOf(value: SSAValue, instruction: SSAInstruction): MoveSource | undefined {
    if (value instanceof SSAVariable) return this.locationOf(value);
    if (value instanceof SSALiteralNumberValue) return { kind: 'const', value: value.value };
    if (value instanceof SSASymbolValue) return { kind: 'const', value: value.name };
    throw new Error('Unknown value ' + instruction.toString());
  }

  private blockArgMoves(inputs: SSAValue[], destArgs: SSABlockArgument[]): Move[] {
    const moves: Move[] = [];
    inputs.forEach((input, i) => {
      const src = input instanceof SSAVariable ? this.locationOf(input) : undefined;
      const dst = this.locationOf(destArgs[i].variable);
      if (src && dst) moves.push({ src, dst });
    });
    return moves;
  }

  private emitAddress(loc: Location, extraPushes: number, comment?: string) {
    if (loc.kind === 'frame') {
      this.emit(`ldi r0, ${-loc.pos}`, comment);
      this.emit('add r0, sr, r0', comment);
    } else if (loc.kind === 'out') {
      this.emit(`ldi r0, ${-(loc.pos + OUT_ARG_OFFSET) + 2 * extraPushes}`, comment);
      this.emit('add r0, sp, r0', comment);
    } else {
      throw new Error('Register has no address');
    }
  }

  private loadToScratch(variable: SSAVariable, instruction: SSAInstruction) {
    const loc = this.locationOf(variable);
    if (!loc) throw new Error('Condition variable has no allocation ' + instruction.toString());
    if (loc.kind === 'reg') return loc.reg;
    this.emitAddress(loc, 0, instruction.toString());
    this.emit('ldw lr, r0', instruction.toString());
    return 'lr';
  }

  private withRegs(specs: RegSpec[], fn: (regs: string[]) => void) {
    if (specs.some(spec => !this.isAllocated(spec.variable))) return;
    const used = specs.filter(spec => spec.variable.register !== undefined).map(spec => spec.variable.register!);
    const free = this.allocatableRegs.filter(reg => !used.includes(reg));
    const regs: string[] = [];
    const restores: (() => void)[] = [];
    specs.forEach(({ variable, load = true, save = true }, i) => {
      if (variable.register !== undefined) {
        regs[i] = variable.register;
        return;
      }
      const temp = free.shift();
      if (!temp) throw new Error('No temp register available for ' + variable.toString());
      const loc: Location = { kind: 'frame', pos: variable.stackPos! };
      this.emit(`push ${temp}`);
      if (load) {
        this.emitAddress(loc, 0);
        this.emit(`ldw ${temp}, r0`);
      }
      regs[i] = temp;
      restores.unshift(() => {
        if (save) {
          this.emitAddress(loc, 0);
          this.emit(`stw ${temp}, r0`);
        }
        this.emit(`pop ${temp}`);
      });
    });
    fn(regs);
    restores.forEach(restore => restore());
  }

  private locKey(loc: Location) {
    return loc.kind === 'reg' ? `reg:${loc.reg}` : `${loc.kind}:${loc.pos}`;
  }

  private parallelMove(moves: Move[], comment: string) {
    let pending = moves.filter(m => m.src.kind === 'const' || this.locKey(m.src) !== this.locKey(m.dst));
    const constMoves = pending.filter(m => m.src.kind === 'const');
    pending = pending.filter(m => m.src.kind !== 'const');
    let lrBusy = false;

    while (pending.length > 0) {
      const index = pending.findIndex(
        m => !pending.some(other => other !== m && this.locKey(other.src as Location) === this.locKey(m.dst))
      );
      if (index >= 0) {
        const [move] = pending.splice(index, 1);
        this.emitMove(move.src, move.dst, lrBusy, `[arg-rec] ${comment}`);
        lrBusy = pending.some(m => (m.src as Location).kind === 'reg' && (m.src as { reg: string }).reg === 'lr');
      } else {
        if (lrBusy) throw new Error('Parallel move needs two cycle temporaries');
        const move = pending[0];
        const lr: Location = { kind: 'reg', reg: 'lr' };
        this.emitMove(move.dst, lr, false, `[arg-rec cycle] ${comment}`);
        const key = this.locKey(move.dst);
        pending.forEach(m => {
          if (this.locKey(m.src as Location) === key) m.src = lr;
        });
        lrBusy = true;
      }
    }

    constMoves.forEach(move => this.emitMove(move.src, move.dst, false, `[arg-rec const] ${comment}`));
  }

  private emitMove(src: MoveSource, dst: Location, lrBusy: boolean, comment: string) {
    if (src.kind === 'const') {
      if (dst.kind === 'reg') {
        this.emit(`ldi ${dst.reg}, ${src.value}`, comment);
      } else {
        const temp = lrBusy ? 'r1' : 'lr';
        if (lrBusy) this.emit(`push ${temp}`, comment);
        this.emit(`ldi ${temp}, ${src.value}`, comment);
        this.emitAddress(dst, lrBusy ? 1 : 0, comment);
        this.emit(`stw ${temp}, r0`, comment);
        if (lrBusy) this.emit(`pop ${temp}`, comment);
      }
      return;
    }

    if (src.kind === 'reg') {
      if (dst.kind === 'reg') {
        if (src.reg !== dst.reg) this.emit(`mov ${dst.reg}, ${src.reg}`, comment);
      } else {
        this.emitAddress(dst, 0, comment);
        this.emit(`stw ${src.reg}, r0`, comment);
      }
      return;
    }

    if (dst.kind === 'reg') {
      this.emitAddress(src, 0, comment);
      this.emit(`ldw ${dst.reg}, r0`, comment);
      return;
    }

    const temp = lrBusy ? 'r1' : 'lr';
    const pushes = lrBusy ? 1 : 0;
    if (lrBusy) this.emit(`push ${temp}`, comment);
    this.emitAddress(src, pushes, comment);
    this.emit(`ldw ${temp}, r0`, comment);
    this.emitAddress(dst, pushes, comment);
    this.emit(`stw ${temp}, r0`, comment);
    if (lrBusy) this.emit(`pop ${temp}`, comment);
  }
}

import { B_Adc } from './basic/adc';
import { B_Add } from './basic/add';
import { B_And } from './basic/and';
import { B_Asr } from './basic/asr';
import { B_Bez } from './basic/bez';
import { B_Bnz } from './basic/bnz';
import { B_Ldb } from './basic/ldb';
import { B_Ldc } from './basic/ldc';
import { B_Ldr } from './basic/ldr';
import { B_Ldw } from './basic/ldw';
import { B_Lsr } from './basic/lsr';
import { B_Or } from './basic/or';
import { B_Ror } from './basic/ror';
import { B_Sbc } from './basic/sbc';
import { B_Slt } from './basic/slt';
import { B_Sltu } from './basic/sltu';
import { B_Stb } from './basic/stb';
import { B_Stw } from './basic/stw';
import { B_Sub } from './basic/sub';
import { B_Xor } from './basic/xor';
import { BasicOperation, PseudoOperation } from './operation';

const basicOps: BasicOperation[] = [
  new B_Adc(),
  new B_Add(),
  new B_And(),
  new B_Asr(),
  new B_Bez(),
  new B_Bnz(),
  new B_Ldb(),
  new B_Ldc(),
  new B_Ldr(),
  new B_Ldw(),
  new B_Lsr(),
  new B_Or(),
  new B_Ror(),
  new B_Sbc(),
  new B_Slt(),
  new B_Sltu(),
  new B_Stb(),
  new B_Stw(),
  new B_Sub(),
  new B_Xor(),
];

const pseudoOps = [
  new PseudoOperation('asrm', {
    signature: 'asrm rst, rcount',
    description: 'Arithmetic shift right of rst by rcount bits. Sets rcount to zero.',
    example: 'ldi r2, 3\nasrm r1, r2',
  }),
  new PseudoOperation('beq', {
    signature: 'beq ra, rb, label',
    description: 'Branches to label when ra == rb. Overwrites ra and at.',
    example: 'beq r1, r2, equal',
  }),
  new PseudoOperation('bge', {
    signature: 'bge ra, rb, label',
    description: 'Branches to label when ra >= rb (signed). Overwrites ra and at.',
    example: 'bge r1, r2, done',
  }),
  new PseudoOperation('bgeu', {
    signature: 'bgeu ra, rb, label',
    description: 'Branches to label when ra >= rb (unsigned). Overwrites ra and at.',
    example: 'bgeu r1, r2, done',
  }),
  new PseudoOperation('bgt', {
    signature: 'bgt ra, rb, label',
    description: 'Branches to label when ra > rb (signed). Overwrites rb and at.',
    example: 'bgt r1, r2, bigger',
  }),
  new PseudoOperation('bgtu', {
    signature: 'bgtu ra, rb, label',
    description: 'Branches to label when ra > rb (unsigned). Overwrites rb and at.',
    example: 'bgtu r1, r2, bigger',
  }),
  new PseudoOperation('ble', {
    signature: 'ble ra, rb, label',
    description: 'Branches to label when ra <= rb (signed). Overwrites rb and at.',
    example: 'ble r1, r2, loop',
  }),
  new PseudoOperation('bleu', {
    signature: 'bleu ra, rb, label',
    description: 'Branches to label when ra <= rb (unsigned). Overwrites rb and at.',
    example: 'bleu r1, r2, loop',
  }),
  new PseudoOperation('blt', {
    signature: 'blt ra, rb, label',
    description: 'Branches to label when ra < rb (signed). Overwrites ra and at.',
    example: 'blt r1, r2, loop',
  }),
  new PseudoOperation('bltu', {
    signature: 'bltu ra, rb, label',
    description: 'Branches to label when ra < rb (unsigned). Overwrites ra and at.',
    example: 'bltu r1, r2, loop',
  }),
  new PseudoOperation('bne', {
    signature: 'bne ra, rb, label',
    description: 'Branches to label when ra != rb. Overwrites ra and at.',
    example: 'bne r1, r2, loop',
  }),
  new PseudoOperation('div', {
    signature: 'div rst, ra, rb',
    description: 'Signed division ra / rb through the `divsi3` routine. Overwrites at and sr.',
    example: 'div r1, r2, r3',
  }),
  new PseudoOperation('hcf', {
    signature: 'hcf',
    description: 'Halt and catch fire: stops the simulation.',
    example: 'hcf',
  }),
  new PseudoOperation('jal', {
    signature: 'jal label',
    description: 'Jumps to label and puts the return address in lr.',
    example: 'jal print\n...\nprint:\n  ret',
  }),
  new PseudoOperation('jalr', {
    signature: 'jalr raddr',
    description: 'Jumps to the address in raddr and puts the return address in lr.',
    example: 'ldi r1, print\njalr r1',
  }),
  new PseudoOperation('jmp', {
    signature: 'jmp label',
    description: 'Jumps to label. Overwrites at.',
    example: 'jmp loop',
  }),
  new PseudoOperation('jmpr', {
    signature: 'jmpr raddr',
    description: 'Jumps to the address in raddr.',
    example: 'jmpr r1',
  }),
  new PseudoOperation('ldi', {
    signature: 'ldi rst, value\nldi rst, label',
    description: 'Loads any constant or the address of a label into rst, with `ldr` or two `ldc`.',
    example: 'ldi r1, 1000\nldi r2, buffer',
  }),
  new PseudoOperation('lsl', {
    signature: 'lsl rst, rsa',
    description: 'Logical shift left by one bit (`add rst, rsa, rsa`).',
    example: 'lsl r1, r1',
  }),
  new PseudoOperation('lslm', {
    signature: 'lslm rst, rcount',
    description: 'Logical shift left of rst by rcount bits. Sets rcount to zero.',
    example: 'ldi r2, 4\nlslm r1, r2',
  }),
  new PseudoOperation('lsrm', {
    signature: 'lsrm rst, rcount',
    description: 'Logical shift right of rst by rcount bits. Sets rcount to zero.',
    example: 'ldi r2, 4\nlsrm r1, r2',
  }),
  new PseudoOperation('mov', {
    signature: 'mov rst, rsrc',
    description: 'Copies rsrc into rst.',
    example: 'mov sr, sp',
  }),
  new PseudoOperation('mul', {
    signature: 'mul rst, ra, rb',
    description: 'Multiplies ra by rb through the `mulsi3` routine. Overwrites at and sr.',
    example: 'mul r1, r2, r3',
  }),
  new PseudoOperation('neg', {
    signature: 'neg rst',
    description: "Negates rst (two's complement).",
    example: 'neg r1',
  }),
  new PseudoOperation('nop', {
    signature: 'nop',
    description: 'Does nothing for one instruction.',
    example: 'nop',
  }),
  new PseudoOperation('not', {
    signature: 'not rst',
    description: 'Inverts every bit of rst.',
    example: 'not r1',
  }),
  new PseudoOperation('pop', {
    signature: 'pop rst',
    description: 'Loads the word on top of the stack into rst and moves sp up.',
    example: 'pop lr',
  }),
  new PseudoOperation('push', {
    signature: 'push rsrc',
    description: 'Moves sp down and stores rsrc on top of the stack.',
    example: 'push lr',
  }),
  new PseudoOperation('rem', {
    signature: 'rem rst, ra, rb',
    description: 'Remainder of ra / rb through the `modsi3` routine; it has the sign of ra. Overwrites at and sr.',
    example: 'rem r1, r2, r3',
  }),
  new PseudoOperation('ret', {
    signature: 'ret',
    description: 'Returns to the address in lr.',
    example: 'ret',
  }),
  new PseudoOperation('rol', {
    signature: 'rol rst, rsa',
    description: 'Rotates left by one bit through the carry (`adc rst, rsa, rsa`).',
    example: 'rol r1, r1',
  }),
  new PseudoOperation('seq', {
    signature: 'seq rst, ra, rb',
    description: 'rst becomes 1 when ra == rb, else 0.',
    example: 'seq r1, r2, r3',
  }),
  new PseudoOperation('sge', {
    signature: 'sge rst, ra, rb',
    description: 'rst becomes 1 when ra >= rb (signed), else 0.',
    example: 'sge r1, r2, r3',
  }),
  new PseudoOperation('sgeu', {
    signature: 'sgeu rst, ra, rb',
    description: 'rst becomes 1 when ra >= rb (unsigned), else 0.',
    example: 'sgeu r1, r2, r3',
  }),
  new PseudoOperation('sgt', {
    signature: 'sgt rst, ra, rb',
    description: 'rst becomes 1 when ra > rb (signed), else 0.',
    example: 'sgt r1, r2, r3',
  }),
  new PseudoOperation('sgtu', {
    signature: 'sgtu rst, ra, rb',
    description: 'rst becomes 1 when ra > rb (unsigned), else 0.',
    example: 'sgtu r1, r2, r3',
  }),
  new PseudoOperation('sle', {
    signature: 'sle rst, ra, rb',
    description: 'rst becomes 1 when ra <= rb (signed), else 0.',
    example: 'sle r1, r2, r3',
  }),
  new PseudoOperation('sleu', {
    signature: 'sleu rst, ra, rb',
    description: 'rst becomes 1 when ra <= rb (unsigned), else 0.',
    example: 'sleu r1, r2, r3',
  }),
  new PseudoOperation('sne', {
    signature: 'sne rst, ra, rb',
    description: 'rst becomes 1 when ra != rb, else 0.',
    example: 'sne r1, r2, r3',
  }),
];

const basicOpsByOpcode = Object.fromEntries(
  basicOps.map(op => [
    op.getOpcode(), // key
    op, // value
  ])
);

const basicOpsByName = Object.fromEntries(
  basicOps.map(op => [
    op.getName(), // key
    op, // value
  ])
);
const pseudoOpsByName = Object.fromEntries(
  pseudoOps.map(op => [
    op.getName(), // key
    op, // value
  ])
);

const basicOpsNames = Object.keys(basicOpsByName);
const pseudoOpsNames = Object.keys(pseudoOpsByName);
const opsNames = basicOpsNames.concat(pseudoOpsNames);

export class OperationsManager {
  static getOperationNames() {
    return opsNames;
  }

  static getOperationByName(name: string) {
    return basicOpsByName[name] || pseudoOpsByName[name];
  }

  static getBasicOperationByName(name: string) {
    return basicOpsByName[name];
  }

  static getPseudoOperationByName(name: string) {
    return pseudoOpsByName[name];
  }

  static isOperationName(name: string) {
    return this.getOperationByName(name) != null;
  }

  static isBasicOperationName(name: string) {
    return basicOpsByName[name] != null;
  }

  static isPseudoOperationName(name: string) {
    return pseudoOpsByName[name] != null;
  }

  static getOperationByOpcode(opcode: number) {
    return basicOpsByOpcode[opcode];
  }
}

import { expect } from 'chai';
import { ArchitectureManager, Disassembler } from '../../../src';
import { assemble, runAsm } from '../../fixtures/functions';

describe('Pseudo operations tests', () => {
  it('nop', () => {
    const registers = runAsm(`
      ldi r1,5
      nop
      hcf
    `);
    expect(registers.r1).to.eq(5);
  });

  it('mov', () => {
    const registers = runAsm(`
      ldi r2,5
      mov r1,r2
      hcf
    `);
    expect(registers.r1).to.eq(5);
    expect(registers.r2).to.eq(5);
  });

  it('not', () => {
    const registers = runAsm(`
      ldi r1,5
      not r1
      hcf
    `);
    expect(registers.r1).to.eq(-6);
  });

  it('neg', () => {
    const registers = runAsm(`
      ldi r1,5
      neg r1
      hcf
    `);
    expect(registers.r1).to.eq(-5);
  });

  it('ldi small, large and negative values', () => {
    const registers = runAsm(`
      ldi r1,100
      ldi r2,200
      ldi r3,0x1234
      ldi r4,-1000
      hcf
    `);
    expect(registers.r1).to.eq(100);
    expect(registers.r2).to.eq(200);
    expect(registers.r3).to.eq(0x1234);
    expect(registers.r4).to.eq(-1000);
  });

  it('lsl', () => {
    const registers = runAsm(`
      ldi r2,5
      lsl r1,r2
      hcf
    `);
    expect(registers.r1).to.eq(10);
  });

  it('lsr', () => {
    const registers = runAsm(`
      ldi r2,10
      lsr r1,r2
      hcf
    `);
    expect(registers.r1).to.eq(5);
  });

  it('asr', () => {
    const registers = runAsm(`
      ldi r2,-10
      asr r1,r2
      hcf
    `);
    expect(registers.r1).to.eq(-5);
  });

  it('ror', () => {
    const registers = runAsm(`
      ldi r2,10
      ror r1,r2
      hcf
    `);
    expect(registers.r1).to.eq(5);
  });

  it('rol inserts the carry of the previous shift', () => {
    const registers = runAsm(`
      ldi r1,0x8001
      ldi r2,1
      lsl r1,r1
      rol r2,r2
      hcf
    `);
    expect(registers.r1).to.eq(2);
    expect(registers.r2).to.eq(3);
  });

  it('lsrm', () => {
    const registers = runAsm(`
      ldi r1,32
      ldi r2,3
      lsrm r1,r2
      hcf
    `);
    expect(registers.r1).to.eq(4);
    expect(registers.r2).to.eq(0);
  });

  it('asrm', () => {
    const registers = runAsm(`
      ldi r1,-32
      ldi r2,3
      asrm r1,r2
      hcf
    `);
    expect(registers.r1).to.eq(-4);
    expect(registers.r2).to.eq(0);
  });

  it('lslm', () => {
    const registers = runAsm(`
      ldi r1,3
      ldi r2,4
      lslm r1,r2
      hcf
    `);
    expect(registers.r1).to.eq(48);
    expect(registers.r2).to.eq(0);
  });

  it('Shifting zero times keeps the value', () => {
    const registers = runAsm(`
      ldi r1,5
      ldi r2,0
      lslm r1,r2
      hcf
    `);
    expect(registers.r1).to.eq(5);
  });

  it('push and pop', () => {
    const registers = runAsm(`
      ldi r1,1
      ldi r2,2
      push r1
      push r2
      pop r3
      pop r4
      hcf
    `);
    expect(registers.r3).to.eq(2);
    expect(registers.r4).to.eq(1);
  });

  it('ldw and stw with a label', () => {
    const registers = runAsm(`
      ldi r1,5
      stw r1,data
      ldw r2,data
      hcf
data 0
    `);
    expect(registers.r2).to.eq(5);
  });

  it('ldb and stb with a label', () => {
    const registers = runAsm(`
      ldi r1,5
      stb r1,data
      ldb r2,data
      hcf
data 0
    `);
    expect(registers.r2).to.eq(5);
  });

  it('Large immediates', () => {
    const registers = runAsm(`
      ldi r1,1000
      ldi r2,1000
      ldi r3,299
      add r1,200
      sub r2,200
      sltu r3,300
      hcf
    `);
    expect(registers.r1).to.eq(1200);
    expect(registers.r2).to.eq(800);
    expect(registers.r3).to.eq(1);
  });

  it('seq', () => {
    const registers = runAsm(`
      ldi r2,5
      ldi r3,8
      seq r1,r2,r3
      seq r4,r3,r2
      seq r5,r2,r2
      hcf
    `);
    expect(registers.r1).to.eq(0);
    expect(registers.r4).to.eq(0);
    expect(registers.r5).to.eq(1);
  });

  it('sne', () => {
    const registers = runAsm(`
      ldi r2,5
      ldi r3,8
      sne r1,r2,r3
      sne r4,r3,r2
      sne r5,r2,r2
      hcf
    `);
    expect(registers.r1).to.eq(1);
    expect(registers.r4).to.eq(1);
    expect(registers.r5).to.eq(0);
  });

  it('sge', () => {
    const registers = runAsm(`
      ldi r2,5
      ldi r3,8
      sge r1,r2,r3
      sge r4,r3,r2
      sge r5,r2,r2
      hcf
    `);
    expect(registers.r1).to.eq(0);
    expect(registers.r4).to.eq(1);
    expect(registers.r5).to.eq(1);
  });

  it('sgt', () => {
    const registers = runAsm(`
      ldi r2,5
      ldi r3,8
      sgt r1,r2,r3
      sgt r4,r3,r2
      sgt r5,r2,r2
      hcf
    `);
    expect(registers.r1).to.eq(0);
    expect(registers.r4).to.eq(1);
    expect(registers.r5).to.eq(0);
  });

  it('sle', () => {
    const registers = runAsm(`
      ldi r2,5
      ldi r3,8
      sle r1,r2,r3
      sle r4,r3,r2
      sle r5,r2,r2
      hcf
    `);
    expect(registers.r1).to.eq(1);
    expect(registers.r4).to.eq(0);
    expect(registers.r5).to.eq(1);
  });

  it('sgeu compares unsigned values', () => {
    const registers = runAsm(`
      ldi r2,5
      ldi r3,-1
      sgeu r1,r2,r3
      sgeu r4,r3,r2
      sgeu r5,r2,r2
      hcf
    `);
    expect(registers.r1).to.eq(0);
    expect(registers.r4).to.eq(1);
    expect(registers.r5).to.eq(1);
  });

  it('sgtu compares unsigned values', () => {
    const registers = runAsm(`
      ldi r2,5
      ldi r3,-1
      sgtu r1,r2,r3
      sgtu r4,r3,r2
      sgtu r5,r2,r2
      hcf
    `);
    expect(registers.r1).to.eq(0);
    expect(registers.r4).to.eq(1);
    expect(registers.r5).to.eq(0);
  });

  it('sleu compares unsigned values', () => {
    const registers = runAsm(`
      ldi r2,5
      ldi r3,-1
      sleu r1,r2,r3
      sleu r4,r3,r2
      sleu r5,r2,r2
      hcf
    `);
    expect(registers.r1).to.eq(1);
    expect(registers.r4).to.eq(0);
    expect(registers.r5).to.eq(1);
  });

  it('beq jumps', () => {
    const registers = runAsm(`
      ldi r1,5
      ldi r2,5
      beq r1,r2,skip
      ldi r3,1
skip
      hcf
    `);
    expect(registers.r3).to.eq(0);
  });

  it('beq doesnt jump', () => {
    const registers = runAsm(`
      ldi r1,5
      ldi r2,8
      beq r1,r2,skip
      ldi r3,1
skip
      hcf
    `);
    expect(registers.r3).to.eq(1);
  });

  it('bne jumps', () => {
    const registers = runAsm(`
      ldi r1,5
      ldi r2,8
      bne r1,r2,skip
      ldi r3,1
skip
      hcf
    `);
    expect(registers.r3).to.eq(0);
  });

  it('bne doesnt jump', () => {
    const registers = runAsm(`
      ldi r1,5
      ldi r2,5
      bne r1,r2,skip
      ldi r3,1
skip
      hcf
    `);
    expect(registers.r3).to.eq(1);
  });

  it('blt jumps', () => {
    const registers = runAsm(`
      ldi r1,-1
      ldi r2,5
      blt r1,r2,skip
      ldi r3,1
skip
      hcf
    `);
    expect(registers.r3).to.eq(0);
  });

  it('blt doesnt jump', () => {
    const registers = runAsm(`
      ldi r1,5
      ldi r2,5
      blt r1,r2,skip
      ldi r3,1
skip
      hcf
    `);
    expect(registers.r3).to.eq(1);
  });

  it('bge jumps', () => {
    const registers = runAsm(`
      ldi r1,5
      ldi r2,5
      bge r1,r2,skip
      ldi r3,1
skip
      hcf
    `);
    expect(registers.r3).to.eq(0);
  });

  it('bge doesnt jump', () => {
    const registers = runAsm(`
      ldi r1,-1
      ldi r2,5
      bge r1,r2,skip
      ldi r3,1
skip
      hcf
    `);
    expect(registers.r3).to.eq(1);
  });

  it('bgt jumps', () => {
    const registers = runAsm(`
      ldi r1,5
      ldi r2,-1
      bgt r1,r2,skip
      ldi r3,1
skip
      hcf
    `);
    expect(registers.r3).to.eq(0);
  });

  it('bgt doesnt jump', () => {
    const registers = runAsm(`
      ldi r1,5
      ldi r2,5
      bgt r1,r2,skip
      ldi r3,1
skip
      hcf
    `);
    expect(registers.r3).to.eq(1);
  });

  it('ble jumps', () => {
    const registers = runAsm(`
      ldi r1,5
      ldi r2,5
      ble r1,r2,skip
      ldi r3,1
skip
      hcf
    `);
    expect(registers.r3).to.eq(0);
  });

  it('ble doesnt jump', () => {
    const registers = runAsm(`
      ldi r1,5
      ldi r2,-1
      ble r1,r2,skip
      ldi r3,1
skip
      hcf
    `);
    expect(registers.r3).to.eq(1);
  });

  it('bltu jumps', () => {
    const registers = runAsm(`
      ldi r1,5
      ldi r2,-1
      bltu r1,r2,skip
      ldi r3,1
skip
      hcf
    `);
    expect(registers.r3).to.eq(0);
  });

  it('bltu doesnt jump', () => {
    const registers = runAsm(`
      ldi r1,-1
      ldi r2,5
      bltu r1,r2,skip
      ldi r3,1
skip
      hcf
    `);
    expect(registers.r3).to.eq(1);
  });

  it('bgeu jumps', () => {
    const registers = runAsm(`
      ldi r1,-1
      ldi r2,5
      bgeu r1,r2,skip
      ldi r3,1
skip
      hcf
    `);
    expect(registers.r3).to.eq(0);
  });

  it('bgeu doesnt jump', () => {
    const registers = runAsm(`
      ldi r1,5
      ldi r2,-1
      bgeu r1,r2,skip
      ldi r3,1
skip
      hcf
    `);
    expect(registers.r3).to.eq(1);
  });

  it('bgtu jumps', () => {
    const registers = runAsm(`
      ldi r1,-1
      ldi r2,5
      bgtu r1,r2,skip
      ldi r3,1
skip
      hcf
    `);
    expect(registers.r3).to.eq(0);
  });

  it('bgtu doesnt jump', () => {
    const registers = runAsm(`
      ldi r1,5
      ldi r2,-1
      bgtu r1,r2,skip
      ldi r3,1
skip
      hcf
    `);
    expect(registers.r3).to.eq(1);
  });

  it('bleu jumps', () => {
    const registers = runAsm(`
      ldi r1,5
      ldi r2,-1
      bleu r1,r2,skip
      ldi r3,1
skip
      hcf
    `);
    expect(registers.r3).to.eq(0);
  });

  it('bleu doesnt jump', () => {
    const registers = runAsm(`
      ldi r1,-1
      ldi r2,5
      bleu r1,r2,skip
      ldi r3,1
skip
      hcf
    `);
    expect(registers.r3).to.eq(1);
  });

  it('jmp', () => {
    const registers = runAsm(`
      jmp end
      ldi r1,1
end
      hcf
    `);
    expect(registers.r1).to.eq(0);
  });

  it('jmpr', () => {
    const registers = runAsm(`
      ldi r2,end
      jmpr r2
      ldi r1,1
end
      hcf
    `);
    expect(registers.r1).to.eq(0);
  });

  it('jal and ret', () => {
    const registers = runAsm(`
      jal function
      ldi r2,2
      hcf
function
      ldi r1,1
      ret
    `);
    expect(registers.r1).to.eq(1);
    expect(registers.r2).to.eq(2);
  });

  it('jalr and ret', () => {
    const registers = runAsm(`
      ldi r3,function
      jalr r3
      ldi r2,2
      hcf
function
      ldi r1,1
      ret
    `);
    expect(registers.r1).to.eq(1);
    expect(registers.r2).to.eq(2);
  });

  it('mul', () => {
    const registers = runAsm(`
      ldi r2,6
      ldi r3,-7
      mul r1,r2,r3
      hcf
    `);
    expect(registers.r1).to.eq(-42);
    expect(registers.r2).to.eq(6);
    expect(registers.r3).to.eq(-7);
  });

  it('div', () => {
    const registers = runAsm(`
      ldi r2,17
      ldi r3,5
      div r1,r2,r3
      hcf
    `);
    expect(registers.r1).to.eq(3);
    expect(registers.r2).to.eq(17);
    expect(registers.r3).to.eq(5);
  });

  it('div with negative values', () => {
    const registers = runAsm(`
      ldi r2,-17
      ldi r3,5
      div r1,r2,r3
      ldi r3,-5
      div r4,r2,r3
      hcf
    `);
    expect(registers.r1).to.eq(-3);
    expect(registers.r4).to.eq(3);
  });

  it('rem', () => {
    const registers = runAsm(`
      ldi r2,17
      ldi r3,5
      rem r1,r2,r3
      hcf
    `);
    expect(registers.r1).to.eq(2);
    expect(registers.r2).to.eq(17);
    expect(registers.r3).to.eq(5);
  });

  it('rem has the sign of the first operand', () => {
    const registers = runAsm(`
      ldi r2,-17
      ldi r3,5
      rem r1,r2,r3
      ldi r2,17
      ldi r3,-5
      rem r4,r2,r3
      hcf
    `);
    expect(registers.r1).to.eq(-2);
    expect(registers.r4).to.eq(2);
  });

  it('mul uses the routine of the program when it is defined', () => {
    const registers = runAsm(`
      mul r1,r2,r3
      hcf
mulsi3
      ldi sr,42
      ret
    `);
    expect(registers.r1).to.eq(42);
  });

  it('Rejects invalid operands', () => {
    expect(() => assemble('beq r1,5,8')).to.throw();
    expect(() => assemble('beq r1,r2,r3')).to.throw();
    expect(() => assemble('seq r1,r2')).to.throw();
    expect(() => assemble('ret r1')).to.throw();
    expect(() => assemble('adc r1,5')).to.throw();
  });
});

describe('Assembly syntax tests', () => {
  it('Binary, octal and hexadecimal numbers', () => {
    const registers = runAsm(`
      ldi r1,0b1010
      ldi r2,0o17
      ldi r3,-0x10
      hcf
    `);
    expect(registers.r1).to.eq(10);
    expect(registers.r2).to.eq(15);
    expect(registers.r3).to.eq(-16);
  });

  it('Comments', () => {
    const registers = runAsm(`
      ; comment
      ldi r1,3 ; comment
      hcf ; comment
    `);
    expect(registers.r1).to.eq(3);
  });

  it('Strings can contain comment characters', () => {
    expect(assemble('text "a;b" ; comment').rawObjectCode).to.eq('613b6200');
  });

  it('Disassembles hcf', () => {
    const disassembler = new Disassembler(ArchitectureManager.getViking16Arch());
    expect(disassembler.disassemble('0003')[0].value).to.eq('hcf');
  });
});

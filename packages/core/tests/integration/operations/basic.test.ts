import { expect } from 'chai';
import { assemble, runAsm } from '../../fixtures/functions';

describe('Basic operations tests', () => {
  it('and', () => {
    const registers = runAsm(`
      ldi r2,0b1100
      ldi r3,0b1010
      and r1,r2,r3
      hcf
    `);
    expect(registers.r1).to.eq(0b1000);
  });

  it('and immediate is not sign extended', () => {
    const registers = runAsm(`
      ldi r1,0x1234
      and r1,0xf0
      hcf
    `);
    expect(registers.r1).to.eq(0x0030);
  });

  it('or', () => {
    const registers = runAsm(`
      ldi r2,0b1100
      ldi r3,0b1010
      or r1,r2,r3
      hcf
    `);
    expect(registers.r1).to.eq(0b1110);
  });

  it('or immediate is not sign extended', () => {
    const registers = runAsm(`
      ldi r1,0x1200
      or r1,0xf0
      hcf
    `);
    expect(registers.r1).to.eq(0x12f0);
  });

  it('xor', () => {
    const registers = runAsm(`
      ldi r2,0b1100
      ldi r3,0b1010
      xor r1,r2,r3
      hcf
    `);
    expect(registers.r1).to.eq(0b0110);
  });

  it('xor immediate is sign extended', () => {
    const registers = runAsm(`
      ldi r1,5
      xor r1,-1
      hcf
    `);
    expect(registers.r1).to.eq(-6);
  });

  it('slt compares signed values', () => {
    const registers = runAsm(`
      ldi r2,-1
      ldi r3,1
      slt r1,r2,r3
      slt r4,r3,r2
      hcf
    `);
    expect(registers.r1).to.eq(1);
    expect(registers.r4).to.eq(0);
  });

  it('slt immediate', () => {
    const registers = runAsm(`
      ldi r1,-5
      ldi r2,-5
      slt r1,-4
      slt r2,-5
      hcf
    `);
    expect(registers.r1).to.eq(1);
    expect(registers.r2).to.eq(0);
  });

  it('sltu compares unsigned values', () => {
    const registers = runAsm(`
      ldi r2,-1
      ldi r3,1
      sltu r1,r2,r3
      sltu r4,r3,r2
      hcf
    `);
    expect(registers.r1).to.eq(0);
    expect(registers.r4).to.eq(1);
  });

  it('sltu immediate is sign extended', () => {
    const registers = runAsm(`
      ldi r1,5
      ldi r2,-1
      sltu r1,-1
      sltu r2,-1
      hcf
    `);
    expect(registers.r1).to.eq(1);
    expect(registers.r2).to.eq(0);
  });

  it('add', () => {
    const registers = runAsm(`
      ldi r2,5
      ldi r3,3
      add r1,r2,r3
      hcf
    `);
    expect(registers.r1).to.eq(8);
  });

  it('add immediate', () => {
    const registers = runAsm(`
      ldi r1,5
      add r1,-7
      hcf
    `);
    expect(registers.r1).to.eq(-2);
  });

  it('sub', () => {
    const registers = runAsm(`
      ldi r2,5
      ldi r3,3
      sub r1,r2,r3
      hcf
    `);
    expect(registers.r1).to.eq(2);
  });

  it('sub immediate', () => {
    const registers = runAsm(`
      ldi r1,5
      sub r1,7
      hcf
    `);
    expect(registers.r1).to.eq(-2);
  });

  it('add overflow sets the carry used by adc', () => {
    const registers = runAsm(`
      ldi r1,0xffff
      ldi r2,1
      ldi r3,10
      ldi r4,20
      add r1,r1,r2
      adc r3,r3,r4
      hcf
    `);
    expect(registers.r1).to.eq(0);
    expect(registers.r3).to.eq(31);
  });

  it('add without overflow leaves no carry', () => {
    const registers = runAsm(`
      ldi r1,5
      ldi r2,1
      ldi r3,10
      ldi r4,20
      add r1,r1,r2
      adc r3,r3,r4
      hcf
    `);
    expect(registers.r1).to.eq(6);
    expect(registers.r3).to.eq(30);
  });

  it('adc overflow sets the carry', () => {
    const registers = runAsm(`
      ldi r1,0xffff
      ldi r2,1
      ldi r3,0
      adc r1,r1,r2
      adc r3,r3,r3
      hcf
    `);
    expect(registers.r1).to.eq(0);
    expect(registers.r3).to.eq(1);
  });

  it('sub borrow sets the carry used by sbc', () => {
    const registers = runAsm(`
      ldi r1,0
      ldi r2,1
      ldi r3,20
      ldi r4,10
      sub r1,r1,r2
      sbc r3,r3,r4
      hcf
    `);
    expect(registers.r1).to.eq(-1);
    expect(registers.r3).to.eq(9);
  });

  it('sub without borrow leaves no carry', () => {
    const registers = runAsm(`
      ldi r1,5
      ldi r2,1
      ldi r3,20
      ldi r4,10
      sub r1,r1,r2
      sbc r3,r3,r4
      hcf
    `);
    expect(registers.r1).to.eq(4);
    expect(registers.r3).to.eq(10);
  });

  it('sbc borrow sets the carry', () => {
    const registers = runAsm(`
      ldi r1,0
      ldi r2,1
      ldi r3,0
      sbc r1,r1,r2
      adc r3,r3,r3
      hcf
    `);
    expect(registers.r1).to.eq(-1);
    expect(registers.r3).to.eq(1);
  });

  it('other operations clear the carry', () => {
    const registers = runAsm(`
      ldi r1,0xffff
      ldi r3,0
      add r1,1
      and r1,r1,r1
      adc r3,r3,r3
      hcf
    `);
    expect(registers.r3).to.eq(0);
  });

  it('ldr sign extends the immediate', () => {
    const registers = runAsm(`
      ldr r1,100
      ldr r2,-100
      hcf
    `);
    expect(registers.r1).to.eq(100);
    expect(registers.r2).to.eq(-100);
  });

  it('ldc shifts the register and loads the low byte', () => {
    const registers = runAsm(`
      ldr r1,0
      ldc r1,0x12
      ldc r1,0x34
      hcf
    `);
    expect(registers.r1).to.eq(0x1234);
  });

  it('lsr inserts a zero', () => {
    const registers = runAsm(`
      ldi r2,0x8002
      lsr r1,r2,r0
      hcf
    `);
    expect(registers.r1).to.eq(0x4001);
  });

  it('asr keeps the sign', () => {
    const registers = runAsm(`
      ldi r2,-8
      asr r1,r2,r0
      hcf
    `);
    expect(registers.r1).to.eq(-4);
  });

  it('lsr moves the lost bit to the carry', () => {
    const registers = runAsm(`
      ldi r1,5
      ldi r3,0
      lsr r1,r1,r0
      adc r3,r3,r3
      hcf
    `);
    expect(registers.r1).to.eq(2);
    expect(registers.r3).to.eq(1);
  });

  it('asr moves the lost bit to the carry', () => {
    const registers = runAsm(`
      ldi r1,5
      ldi r3,0
      asr r1,r1,r0
      adc r3,r3,r3
      hcf
    `);
    expect(registers.r1).to.eq(2);
    expect(registers.r3).to.eq(1);
  });

  it('ror inserts the carry and moves the lost bit to it', () => {
    const registers = runAsm(`
      ldi r1,1
      ldi r2,3
      ldi r3,0
      lsr r1,r1,r0
      ror r2,r2,r0
      adc r3,r3,r3
      lsr r2,r2,r0
      hcf
    `);
    expect(registers.r2).to.eq(0x4000);
    expect(registers.r3).to.eq(1);
  });

  it('ldw and stw', () => {
    const registers = runAsm(`
      ldi r1,0x1234
      ldi r2,data
      stw r0,r1,r2
      ldw r3,r0,r2
      hcf
data 0
    `);
    expect(registers.r3).to.eq(0x1234);
  });

  it('ldb reads the high byte first and sign extends', () => {
    const registers = runAsm(`
      ldi r3,data
      ldb r1,r0,r3
      add r3,1
      ldb r2,r0,r3
      hcf
data 0x05ff
    `);
    expect(registers.r1).to.eq(5);
    expect(registers.r2).to.eq(-1);
  });

  it('stb writes only one byte', () => {
    const registers = runAsm(`
      ldi r1,0xabcd
      ldi r2,data
      stb r0,r1,r2
      ldw r3,r0,r2
      lsr r3,r3,r0
      hcf
data 0x1122
    `);
    expect(registers.r3).to.eq(0x6691);
  });

  it('bez jumps when zero', () => {
    const registers = runAsm(`
      ldi r1,0
      ldi r2,skip
      bez r0,r1,r2
      ldi r3,1
skip
      hcf
    `);
    expect(registers.r3).to.eq(0);
  });

  it('bez doesnt jump when not zero', () => {
    const registers = runAsm(`
      ldi r1,5
      ldi r2,skip
      bez r0,r1,r2
      ldi r3,1
skip
      hcf
    `);
    expect(registers.r3).to.eq(1);
  });

  it('bnz jumps when not zero', () => {
    const registers = runAsm(`
      ldi r1,5
      ldi r2,skip
      bnz r0,r1,r2
      ldi r3,1
skip
      hcf
    `);
    expect(registers.r3).to.eq(0);
  });

  it('bnz doesnt jump when zero', () => {
    const registers = runAsm(`
      ldi r1,0
      ldi r2,skip
      bnz r0,r1,r2
      ldi r3,1
skip
      hcf
    `);
    expect(registers.r3).to.eq(1);
  });

  it('bez immediate skips instructions', () => {
    const registers = runAsm(`
      ldi r1,0
      bez r1,4
      ldr r2,1
      ldr r3,1
      ldr r4,1
      hcf
    `);
    expect(registers.r2).to.eq(0);
    expect(registers.r3).to.eq(0);
    expect(registers.r4).to.eq(1);
  });

  it('bnz immediate goes back in a loop', () => {
    const registers = runAsm(`
      ldi r1,3
      ldi r2,0
      add r2,10
      sub r1,1
      bnz r1,-6
      hcf
    `);
    expect(registers.r2).to.eq(30);
  });
});

describe('Basic operations encoding tests', () => {
  it('Encodes as in the manual', () => {
    expect(assemble('and r1,r2,r3').rawObjectCode).to.eq('014c');
    expect(assemble('or r1,r2,r3').rawObjectCode).to.eq('114c');
    expect(assemble('xor r1,r2,r3').rawObjectCode).to.eq('214c');
    expect(assemble('slt r1,r2,r3').rawObjectCode).to.eq('314c');
    expect(assemble('sltu r1,r2,r3').rawObjectCode).to.eq('414c');
    expect(assemble('add r1,r2,r3').rawObjectCode).to.eq('514c');
    expect(assemble('adc r1,r2,r3').rawObjectCode).to.eq('514d');
    expect(assemble('sub r1,r2,r3').rawObjectCode).to.eq('614c');
    expect(assemble('sbc r1,r2,r3').rawObjectCode).to.eq('614d');
    expect(assemble('lsr r1,r2,r0').rawObjectCode).to.eq('a140');
    expect(assemble('asr r1,r2,r0').rawObjectCode).to.eq('a141');
    expect(assemble('ror r1,r2,r0').rawObjectCode).to.eq('a142');
    expect(assemble('ldb r1,r0,r3').rawObjectCode).to.eq('010e');
    expect(assemble('stb r0,r2,r3').rawObjectCode).to.eq('104e');
    expect(assemble('ldw r1,r0,r3').rawObjectCode).to.eq('410e');
    expect(assemble('stw r0,r2,r3').rawObjectCode).to.eq('504e');
    expect(assemble('bez r0,r2,r3').rawObjectCode).to.eq('c04c');
    expect(assemble('bnz r0,r2,r3').rawObjectCode).to.eq('d04c');
    expect(assemble('and r1,10').rawObjectCode).to.eq('090a');
    expect(assemble('or r1,10').rawObjectCode).to.eq('190a');
    expect(assemble('xor r1,-1').rawObjectCode).to.eq('29ff');
    expect(assemble('slt r1,10').rawObjectCode).to.eq('390a');
    expect(assemble('sltu r1,10').rawObjectCode).to.eq('490a');
    expect(assemble('add r1,10').rawObjectCode).to.eq('590a');
    expect(assemble('sub r1,10').rawObjectCode).to.eq('690a');
    expect(assemble('ldr r1,-122').rawObjectCode).to.eq('8986');
    expect(assemble('ldc r1,159').rawObjectCode).to.eq('999f');
    expect(assemble('bez r1,28').rawObjectCode).to.eq('c91c');
    expect(assemble('bnz r1,-6').rawObjectCode).to.eq('d9fa');
    expect(assemble('hcf').rawObjectCode).to.eq('0003');
  });
});

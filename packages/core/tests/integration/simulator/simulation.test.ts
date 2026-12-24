import { expect } from 'chai';
import { assemble } from '../../fixtures/functions';
import { ArchitectureManager, ConsoleDevice, Memory, RegisterBank, Simulation } from '../../../src';

function createSimulation(asm: string) {
  const architecture = ArchitectureManager.getViking16Arch();
  const simulation = new Simulation(
    architecture,
    Memory.createFromArchitecture(architecture),
    RegisterBank.createFromArchitecture(architecture)
  );
  simulation.setRawObjCode(assemble(asm).rawObjectCode!);
  return simulation;
}

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

describe('Simulation tests', () => {
  it('Can be stopped during an infinite loop without step interval', async () => {
    const simulation = createSimulation('loop\n  bnz r7, loop');
    simulation.setStepInterval(0);
    simulation.run();
    await wait(50);
    expect(simulation.isRunning()).to.eq(true);
    simulation.stop();
    await wait(50);
    expect(simulation.isRunning()).to.eq(false);
    expect(simulation.getCycles()).to.be.greaterThan(0);
  });

  it('Can step until the program ends', () => {
    const simulation = createSimulation('ldi r1, 7\nhcf');
    let ended = 0;
    simulation.on('run ended', () => ended++);
    simulation.step();
    simulation.step();
    expect(ended).to.eq(1);
    expect(simulation.hasEnded()).to.eq(true);
    expect(simulation.getRegisterBank().getValue('r1')).to.eq(7);
  });

  it('Reading input keeps the address register while waiting', async () => {
    const simulation = createSimulation('ldi r2, 0xf006\nldw r2, r2\nhcf');
    const consoleDevice = new ConsoleDevice();
    simulation.registerPorts(consoleDevice.getPorts());
    simulation.setStepInterval(0);
    simulation.run();
    await wait(50);
    expect(simulation.isWaitingIO()).to.eq(true);
    expect(simulation.getRegisterBank().getUValue('r2')).to.eq(0xf006);
    consoleDevice.addBytes([0x34, 0x32]);
    await wait(50);
    expect(simulation.getRegisterBank().getValue('r2')).to.eq(42);
  });
});

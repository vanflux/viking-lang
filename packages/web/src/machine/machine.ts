import { ArchitectureManager, CanvasDevice, ConsoleDevice, Memory, RegisterBank, Simulation } from '@vanflux/viking-core';

export function createMachine() {
  const architecture = ArchitectureManager.getViking16Arch();
  const memory = Memory.createFromArchitecture(architecture);
  const registerBank = RegisterBank.createFromArchitecture(architecture);
  const simulation = new Simulation(architecture, memory, registerBank);
  const consoleDevice = new ConsoleDevice();
  const canvasDevice = new CanvasDevice();
  simulation.registerPorts(consoleDevice.getPorts());
  simulation.registerPorts(canvasDevice.getPorts());
  return { architecture, memory, registerBank, simulation, consoleDevice, canvasDevice };
}

export type Machine = ReturnType<typeof createMachine>;

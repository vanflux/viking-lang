import { Simulation } from '../../simulation';
import { Port } from '../port';
import { Device } from './device';

const DEFAULT_COLOR = 0x11;

export class CanvasDevice extends Device {
  private x = 0;
  private y = 0;
  private color = DEFAULT_COLOR;

  private setXPort: Port;
  private setYPort: Port;
  private drawPixelPort: Port;
  private clearPixelPort: Port;
  private clearPort: Port;
  private setColorPort: Port;
  private resizePort: Port;

  private ports: Port[];

  constructor() {
    super('canvas');

    this.setXPort = new Port('setX', undefined, this.setX.bind(this), this);
    this.setYPort = new Port('setY', undefined, this.setY.bind(this), this);
    this.drawPixelPort = new Port('drawPixel', undefined, this.drawPixel.bind(this), this);
    this.clearPixelPort = new Port('clearPixel', undefined, this.clearPixel.bind(this), this);
    this.clearPort = new Port('clear', undefined, this.clear.bind(this), this);
    this.setColorPort = new Port('setColor', undefined, this.setColor.bind(this), this);
    this.resizePort = new Port('resize', undefined, this.resize.bind(this), this);

    this.ports = [
      this.setXPort,
      this.setYPort,
      this.drawPixelPort,
      this.clearPixelPort,
      this.clearPort,
      this.setColorPort,
      this.resizePort,
    ];
  }

  setX(simulation: Simulation, value: number) {
    this.x = value;
    return false;
  }

  setY(simulation: Simulation, value: number) {
    this.y = value;
    return false;
  }

  drawPixel(simulation: Simulation, value: number) {
    this.emit('draw pixel', this.x, this.y, this.color);
    return false;
  }

  clearPixel(simulation: Simulation, value: number) {
    this.emit('clear pixel', this.x, this.y);
    return false;
  }

  clear(simulation: Simulation, value: number) {
    this.emit('clear');
    return false;
  }

  setColor(simulation: Simulation, value: number) {
    this.color = value & 0xff;
    return false;
  }

  resize(simulation: Simulation, value: number) {
    this.emit('resize', this.x, this.y);
    return false;
  }

  reset() {
    this.color = DEFAULT_COLOR;
    this.emit('reset');
  }

  getPorts() {
    return this.ports;
  }
}

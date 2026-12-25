import { SSABlock } from "./blocks";
import { SSAValue, SSAVariable } from "./values";

export abstract class SSAInstruction {
  public __base = 'ssa_instruction';
  public dest?: SSAVariable;
  public hasSideEffects = false;

  public abstract uses(): SSAVariable[];
  public abstract replaceUse(old: SSAVariable, value: SSAValue): boolean;
  public abstract toString(): string;

  public variables() {
    return [...(this.dest ? [this.dest] : []), ...this.uses()];
  }
}

export abstract class SSABranchInstruction extends SSAInstruction {
  public hasSideEffects = true;

  public abstract setBlock(block: SSABlock): SSABranchInstruction;
}

export class SSABranchGoInstruction extends SSABranchInstruction {
  constructor(public target: SSABlock, public params: SSAVariable[]) {super()}

  setBlock(block: SSABlock) {
    this.target.args.forEach(arg => this.params.push(block.getVar(arg.variable.base, false)));
    this.target.registerArgsChangeHandler(arg => {
      this.params.push(block.getVar(arg.variable.base, false));
    });
    return this;
  }

  uses() {
    return this.params;
  }

  replaceUse(old: SSAVariable, value: SSAValue) {
    if (!this.params.includes(old) || !(value instanceof SSAVariable)) return false;
    this.params = this.params.map(param => (param === old ? value : param));
    return true;
  }

  public toString(): string {
    return `BR.GO ${this.target.id}(${this.params.map(x => x.toString()).join(', ')})`;
  }
}

export class SSABranchNZInstruction extends SSABranchInstruction {
  constructor(public input: SSAVariable, public destTrue: SSABlock, public paramsTrue: SSAVariable[], public destFalse: SSABlock, public paramsFalse: SSAVariable[]) {super()}

  setBlock(block: SSABlock) {
    this.destTrue.args.forEach(arg => this.paramsTrue.push(block.getVar(arg.variable.base, false)));
    this.destFalse.args.forEach(arg => this.paramsFalse.push(block.getVar(arg.variable.base, false)));
    this.destTrue.registerArgsChangeHandler(arg => this.paramsTrue.push(block.getVar(arg.variable.base, false)));
    this.destFalse.registerArgsChangeHandler(arg => this.paramsFalse.push(block.getVar(arg.variable.base, false)));
    return this;
  }

  uses() {
    return [this.input, ...this.paramsTrue, ...this.paramsFalse];
  }

  replaceUse(old: SSAVariable, value: SSAValue) {
    if (!this.uses().includes(old) || !(value instanceof SSAVariable)) return false;
    if (this.input === old) this.input = value;
    this.paramsTrue = this.paramsTrue.map(param => (param === old ? value : param));
    this.paramsFalse = this.paramsFalse.map(param => (param === old ? value : param));
    return true;
  }

  public toString(): string {
    const strTrue =  `${this.destTrue.id}(${this.paramsTrue.map(x => x.toString()).join(', ')})`;
    const strFalse = `${this.destFalse.id}(${this.paramsFalse.map(x => x.toString()).join(', ')})`;
    return `BR.NZ ${this.input.toString()} ${strTrue} ${strFalse}`;
  }
}

export class SSAMoveInstruction extends SSAInstruction {
  constructor(public dest: SSAVariable, public input: SSAValue) {super()}
  
  uses() {
    return this.input instanceof SSAVariable ? [this.input] : [];
  }

  replaceUse(old: SSAVariable, value: SSAValue) {
    if (this.input !== old) return false;
    this.input = value;
    return true;
  }

  public toString(): string {
    return `${this.dest.toString()} = ${this.input.toString()}`;
  }
}

export class SSAUnaryInstruction extends SSAInstruction {
  constructor(public dest: SSAVariable, public input: SSAValue, public operation: string) {super()}
  
  uses() {
    return this.input instanceof SSAVariable ? [this.input] : [];
  }

  replaceUse(old: SSAVariable, value: SSAValue) {
    if (this.input !== old) return false;
    this.input = value;
    return true;
  }

  public toString(): string {
    return `${this.dest.toString()} = ${this.operation} ${this.input.toString()}`;
  }
}

export class SSABinaryInstruction extends SSAInstruction {
  constructor(public dest: SSAVariable, public left: SSAValue, public right: SSAValue, public operation: string) {super()}
  
  uses() {
    return [this.left, this.right].filter(value => value instanceof SSAVariable) as SSAVariable[];
  }

  replaceUse(old: SSAVariable, value: SSAValue) {
    if (this.left !== old && this.right !== old) return false;
    if (this.left === old) this.left = value;
    if (this.right === old) this.right = value;
    return true;
  }

  public toString(): string {
    return `${this.dest.toString()} = ${this.left.toString()} ${this.operation} ${this.right.toString()}`;
  }
}

export class SSARetInstruction extends SSAInstruction {
  public hasSideEffects = true;

  constructor(public retVar: SSAValue) {super()}
  
  uses() {
    return this.retVar instanceof SSAVariable ? [this.retVar] : [];
  }

  replaceUse(old: SSAVariable, value: SSAValue) {
    if (this.retVar !== old) return false;
    this.retVar = value;
    return true;
  }

  public toString(): string {
    return `RET ${this.retVar.toString()}`;
  }
}

export class SSACallInstruction extends SSAInstruction {
  public hasSideEffects = true;

  constructor(public func: SSABlock, public dest: SSAVariable, public args: SSAValue[]) {super()}
  
  uses() {
    return this.args.filter(arg => arg instanceof SSAVariable) as SSAVariable[];
  }

  replaceUse(old: SSAVariable, value: SSAValue) {
    if (!this.args.includes(old)) return false;
    this.args = this.args.map(arg => (arg === old ? value : arg));
    return true;
  }

  public toString(): string {
    return `${this.dest.toString()} = CALL ${this.func.name}(${this.args.map(arg => arg.toString()).join(', ')})`;
  }
}

export class SSALoadInstruction extends SSAInstruction {
  public hasSideEffects = true;

  constructor(public dest: SSAVariable, public address: SSAVariable, public bytes: number) {super()}

  uses() {
    return [this.address];
  }

  replaceUse(old: SSAVariable, value: SSAValue) {
    if (this.address !== old || !(value instanceof SSAVariable)) return false;
    this.address = value;
    return true;
  }

  public toString(): string {
    return `${this.dest.toString()} = LOAD${this.bytes === 1 ? '.B' : ''} ${this.address.toString()}`;
  }
}

export class SSAStoreInstruction extends SSAInstruction {
  public hasSideEffects = true;

  constructor(public address: SSAVariable, public value: SSAVariable, public bytes: number) {super()}

  uses() {
    return [this.address, this.value];
  }

  replaceUse(old: SSAVariable, value: SSAValue) {
    if ((this.address !== old && this.value !== old) || !(value instanceof SSAVariable)) return false;
    if (this.address === old) this.address = value;
    if (this.value === old) this.value = value;
    return true;
  }

  public toString(): string {
    return `STORE${this.bytes === 1 ? '.B' : ''} ${this.address.toString()}, ${this.value.toString()}`;
  }
}

export class SSAFrameAddressInstruction extends SSAInstruction {
  constructor(public dest: SSAVariable, public offsetWords: number, public sizeWords: number) {super()}

  uses() {
    return [];
  }

  replaceUse() {
    return false;
  }

  public toString(): string {
    return `${this.dest.toString()} = FRAMEADDR ${this.offsetWords} ${this.sizeWords}`;
  }
}

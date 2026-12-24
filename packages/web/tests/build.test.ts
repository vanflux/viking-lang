import { describe, expect, it } from 'vitest';
import { build, type Language } from '../src/machine/build';
import { examples } from '../src/machine/examples';
import { createMachine } from '../src/machine/machine';
import { forEachLinePixel } from '../src/machine/line';
import { appendOutput, type OutputSegment } from '../src/machine/output';

async function run(language: Language, code: string) {
  const machine = createMachine();
  const written: (string | number)[] = [];
  let pixels = 0;
  machine.consoleDevice.on('write char', char => written.push(char));
  machine.consoleDevice.on('write int', int => written.push(int));
  machine.canvasDevice.on('draw pixel', () => pixels++);
  machine.simulation.setRawObjCode(build(machine, language, code).objectCode);
  machine.simulation.setStepInterval(0);
  await new Promise<void>((resolve, reject) => {
    machine.simulation.on('run ended', resolve);
    machine.simulation.on('run error', reject);
    machine.simulation.run();
  });
  return { output: written.join(''), pixels };
}

const example = (language: Language, name: string) => examples[language].find(x => x.name === name)!.code;

describe('build', () => {
  it('runs the assembly examples', async () => {
    expect((await run('asm', example('asm', 'Hello world'))).output).toBe('hello world!');
    expect((await run('asm', example('asm', 'Canvas drawing'))).pixels).toBeGreaterThan(100);
  });

  it('runs the viking-lang examples', async () => {
    expect((await run('viking', example('viking', 'Hello world'))).output).toBe('Hello, world!\n');
    expect((await run('viking', example('viking', 'Fibonacci'))).output).toBe('fib(12) = 144\n');
    expect((await run('viking', example('viking', 'Bubble sort'))).output).toBe('-3 0 5 7 19 23 42 88 \n');
    expect((await run('viking', example('viking', 'Linked list'))).output).toBe('sum = 55\n');
  });

  it('maps symbols to assembly lines', () => {
    const { symbolLines, symbolTable } = build(createMachine(), 'asm', 'main\n\tldi r1, 1\nend\n\thcf');
    expect(symbolLines).toEqual({ main: 1, end: 3 });
    expect(symbolTable).toEqual({ main: 0, end: 2, $end: 4 });
  });

  it('builds every example', () => {
    for (const { code } of examples.asm) expect(build(createMachine(), 'asm', code).objectCode).not.toBe('');
  });
});

describe('output', () => {
  it('merges consecutive writes of the same kind', () => {
    let segments: OutputSegment[] = [];
    segments = appendOutput(segments, 'a', 'program');
    segments = appendOutput(segments, 'b', 'program');
    segments = appendOutput(segments, 'c', 'info');
    expect(segments.map(({ kind, text }) => [kind, text])).toEqual([
      ['program', 'ab'],
      ['info', 'c'],
    ]);
  });
});

describe('forEachLinePixel', () => {
  it('covers both ends of a diagonal', () => {
    const pixels: number[][] = [];
    forEachLinePixel(3, 3, 0, 0, (x, y) => pixels.push([x, y]));
    expect(pixels).toEqual([
      [3, 3],
      [2, 2],
      [1, 1],
      [0, 0],
    ]);
  });
});

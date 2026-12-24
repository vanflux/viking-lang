import bubbleSort from '../../examples/bubble-sort.vk?raw';
import drawing from '../../examples/drawing.asm?raw';
import fibonacci from '../../examples/fibonacci.vk?raw';
import helloWorld from '../../examples/hello-world.asm?raw';
import helloWorldVk from '../../examples/hello-world.vk?raw';
import linkedList from '../../examples/linked-list.vk?raw';
import mandelbrot from '../../examples/mandelbrot.vk?raw';
import movingBlock from '../../examples/moving-block.asm?raw';
import type { Language } from './build';

export interface Example {
  name: string;
  code: string;
}

export const examples: Record<Language, Example[]> = {
  asm: [
    { name: 'Hello world', code: helloWorld },
    { name: 'Canvas drawing', code: drawing },
    { name: 'Canvas moving block', code: movingBlock },
  ],
  viking: [
    { name: 'Hello world', code: helloWorldVk },
    { name: 'Mandelbrot (canvas)', code: mandelbrot },
    { name: 'Fibonacci', code: fibonacci },
    { name: 'Bubble sort', code: bubbleSort },
    { name: 'Linked list', code: linkedList },
  ],
};

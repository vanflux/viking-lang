import { NamedDoc } from '../../common';

export { vikingLexer as Lexer } from './antlr/vikingLexer';
export * from './antlr/vikingParser';
export { vikingParser as Parser } from './antlr/vikingParser';

export const KEYWORDS: NamedDoc[] = [
  {
    name: 'int',
    signature: 'int name = value;\nint name[size];\nint name(int param, ...) { ... }',
    description:
      'Declares an integer variable, an array or a function. `int` is the only type; arrays and pointers are ints holding an address.',
    example: 'int count = 0;\nint values[4] = [1, 2];\nint twice(int x) {\n  return x + x;\n}',
  },
  {
    name: 'if',
    signature: 'if (condition) { ... }',
    description: 'Runs the block when the condition is not zero.',
    example: 'if (a < b) {\n  a = b;\n}',
  },
  {
    name: 'else',
    signature: 'if (condition) { ... } else { ... }',
    description: 'Runs the block when the condition of the `if` is zero.',
    example: 'if (a < b) {\n  max = b;\n} else {\n  max = a;\n}',
  },
  {
    name: 'while',
    signature: 'while (condition) { ... }',
    description: 'Repeats the block while the condition is not zero.',
    example: 'int i = 0;\nwhile (i < 10) {\n  i = i + 1;\n}',
  },
  {
    name: 'return',
    signature: 'return value;',
    description: 'Leaves the function with a value. The value returned from `main` is written to the console.',
    example: 'int main() {\n  return 42;\n}',
  },
];

import { NamedDoc } from '../../common';

export { vikingLexer as Lexer } from './antlr/vikingLexer';
export * from './antlr/vikingParser';
export { vikingParser as Parser } from './antlr/vikingParser';

export const KEYWORDS: NamedDoc[] = [
  {
    name: 'int',
    signature: 'int name = value;\nint name[size];\nint name[rows][columns];\nint* pointer;\nint name(int param, ...) { ... }',
    description:
      'A 16-bit integer: a variable, an array (any number of dimensions, `m[i][j]`), a pointer (`int*`) or the return type of a function.',
    example: 'int count = 0;\nint values[4] = [1, 2];\nint* p = values;\nint twice(int x) {\n  return x * 2;\n}',
  },
  {
    name: 'char',
    signature: 'char name = \'a\';\nchar name[size];\nchar* string = "...";',
    description:
      "A character. In arrays, strings and behind a `char*` it takes 1 byte; a `char` variable works like an `int`. `'a'` is the code of `a`, and `'\\n'`, `'\\t'`, `'\\0'`... work too.",
    example: 'char* message = "hi";\nchar buffer[8];\nchar upper = message[0] - 32;',
  },
  {
    name: 'true',
    signature: 'true',
    description: 'The number 1.',
    example: 'int done = true;',
  },
  {
    name: 'false',
    signature: 'false',
    description: 'The number 0.',
    example: 'int done = false;',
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
    description: 'Leaves the function with a value. The value returned from `main` is ignored.',
    example: 'int twice(int x) {\n  return x * 2;\n}',
  },
];

import { Doc, NamedDoc } from '../common';
import { PRELUDE } from './stdlib/prelude';

export interface Library extends Doc {
  source: string;
  functions: NamedDoc[];
}

export const DIRECTIVES: NamedDoc[] = [
  {
    name: '#include',
    signature: '#include <library>',
    description: 'Adds a library to the program. Each library is included once, however many times it is named.',
    example: '#include <stdlib>\n\nint main() {\n  int p = malloc(4);\n  return 0;\n}',
  },
];

export const LIBRARIES: Record<string, Library> = {
  stdlib: {
    source: PRELUDE,
    signature: '#include <stdlib>',
    description:
      'Standard library: memory (`malloc`, `free`), output (`print`, `println`, `printf`) and strings (`strlen`, `strcmp`, `strcpy`, `strcat`, `strchr`, `strdup`). Reserves those names and `heapfree` and `heaptop`.',
    example: '#include <stdlib>',
    functions: [
      {
        name: 'malloc',
        signature: 'int malloc(int words)',
        description:
          'Allocates `words` words on the heap and returns their address, or 0 when the heap is full. `p[-1]` holds the block size.',
        example: '#include <stdlib>\n\nint main() {\n  int p = malloc(3);\n  p[0] = 1;\n  return p[0];\n}',
      },
      {
        name: 'free',
        signature: 'int free(int pointer)',
        description: 'Gives a block returned by `malloc` back to the heap. `free(0)` does nothing.',
        example: '#include <stdlib>\n\nint main() {\n  int p = malloc(3);\n  free(p);\n  return 0;\n}',
      },
      {
        name: 'print',
        signature: 'int print(int string)',
        description: 'Writes a string to the console.',
        example: '#include <stdlib>\n\nint main() {\n  print("hello ");\n  return 0;\n}',
      },
      {
        name: 'println',
        signature: 'int println(int string)',
        description: 'Writes a string and a newline to the console.',
        example: '#include <stdlib>\n\nint main() {\n  println("hello");\n  return 0;\n}',
      },
      {
        name: 'printf',
        signature: 'int printf(int format, int a, int b, int c, int d)',
        description:
          'Writes the format to the console, replacing each `%d` with the next argument as a number and each `%c` as a character. `%%` writes `%`. Takes up to 4 arguments.',
        example: '#include <stdlib>\n\nint main() {\n  printf("%d + %d = %d\\n", 1, 2, 3);\n  return 0;\n}',
      },
      {
        name: 'strlen',
        signature: 'int strlen(int string)',
        description: 'Returns the number of characters before the 0 that ends the string.',
        example: '#include <stdlib>\n\nint main() {\n  return strlen("hello");\n}',
      },
      {
        name: 'strcmp',
        signature: 'int strcmp(int a, int b)',
        description:
          'Compares two strings. Returns 0 when they are equal, a negative number when `a` comes first and a positive one when `b` does.',
        example: '#include <stdlib>\n\nint main() {\n  if (strcmp("abc", "abd") < 0) {\n    println("abc first");\n  }\n  return 0;\n}',
      },
      {
        name: 'strcpy',
        signature: 'int strcpy(int dest, int src)',
        description: 'Copies `src` and its ending 0 into `dest`, which must have room for it. Returns `dest`.',
        example: '#include <stdlib>\n\nint main() {\n  int buffer[8];\n  strcpy(buffer, "hi");\n  println(buffer);\n  return 0;\n}',
      },
      {
        name: 'strcat',
        signature: 'int strcat(int dest, int src)',
        description: 'Appends `src` to the end of `dest`, which must have room for both. Returns `dest`.',
        example:
          '#include <stdlib>\n\nint main() {\n  int buffer[8];\n  strcpy(buffer, "ab");\n  strcat(buffer, "cd");\n  println(buffer);\n  return 0;\n}',
      },
      {
        name: 'strchr',
        signature: 'int strchr(int string, int char)',
        description: 'Returns the address of the first `char` in the string, or 0 when it is not there.',
        example: '#include <stdlib>\n\nint main() {\n  int at = strchr("hello", 108);\n  println(at);\n  return 0;\n}',
      },
      {
        name: 'strdup',
        signature: 'int strdup(int string)',
        description: 'Copies the string into a new block from `malloc` and returns it, or 0 when the heap is full. Release it with `free`.',
        example:
          '#include <stdlib>\n\nint main() {\n  int copy = strdup("hello");\n  copy[0] = 72;\n  println(copy);\n  free(copy);\n  return 0;\n}',
      },
    ],
  },
};

export interface PreprocessIssue {
  line: number;
  column: number;
  message: string;
}

export interface PreprocessResult {
  code: string;
  headerLines: number;
  issues: PreprocessIssue[];
}

export function preprocess(code: string): PreprocessResult {
  const included = new Set<string>();
  const issues: PreprocessIssue[] = [];
  const lines = code.split('\n').map((text, index) => {
    const column = text.search(/\S/) + 1;
    if (!text.trimStart().startsWith('#')) return text;
    const match = text.trim().match(/^#include\s*<(\w+)>$/);
    if (!match) {
      issues.push({ line: index + 1, column, message: `invalid preprocessor directive '${text.trim()}'` });
    } else if (!(match[1] in LIBRARIES)) {
      issues.push({ line: index + 1, column, message: `unknown library '${match[1]}'` });
    } else {
      included.add(match[1]);
    }
    return '';
  });
  const header = [...included].map(name => LIBRARIES[name].source).join('\n');
  return { code: header + lines.join('\n'), headerLines: header.split('\n').length - 1, issues };
}

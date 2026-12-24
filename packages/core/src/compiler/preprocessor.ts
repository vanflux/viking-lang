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
    description: 'Standard library: `malloc` and `free`. Reserves the names `malloc`, `free`, `heapfree` and `heaptop`.',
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

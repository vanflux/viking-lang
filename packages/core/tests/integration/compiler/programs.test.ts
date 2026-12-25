import { expect } from 'chai';
import { cProgram1 } from '../../fixtures/c-programs/cProgram1';
import { cProgram2 } from '../../fixtures/c-programs/cProgram2';
import { cProgram3 } from '../../fixtures/c-programs/cProgram3';
import { cProgram4 } from '../../fixtures/c-programs/cProgram4';
import { cProgram5 } from '../../fixtures/c-programs/cProgram5';
import { cProgram6 } from '../../fixtures/c-programs/cProgram6';
import { cProgram7 } from '../../fixtures/c-programs/cProgram7';
import { cProgram8 } from '../../fixtures/c-programs/cProgram8';
import { cProgram9 } from '../../fixtures/c-programs/cProgram9';
import { cProgram10 } from '../../fixtures/c-programs/cProgram10';
import { cProgram11 } from '../../fixtures/c-programs/cProgram11';
import { cProgram12 } from '../../fixtures/c-programs/cProgram12';
import { cProgram13 } from '../../fixtures/c-programs/cProgram13';
import { cProgram14 } from '../../fixtures/c-programs/cProgram14';
import { cProgram15 } from '../../fixtures/c-programs/cProgram15';
import { compile, compileAndRun } from '../../fixtures/functions';

describe('Complete program tests', () => {
  [
    { code: cProgram1(), expected: [1344] },
    { code: cProgram2(), expected: [6765] },
    { code: cProgram3(), expected: [5] },
    { code: cProgram4(), expected: [95] },
    { code: cProgram5(), expected: [60] },
    { code: cProgram6(), expected: [60] },
    { code: cProgram7(), expected: [60] },
    { code: cProgram8(), expected: [25] },
    { code: cProgram9(), expected: [55] },
    { code: cProgram10(), expected: [27] },
    { code: cProgram11(), expected: [42] },
    { code: cProgram12(), expected: [1030] },
    { code: cProgram13(), expected: [1100] },
    { code: cProgram14(), expected: [110] },
    { code: cProgram15(), expected: [55] },
  ].forEach(({ code, expected }, i) => {
    it(`Compile and run program ${i + 1}`, async () => {
      expect(await compileAndRun(code)).to.deep.eq({ numbers: expected, chars: [] });
    });
  });
});

describe('Strings and output', () => {
  it('Does not print the value returned from main', async () => {
    const code = 'int main() { return 7; }';
    expect(await compileAndRun(code)).to.deep.eq({ numbers: [], chars: [] });
  });

  it('Stores a string literal as a 0-terminated byte array', async () => {
    const code = '#include <stdlib>\nint main() { char* s = "AB"; printf("%d", s[0] + s[1] + s[2]); }';
    expect(await compileAndRun(code)).to.deep.eq({ numbers: [131], chars: [] });
  });

  it('Passes missing trailing arguments as 0', async () => {
    const code = '#include <stdlib>\nint pick(int a, int b) { return a + b; } int main() { printf("%d", pick(5)); }';
    expect(await compileAndRun(code)).to.deep.eq({ numbers: [5], chars: [] });
  });

  it('Writes to the console ports through the builtins', async () => {
    const code = 'int main() { consolewritei[0] = 12; consolewritec[0] = 65; }';
    expect(await compileAndRun(code)).to.deep.eq({ numbers: [12], chars: ['A'] });
  });

  it('print writes a string and println adds a newline', async () => {
    const code = '#include <stdlib>\nint main() { print("ab"); println("c"); }';
    expect(await compileAndRun(code)).to.deep.eq({ numbers: [], chars: ['a', 'b', 'c', '\n'] });
  });

  it('printf replaces %d and %c with the arguments', async () => {
    const code = '#include <stdlib>\nint main() { printf("%d,%c,%d", 7, 66, -3); }';
    expect(await compileAndRun(code)).to.deep.eq({ numbers: [7, -3], chars: [',', 'B', ','] });
  });

  it('printf writes %% and a trailing % as %', async () => {
    const code = '#include <stdlib>\nint main() { printf("1%%2%"); }';
    expect(await compileAndRun(code)).to.deep.eq({ numbers: [], chars: ['1', '%', '2', '%'] });
  });

  it('printf understands escapes in the format', async () => {
    const code = '#include <stdlib>\nint main() { printf("a\\tb\\n"); }';
    expect(await compileAndRun(code)).to.deep.eq({ numbers: [], chars: ['a', '\t', 'b', '\n'] });
  });
});

describe('String functions', () => {
  it('strlen counts the characters', async () => {
    const code = '#include <stdlib>\nint main() { printf("%d", strlen("hello")); }';
    expect(await compileAndRun(code)).to.deep.eq({ numbers: [5], chars: [] });
  });

  it('strcmp returns 0 for equal strings', async () => {
    const code = '#include <stdlib>\nint main() { printf("%d", strcmp("abc", "abc")); }';
    expect(await compileAndRun(code)).to.deep.eq({ numbers: [0], chars: [] });
  });

  it('strcmp returns the difference of the first different characters', async () => {
    const code = '#include <stdlib>\nint main() { printf("%d", strcmp("abc", "abd")); }';
    expect(await compileAndRun(code)).to.deep.eq({ numbers: [-1], chars: [] });
  });

  it('strcmp puts the shorter string first', async () => {
    const code = '#include <stdlib>\nint main() { printf("%d", strcmp("ab", "abc")); }';
    expect(await compileAndRun(code)).to.deep.eq({ numbers: [-99], chars: [] });
  });

  it('strcmp puts the longer string last', async () => {
    const code = '#include <stdlib>\nint main() { printf("%d", strcmp("abc", "ab")); }';
    expect(await compileAndRun(code)).to.deep.eq({ numbers: [99], chars: [] });
  });

  it('strcpy copies the string and its ending 0', async () => {
    const code = '#include <stdlib>\nint main() { char b[4] = [9, 9, 9, 9]; strcpy(b, "hi"); printf("%d", b[2]); print(b); }';
    expect(await compileAndRun(code)).to.deep.eq({ numbers: [0], chars: ['h', 'i'] });
  });

  it('strcat appends to the end', async () => {
    const code = '#include <stdlib>\nint main() { char b[8]; strcpy(b, "ab"); strcat(b, "cd"); printf("%d", strlen(b)); print(b); }';
    expect(await compileAndRun(code)).to.deep.eq({ numbers: [4], chars: ['a', 'b', 'c', 'd'] });
  });

  it('strchr returns the address of the character', async () => {
    const code = '#include <stdlib>\nint main() { char* s = "hello"; printf("%d", strchr(s, 108) - s); }';
    expect(await compileAndRun(code)).to.deep.eq({ numbers: [2], chars: [] });
  });

  it('strchr returns 0 when the character is missing', async () => {
    const code = '#include <stdlib>\nint main() { printf("%d", strchr("hello", 122)); }';
    expect(await compileAndRun(code)).to.deep.eq({ numbers: [0], chars: [] });
  });

  it('strdup makes a separate copy', async () => {
    const code = '#include <stdlib>\nint main() { char* s = "ab"; char* d = strdup(s); d[0] = 67; print(d); print(s); }';
    expect(await compileAndRun(code)).to.deep.eq({ numbers: [], chars: ['C', 'b', 'a', 'b'] });
  });
});

describe('Operators', () => {
  it('Multiplies and divides', async () => {
    const code = '#include <stdlib>\nint main() { int a = 6; int b = -4; printf("%d %d %d %d", a * 7, 100 / a, b / 3, a * b); }';
    expect(await compileAndRun(code)).to.deep.eq({ numbers: [42, 16, -1, -24], chars: [' ', ' ', ' '] });
  });

  it('Multiplies before adding', async () => {
    const code = '#include <stdlib>\nint main() { int a = 2; printf("%d %d", 1 + a * 3, (1 + a) * 3); }';
    expect(await compileAndRun(code)).to.deep.eq({ numbers: [7, 9], chars: [' '] });
  });

  it('== and != give 1 or 0', async () => {
    const code = '#include <stdlib>\nint main() { int a = 3; printf("%d %d %d %d", a == 3, a == 4, a != 3, a != 4); }';
    expect(await compileAndRun(code)).to.deep.eq({ numbers: [1, 0, 0, 1], chars: [' ', ' ', ' '] });
  });

  it('&& and || give 1 or 0', async () => {
    const code = '#include <stdlib>\nint main() { int t = 5; int f = 0; printf("%d %d %d %d", t && t, t && f, f || f, f || t); }';
    expect(await compileAndRun(code)).to.deep.eq({ numbers: [1, 0, 0, 1], chars: [' ', ' ', ' '] });
  });

  it('&& binds tighter than ||', async () => {
    const code = '#include <stdlib>\nint main() { int i = 0; while (i < 10 && i * i < 20 || i == 0) i++; printf("%d", i); }';
    expect(await compileAndRun(code)).to.deep.eq({ numbers: [5], chars: [] });
  });

  it('true is 1 and false is 0', async () => {
    const code = '#include <stdlib>\nint main() { printf("%d %d", true, false); }';
    expect(await compileAndRun(code)).to.deep.eq({ numbers: [1, 0], chars: [' '] });
  });

  it('++ and -- work before and after the variable', async () => {
    const code = '#include <stdlib>\nint main() { int a = 5; a++; ++a; int b = a++; int c = --a; a--; printf("%d %d %d", a, b, c); }';
    expect(await compileAndRun(code)).to.deep.eq({ numbers: [6, 7, 7], chars: [' ', ' '] });
  });

  it('The heap starts after the routines that * and / use', async () => {
    const code = '#include <stdlib>\nint main() { int* p = malloc(200); int i = 0; while (i < 200) { p[i] = 0; i++; } int a = 100; printf("%d", a / 7); }';
    expect(await compileAndRun(code)).to.deep.eq({ numbers: [14], chars: [] });
  });

  it('+=, -=, *= and /= update the variable', async () => {
    const code = '#include <stdlib>\nint main() { int a = 5; a += 3; a -= 1; a *= 4; a /= 2; printf("%d", a); }';
    expect(await compileAndRun(code)).to.deep.eq({ numbers: [14], chars: [] });
  });
});

describe('Pointers and strings', () => {
  it('char* strings print with %s', async () => {
    const code = '#include <stdlib>\nint main() { char* s = "hi"; printf("%s=%d %c", s, strlen(s), s[1]); }';
    expect(await compileAndRun(code)).to.deep.eq({ numbers: [2], chars: ['h', 'i', '=', ' ', 'i'] });
  });

  it('char arrays use 1 byte per element', async () => {
    const code = '#include <stdlib>\nint main() { char b[3] = [\'o\', \'k\', 0]; int t[2] = [1, 2]; printf("%s %d", b, t[1]); }';
    expect(await compileAndRun(code)).to.deep.eq({ numbers: [2], chars: ['o', 'k', ' '] });
  });

  it('Global char arrays are byte arrays', async () => {
    const code = '#include <stdlib>\nchar g[4] = [\'a\', \'b\', \'c\']; int main() { printf("%s %d", g, g[3]); }';
    expect(await compileAndRun(code)).to.deep.eq({ numbers: [0], chars: ['a', 'b', 'c', ' '] });
  });

  it('* reads and writes through a pointer', async () => {
    const code = '#include <stdlib>\nint main() { int t[3] = [10, 20, 30]; int* p = t; p++; *p += 5; printf("%d %d %d", *p, t[1], *(p + 1)); }';
    expect(await compileAndRun(code)).to.deep.eq({ numbers: [25, 25, 30], chars: [' ', ' '] });
  });

  it('Subtracting pointers counts elements', async () => {
    const code = '#include <stdlib>\nint* skip(int* p) { return p + 2; } int main() { int t[4] = [1, 2, 3, 4]; int* q = skip(t); printf("%d %d", *q, q - t); }';
    expect(await compileAndRun(code)).to.deep.eq({ numbers: [3, 2], chars: [' '] });
  });

  it('Accepts the empty string', async () => {
    const code = '#include <stdlib>\nint main() { char* s = ""; printf("[%s]%d", s, strlen(s)); }';
    expect(await compileAndRun(code)).to.deep.eq({ numbers: [0], chars: ['[', ']'] });
  });
});

describe('Multi-dimensional arrays', () => {
  it('Reads and writes a 5 x 5 matrix', async () => {
    const code = '#include <stdlib>\nint main() { int m[5][5]; int i = 0; while (i < 5) { int j = 0; while (j < 5) { m[i][j] = i * 10 + j; j++; } i++; } printf("%d %d %d", m[0][0], m[2][3], m[4][4]); }';
    expect(await compileAndRun(code)).to.deep.eq({ numbers: [0, 23, 44], chars: [' ', ' '] });
  });

  it('Takes a nested initializer, row by row', async () => {
    const code = '#include <stdlib>\nint main() { int m[2][3] = [[1, 2, 3], [4, 5]]; printf("%d %d %d", m[0][2], m[1][0], m[1][1]); }';
    expect(await compileAndRun(code)).to.deep.eq({ numbers: [3, 4, 5], chars: [' ', ' '] });
  });

  it('Infers the first size and gives each row as a pointer', async () => {
    const code = '#include <stdlib>\nint main() { int m[][2] = [[1, 2], [3, 4], [5, 6]]; int* row = m[2]; printf("%d %d", row[0], row[1]); }';
    expect(await compileAndRun(code)).to.deep.eq({ numbers: [5, 6], chars: [' '] });
  });

  it('Zero-fills a global matrix', async () => {
    const code = '#include <stdlib>\nint g[3][4] = [[1], [0, 7]]; int main() { printf("%d %d %d", g[0][0], g[1][1], g[2][3]); }';
    expect(await compileAndRun(code)).to.deep.eq({ numbers: [1, 7, 0], chars: [' ', ' '] });
  });

  it('Stores strings in a char matrix', async () => {
    const code = '#include <stdlib>\nint main() { char names[3][8]; strcpy(names[0], "ana"); strcpy(names[2], "carol"); printf("%s %s", names[0], names[2]); }';
    expect(await compileAndRun(code)).to.deep.eq({ numbers: [], chars: [...'ana carol'] });
  });

  it('Packs a global char matrix in bytes', async () => {
    const code = "#include <stdlib>\nchar words[2][4] = [['h', 'i'], ['y', 'o']]; int main() { printf(\"%s %s\", words[0], words[1]); }";
    expect(await compileAndRun(code)).to.deep.eq({ numbers: [], chars: [...'hi yo'] });
  });

  it('Lays out three dimensions in row-major order', async () => {
    const code = '#include <stdlib>\nint main() { int c[2][3][4]; c[1][2][3] = 42; int* flat = c[0][0]; printf("%d", flat[23]); }';
    expect(await compileAndRun(code)).to.deep.eq({ numbers: [42], chars: [] });
  });

  it('Uses a matrix element as an index in a compound assignment', async () => {
    const code = '#include <stdlib>\nint main() { int m[2][2] = [[0, 2], [1, 0]]; int p[3] = [5, 6, 7]; p[m[0][1]] += 10; printf("%d", p[2]); }';
    expect(await compileAndRun(code)).to.deep.eq({ numbers: [17], chars: [] });
  });

  it('Rejects assigning to a whole row', () => {
    expect(() => compile('int main() { int m[2][2]; m[0] = 1; return 0; }')).to.throw('Cannot assign to "m[0]"');
  });
});

describe('Char type and literals', () => {
  it('char variables work like int', async () => {
    const code = "#include <stdlib>\nchar g = 'a'; int main() { char c = g + 1; printf(\"%c%d\", c, c); }";
    expect(await compileAndRun(code)).to.deep.eq({ numbers: [98], chars: ['b'] });
  });

  it('char works in params, returns and arrays', async () => {
    const code = "#include <stdlib>\nchar up(char c) { return c - 32; } int main() { char s[2] = ['h', 'i']; printf(\"%c%c\", up(s[0]), up(s[1])); }";
    expect(await compileAndRun(code)).to.deep.eq({ numbers: [], chars: ['H', 'I'] });
  });

  it('Character literals understand escapes', async () => {
    const code = "#include <stdlib>\nint main() { printf(\"%d %d %d %d\", '\\n', '\\'', '\\\\', '\\0'); }";
    expect(await compileAndRun(code)).to.deep.eq({ numbers: [10, 39, 92, 0], chars: [' ', ' ', ' '] });
  });

  it('Accepts hexadecimal, octal and binary numbers', async () => {
    const code = '#include <stdlib>\nint main() { printf("%d %d %d %d", 0x1F, 0o17, 0b101, -0x10); }';
    expect(await compileAndRun(code)).to.deep.eq({ numbers: [31, 15, 5, -16], chars: [' ', ' ', ' '] });
  });

  it('Accepts hexadecimal numbers in array sizes and global initializers', async () => {
    const code = '#include <stdlib>\nint t[0x4] = [0b11, 0x10]; int main() { printf("%d", t[0] + t[1] + t[3]); }';
    expect(await compileAndRun(code)).to.deep.eq({ numbers: [19], chars: [] });
  });

  it('Rejects digits that do not belong to the base', () => {
    expect(() => compile('int main() { return 0b12; }')).to.throw("Syntax error at 1:24: extraneous input '2'");
  });
});

describe('Compiler errors', () => {
  it('Folds constants to the values the hardware computes', async () => {
    const { numbers } = await compileAndRun(`#include <stdlib>
    int add(int a, int b) { return a + b; }
    int mul(int a, int b) { return a * b; }
    int div(int a, int b) { return a / b; }
    int lt(int a, int b) { return a < b; }
    int gt(int a, int b) { return a > b; }
    int eq(int a, int b) { return a == b; }
    int neg(int a) { return -a; }
    int main() {
      printf("%d %d %d %d ", 30000 + 30000, add(30000, 30000), 300 * 300, mul(300, 300));
      printf("%d %d %d %d ", -7 / 2, div(-7, 2), 65535 < 0, lt(65535, 0));
      printf("%d %d %d %d ", 3 > 2, gt(3, 2), 65536 == 0, eq(65536, 0));
      printf("%d %d", -(-32768), neg(-32768));
    }`);
    expect(numbers).to.deep.equal([-5536, -5536, 24464, 24464, -3, -3, 1, 1, 1, 1, 1, 1, -32768, -32768]);
  });

  it('Keeps two block arguments apart when a branch passes them the same variable', async () => {
    const { numbers } = await compileAndRun(`#include <stdlib>
    int twice(int x, int i) {
      int a = x;
      int b = x;
      while (i) { a = a + 1; b = b + 2; i = i - 1; }
      return a * 100 + b;
    }
    int main() {
      printf("%d", twice(1, 3));
    }`);
    expect(numbers).to.deep.equal([407]);
  });

  it('Gives a repeated branch param a register no later block argument inherits', async () => {
    const { numbers } = await compileAndRun(`#include <stdlib>
    int mix(int x, int i, int y) {
      int a = x;
      int b = x;
      int c = y;
      while (i) { a = a + 1; b = b + 2; c = c + 3; i = i - 1; }
      return a * 100 + b * 10 + c;
    }
    int main() {
      printf("%d", mix(1, 2, 5));
    }`);
    expect(numbers).to.deep.equal([361]);
  });

  it('Rejects non-constant global initializers', () => {
    expect(() => compile('int a = 1; int b = a; int main() { return b; }')).to.throw('Global initializer must be constant');
  });

  it('Rejects functions defined twice', () => {
    expect(() => compile('#include <stdlib>\nint malloc(int n) { return 0; } int main() { return 0; }')).to.throw('defined twice');
  });

  it('Reports syntax errors with the line of the user program', () => {
    expect(() => compile('int main() {\n  return 1\n}')).to.throw('Syntax error at 3:1');
    expect(() => compile('int main() { return 1; }\n)')).to.throw('Syntax error at 2:1');
    expect(() => compile('int main() {\n  return 1 $ 2;\n}')).to.throw('Syntax error at 2:12');
  });

  it('Includes the stdlib only when asked', () => {
    expect(compile('int main() { return 1; }').code).not.to.contain('malloc');
    expect(compile('#include <stdlib>\nint main() { return malloc(1); }').code).to.contain('malloc');
    expect(() => compile('int main() { return malloc(1); }')).to.throw();
  });

  it('Reports syntax errors with the line of the user program after an include', () => {
    expect(() => compile('#include <stdlib>\n#include <stdlib>\nint main() {\n  return 1\n}')).to.throw('Syntax error at 5:1');
  });

  it('Rejects unknown libraries and directives', () => {
    expect(() => compile('#include <stdio>\nint main() { return 0; }')).to.throw("Syntax error at 1:1: unknown library 'stdio'");
    expect(() => compile('int main() { return 0; }\n  #define X 1')).to.throw("Syntax error at 2:3: invalid preprocessor directive '#define X 1'");
  });
});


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
    { code: cProgram1(), expected: [ 1344 ] },
    { code: cProgram2(), expected: [ 6765 ] },
    { code: cProgram3(), expected: [ 5 ] },
    { code: cProgram4(), expected: [ 95 ] },
    { code: cProgram5(), expected: [ 60 ] },
    { code: cProgram6(), expected: [ 60 ] },
    { code: cProgram7(), expected: [ 60 ] },
    { code: cProgram8(), expected: [ 25 ] },
    { code: cProgram9(), expected: [ 55 ] },
    { code: cProgram10(), expected: [ 27 ] },
    { code: cProgram11(), expected: [ 42 ] },
    { code: cProgram12(), expected: [ 1030 ] },
    { code: cProgram13(), expected: [ 1100 ] },
    { code: cProgram14(), expected: [ 110 ] },
    { code: cProgram15(), expected: [ 55 ] },
  ].forEach(({ code, expected }, i) => {
    it(`Compile and run program ${i + 1}`, async () => {
      expect(await compileAndRun(code)).to.deep.eq({ numbers: expected, chars: [] });
    });
  });
});

describe('Compiler errors', () => {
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
    expect(compile('#include <stdlib>\nint main() { return 1; }').code).to.contain('malloc');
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


import { expect } from 'chai';
import { optimize } from '../../../../src/compiler';
import { genAst, genSSA } from '../../../fixtures/functions';

describe('SSA optimizer tests', () => {
  it('Folds constants, propagates copies and removes dead code', () => {
    const ssaIr = genSSA(
      genAst(`
      int test(int a) {
        int b = 2 * 3;
        int c = b;
        int unused = a * 7;
        int arr[4];
        arr[1] = c + a;
        return arr[1] - (-4);
      }
    `)
    );
    optimize(ssaIr);
    expect(ssaIr.toString()).to.equal(`test_0(int a0):
arr0 = FRAMEADDR 0 4
_T4 = arr0 + 2
_T5 = 6 + a0
STORE _T4, _T5
_T10 = LOAD _T4
_T12 = _T10 - -4
RET _T12`);
  });

  it('Removes blocks that main can not reach', () => {
    const ssaIr = genSSA(
      genAst(`
      int unused(int a) {
        while (a) { a = a - 1; }
        return a;
      }
      int used(int a) {
        return a + 1;
      }
      int main() {
        return used(2);
      }
    `)
    );
    optimize(ssaIr);
    expect([...ssaIr.blocksPerFunction.keys()]).to.deep.equal(['used', 'main']);
    expect(ssaIr.toString()).to.equal(`used_0(int a0):
_T1 = a0 + 1
RET _T1

main_0():
_T1 = CALL used(2)
RET _T1`);
  });

  it('Removes identities, turns power of two multiplications into adds and joins offsets', () => {
    const ssaIr = genSSA(
      genAst(`
      int test(int a, int p) {
        int b = a + 0;
        int c = b * 8;
        int d = (c + 3) - 3;
        return p[d] * 1;
      }
    `)
    );
    optimize(ssaIr);
    expect(ssaIr.toString()).to.equal(`test_0(int a0, int p0):
_T9 = a0 + a0
_T10 = _T9 + _T9
_T1 = _T10 + _T10
_T5 = _T1 + _T1
_T6 = p0 + _T5
_T7 = LOAD _T6
RET _T7`);
  });

  it('Skips empty blocks and removes unused block arguments', () => {
    const ssaIr = genSSA(
      genAst(`
      int main(int a, int b) {
        int r = 1;
        if (a) { int t = r + 1; consolewritei[0] = b; } else { }
        while (b) { b = b - 1; }
        return 0;
      }
    `)
    );
    optimize(ssaIr);
    expect(ssaIr.toString()).to.equal(`main_0(int a0, int b0):
BR.NZ a0 main_1(b0) main_4(b0)

main_1(int b0):
_T1 = &console_writei
STORE _T1, b0
BR.GO main_4(b0)

main_4(int b0):
BR.NZ b0 main_5(b0) main_6()

main_5(int b0):
_T0 = b0 - 1
BR.GO main_4(_T0)

main_6():
RET 0`);
  });

  it('Follows branches with a known outcome and merges the blocks left in a line', () => {
    const ssaIr = genSSA(
      genAst(`
      int main(int a) {
        int r = 0;
        if (2 - 1) { r = a + 5; } else { r = 6; }
        while (0) { r = 9; }
        return r * 2;
      }
    `)
    );
    optimize(ssaIr);
    expect(ssaIr.toString()).to.equal(`main_0(int a0):
_T0 = a0 + 5
_T1 = _T0 + _T0
RET _T1`);
  });

  it('Turns a branch with the same target on both sides into a jump', () => {
    const ssaIr = genSSA(
      genAst(`
      int main(int a, int b) {
        if (a) { } else { }
        return b;
      }
    `)
    );
    optimize(ssaIr);
    expect(ssaIr.toString()).to.equal(`main_0(int a0, int b0):
RET b0`);
  });

  it('Reuses a repeated calculation of the same block', () => {
    const ssaIr = genSSA(
      genAst(`
      int main(int a, int b) {
        consolewritei[0] = a * b;
        consolewritei[0] = a * b;
        return -a + -a;
      }
    `)
    );
    optimize(ssaIr);
    expect(ssaIr.toString()).to.equal(`main_0(int a0, int b0):
_T0 = &console_writei
_T4 = a0 * b0
STORE _T0, _T4
STORE _T0, _T4
_T11 = - a0
_T13 = _T11 + _T11
RET _T13`);
  });

  it('Removes the code after a return', () => {
    const ssaIr = genSSA(
      genAst(`
      int main(int a) {
        int r = 0;
        if (a) { return 7; r = 1; } else { r = 2; }
        return r;
      }
    `)
    );
    optimize(ssaIr);
    expect(ssaIr.toString()).to.equal(`main_0(int a0):
BR.NZ a0 main_1() main_2()

main_1():
RET 7

main_2():
RET 2`);
  });
});

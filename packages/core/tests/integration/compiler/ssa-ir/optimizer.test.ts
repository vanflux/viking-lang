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
_T9 = arr0 + 2
_T10 = LOAD _T9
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
});

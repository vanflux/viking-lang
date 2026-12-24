import { expect } from 'chai';
import { genAst, genSSA } from '../../../fixtures/functions';

describe('SSA arrays and globals tests', () => {
  it('Convert arrays and globals to SSA form', () => {
    const langCode = `
      int g = 3;
      int t[2] = [4, 5];
      int main() {
        int a[3] = [1, 2];
        int i = 1;
        a[i] = g;
        g = a[2] + t[1];
        return heapstart;
      }
    `;
    const ssaIr = genSSA(genAst(langCode));
    const expectedSSA = `main_0():
a0 = FRAMEADDR 0 3
_T0 = 1
_T1 = 0
_T2 = _T1 * 2
_T3 = a0 + _T2
STORE _T3, _T0
_T4 = 2
_T5 = 1
_T6 = _T5 * 2
_T7 = a0 + _T6
STORE _T7, _T4
i0 = 1
_T8 = i0 * 2
_T9 = a0 + _T8
_T10 = &__g_g
_T11 = LOAD _T10
STORE _T9, _T11
_T12 = 2
_T13 = _T12 * 2
_T14 = a0 + _T13
_T15 = LOAD _T14
_T16 = &__g_t
_T17 = 1
_T18 = _T17 * 2
_T19 = _T16 + _T18
_T20 = LOAD _T19
_T21 = _T15 + _T20
_T22 = &__g_g
STORE _T22, _T21
_T24 = &$end
_T23 = _T24
RET _T23`;
    expect(ssaIr.toString()).to.be.eq(expectedSSA);
    expect([...ssaIr.globals.entries()]).to.deep.eq([
      ['g', { type: 'int', isArray: false, dims: [], init: [3] }],
      ['t', { type: 'int*', isArray: true, dims: [2], init: [4, 5] }],
    ]);
  });
});

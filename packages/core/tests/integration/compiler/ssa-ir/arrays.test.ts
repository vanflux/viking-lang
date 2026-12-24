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
STORE a0, _T0
_T1 = 2
_T2 = a0 + 2
STORE _T2, _T1
i0 = 1
_T3 = i0 + i0
_T4 = a0 + _T3
_T5 = &__g_g
_T6 = LOAD _T5
STORE _T4, _T6
_T7 = a0 + 4
_T8 = LOAD _T7
_T9 = &__g_t
_T10 = _T9 + 2
_T11 = LOAD _T10
_T12 = _T8 + _T11
_T13 = &__g_g
STORE _T13, _T12
_T15 = &__heap_start
_T14 = _T15
RET _T14`;
    expect(ssaIr.toString()).to.be.eq(expectedSSA);
    expect([...ssaIr.globals.entries()]).to.deep.eq([
      ['g', { isArray: false, sizeWords: 1, init: [3] }],
      ['t', { isArray: true, sizeWords: 2, init: [4, 5] }],
    ]);
  });
});

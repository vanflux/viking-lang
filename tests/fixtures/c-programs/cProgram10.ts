export function cProgram10() {
  return `
  int main() {
    int a = 1; int b = 2; int c = 3; int d = 4; int e = 5; int f = 6;
    int i = 0;
    while (i < 3) {
      int t = a;
      a = b; b = c; c = d; d = e; e = f; f = t;
      i = i + 1;
    }
    return a + c + c + d + d + d + e + f + f;
  }
  `;
}

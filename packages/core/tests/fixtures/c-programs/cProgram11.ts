export function cProgram11() {
  return `
  #include <stdlib>
  int six(int a, int b, int c, int d, int e, int f) {
    return a - b + c - d + e - f + f + f;
  }
  int main() {
    int a = 1; int b = 2; int c = 3; int d = 4; int e = 5; int f = 6;
    int r = six(f, e, d, c, b, a);
    int r2 = six(a, b, c, d, e, f);
    int x = 0;
    if (r < 100) {
      x = a + b + c + d + e + f;
    } else {
      x = f;
    }
    printf("%d", r + r2 + x + a + f);
  }
  `;
}

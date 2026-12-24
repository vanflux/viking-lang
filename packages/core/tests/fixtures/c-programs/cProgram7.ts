export function cProgram7() {
  return `
  #include <stdlib>
  int main() {
    int a = 1;
    int b = 2;
    int c = 3;
    int d = 4;
    int e = 50;
    printf("%d", test(e, d, c, b, a));
  }

  int test(int a, int b, int c, int d, int e) {
    return a + b + c + d + e;
  }
  `;
}

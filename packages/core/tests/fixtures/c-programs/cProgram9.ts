export function cProgram9() {
  return `
  #include <stdlib>
  int fill(int p, int n, int v) {
    int i = 0;
    while (i < n) {
      p[i] = v + i;
      i = i + 1;
    }
    return 0;
  }
  int main() {
    int b[4] = [7, 8];
    b[3] = 0;
    int x = b[0] + b[1] + b[3];
    int c[3];
    fill(c, 3, 10);
    printf("%d", x + c[0] + c[1] + c[2] + b[-0]);
  }
  `;
}

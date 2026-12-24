export function cProgram13() {
  return `
  #include <stdlib>
  int main() {
    int a = malloc(3);
    int b = malloc(2);
    a[0] = 1; a[1] = 2; a[2] = 3;
    b[0] = 40; b[1] = 50;
    int sum = a[0] + a[1] + a[2] + b[0] + b[1];
    free(a);
    int c = malloc(2);
    int reused = 0;
    if (c < a) {
      reused = 0;
    } else {
      if (a < c) {
        reused = 0;
      } else {
        reused = 1000;
      }
    }
    int d = malloc(1);
    int split = 0;
    if (d < b) {
      split = 10000;
    }
    printf("%d", sum + reused + split + c[-1] + d[-1]);
  }
  `;
}

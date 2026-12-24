export function cProgram3() {
  return `
  #include <stdlib>
  int main() {
    int a = 0;
    while (a < 5) {
      int d = 1;
      a = a + d;
    }
    printf("%d", a);
  }
  `;
}

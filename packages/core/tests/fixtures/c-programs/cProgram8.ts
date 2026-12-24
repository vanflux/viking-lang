export function cProgram8() {
  return `
  #include <stdlib>
  int main() {
    int a[5];
    int i = 0;
    while (i < 5) {
      a[i] = i + i + 1;
      i = i + 1;
    }
    int s = 0;
    i = 0;
    while (i < 5) {
      s = s + a[i];
      i = i + 1;
    }
    printf("%d", s);
  }
  `;
}

export function cProgram14() {
  return `
  #include <stdlib>
  int main() {
    int a = malloc(5);
    int guard = malloc(1);
    free(a);
    int b = malloc(2);
    int c = malloc(2);
    free(0);
    printf("%d", (b - a) + (c - a) + b[-1] + c[-1] + 100);
  }
  `;
}

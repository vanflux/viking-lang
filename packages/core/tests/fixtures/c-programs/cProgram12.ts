export function cProgram12() {
  return `
  #include <stdlib>
  int counter = 5;
  int table[4] = [10, -20, 30];
  
  int bump(int n) {
    counter = counter + n;
    return counter;
  }
  
  int main() {
    bump(3);
    bump(2);
    table[3] = counter;
    int counter2 = 0;
    int i = 0;
    while (i < 4) {
      counter2 = counter2 + table[i];
      i = i + 1;
    }
    printf("%d", counter2 + total);
  }
  int total = 1000;
  `;
}

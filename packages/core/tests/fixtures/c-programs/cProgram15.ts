export function cProgram15() {
  return `
  #include <stdlib>
  int push(int head, int v) {
    int node = malloc(2);
    node[0] = v;
    node[1] = head;
    return node;
  }
  int main() {
    int head = 0;
    int i = 1;
    while (i < 11) {
      head = push(head, i);
      i = i + 1;
    }
    int sum = 0;
    int cur = head;
    while (cur) {
      sum = sum + cur[0];
      int next = cur[1];
      free(cur);
      cur = next;
    }
    int big = malloc(20000);
    int fail = 0;
    if (big) { fail = 1; }
    printf("%d", sum + fail);
  }
  `;
}

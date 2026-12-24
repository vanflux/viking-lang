export const PRELUDE = `
int heapfree = 0;
int heaptop = 0;

int malloc(int n) {
  if (n < 1) {
    n = 1;
  }
  int result = 0;
  int prev = 0;
  int cur = heapfree;
  while (cur) {
    int size = cur[-1];
    if (size < n) {
      prev = cur;
      cur = cur[0];
    } else {
      int next = cur[0];
      if (n + 1 < size) {
        int rest = cur + n + n + 2;
        rest[-1] = size - n - 1;
        rest[0] = next;
        next = rest;
        cur[-1] = n;
      }
      if (prev) {
        prev[0] = next;
      } else {
        heapfree = next;
      }
      result = cur;
      cur = 0;
    }
  }
  if (result) {
    return result;
  }
  if (heaptop < 1) {
    heaptop = heapstart;
  }
  int block = heaptop + 2;
  int end = block + n + n;
  if (end < block) {
    return 0;
  }
  if (32766 < end) {
    return 0;
  }
  block[-1] = n;
  heaptop = end;
  return block;
}

int free(int p) {
  if (p) {
    p[0] = heapfree;
    heapfree = p;
  }
  return 0;
}
`;

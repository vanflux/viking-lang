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

int print(int s) {
  int i = 0;
  while (s[i]) {
    consolewritec[0] = s[i];
    i = i + 1;
  }
  return 0;
}

int println(int s) {
  print(s);
  consolewritec[0] = 10;
  return 0;
}

int printf(int format, int a, int b, int c, int d) {
  int args[4] = [a, b, c, d];
  int n = 0;
  int i = 0;
  while (format[i]) {
    int ch = format[i];
    if (ch - 37) {
      consolewritec[0] = ch;
    } else {
      if (format[i + 1]) {
        i = i + 1;
      }
      ch = format[i];
      if (ch - 100) {
        if (ch - 99) {
          consolewritec[0] = ch;
        } else {
          consolewritec[0] = args[n];
          n = n + 1;
        }
      } else {
        consolewritei[0] = args[n];
        n = n + 1;
      }
    }
    i = i + 1;
  }
  return 0;
}

int strlen(int s) {
  int n = 0;
  while (s[n]) {
    n = n + 1;
  }
  return n;
}

int strcmp(int a, int b) {
  int i = 0;
  while (a[i]) {
    if (a[i] - b[i]) {
      return a[i] - b[i];
    }
    i = i + 1;
  }
  return -b[i];
}

int strcpy(int dest, int src) {
  int i = 0;
  while (src[i]) {
    dest[i] = src[i];
    i = i + 1;
  }
  dest[i] = 0;
  return dest;
}

int strcat(int dest, int src) {
  int n = strlen(dest);
  strcpy(dest + n + n, src);
  return dest;
}

int strchr(int s, int c) {
  int i = 0;
  while (s[i]) {
    if (s[i] - c) {
      i = i + 1;
    } else {
      return s + i + i;
    }
  }
  return 0;
}

int strdup(int s) {
  int copy = malloc(strlen(s) + 1);
  if (copy) {
    strcpy(copy, s);
  }
  return copy;
}
`;

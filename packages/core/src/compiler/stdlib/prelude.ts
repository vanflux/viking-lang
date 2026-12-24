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

int print(char* s) {
  while (*s) {
    consolewritec[0] = *s;
    s++;
  }
  return 0;
}

int println(char* s) {
  print(s);
  consolewritec[0] = '\\n';
  return 0;
}

int printf(char* format, int a, int b, int c, int d) {
  int args[4] = [a, b, c, d];
  int n = 0;
  while (*format) {
    if (*format != '%') {
      consolewritec[0] = *format;
    } else {
      if (format[1]) {
        format++;
      }
      if (*format == 'd') {
        consolewritei[0] = args[n++];
      } else if (*format == 'c') {
        consolewritec[0] = args[n++];
      } else if (*format == 's') {
        print(args[n++]);
      } else {
        consolewritec[0] = *format;
      }
    }
    format++;
  }
  return 0;
}

int strlen(char* s) {
  int n = 0;
  while (s[n]) {
    n++;
  }
  return n;
}

int strcmp(char* a, char* b) {
  while (*a && *a == *b) {
    a++;
    b++;
  }
  return *a - *b;
}

char* strcpy(char* dest, char* src) {
  int i = 0;
  while (src[i]) {
    dest[i] = src[i];
    i++;
  }
  dest[i] = 0;
  return dest;
}

char* strcat(char* dest, char* src) {
  strcpy(dest + strlen(dest), src);
  return dest;
}

char* strchr(char* s, int c) {
  while (*s) {
    if (*s == c) {
      return s;
    }
    s++;
  }
  return 0;
}

char* strdup(char* s) {
  char* copy = malloc((strlen(s) + 2) / 2);
  if (copy) {
    strcpy(copy, s);
  }
  return copy;
}

int setresolution(int width, int height) {
  canvassetx[0] = width;
  canvassety[0] = height;
  canvasresize[0] = 0;
  return 0;
}

int setcolor(int gray) {
  canvassetcolor[0] = gray;
  return 0;
}

int setpixel(int x, int y) {
  canvassetx[0] = x;
  canvassety[0] = y;
  canvasdrawpixel[0] = 0;
  return 0;
}

int clearcanvas() {
  canvasclear[0] = 0;
  return 0;
}
`;

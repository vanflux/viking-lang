export function forEachLinePixel(x0: number, y0: number, x1: number, y1: number, onPixel: (x: number, y: number) => void) {
  const dx = Math.abs(x1 - x0);
  const dy = Math.abs(y1 - y0);
  const stepX = x0 < x1 ? 1 : -1;
  const stepY = y0 < y1 ? 1 : -1;
  let error = (dx > dy ? dx : -dy) / 2;
  let x = x0;
  let y = y0;
  while (true) {
    onPixel(x, y);
    if (x === x1 && y === y1) return;
    const previousError = error;
    if (previousError > -dx) {
      error -= dy;
      x += stepX;
    }
    if (previousError < dy) {
      error += dx;
      y += stepY;
    }
  }
}

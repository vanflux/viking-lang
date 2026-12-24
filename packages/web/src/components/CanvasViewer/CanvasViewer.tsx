import type { CanvasDevice } from '@vanflux/viking-core';
import { useEffect, useRef } from 'react';
import { forEachLinePixel } from '../../machine/line';
import panel from '../panel.module.css';
import styles from './CanvasViewer.module.css';

const SIZE = 16;
const FILL_COLOR = '#111111';
const CLEAR_COLOR = '#dddddd';

export function CanvasViewer({ canvasDevice }: { canvasDevice: CanvasDevice }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const context = canvasRef.current?.getContext('2d');
    if (!context) return;

    const pixel = (color: string) => (x: number, y: number) => {
      context.fillStyle = color;
      context.fillRect(x, y, 1, 1);
    };
    const line = (color: string) => (x0: number, y0: number, x1: number, y1: number) => forEachLinePixel(x0, y0, x1, y1, pixel(color));
    const clear = () => {
      context.fillStyle = CLEAR_COLOR;
      context.fillRect(0, 0, SIZE, SIZE);
    };

    const handlers = {
      'draw pixel': pixel(FILL_COLOR),
      'clear pixel': pixel(CLEAR_COLOR),
      'draw line': line(FILL_COLOR),
      'clear line': line(CLEAR_COLOR),
      'clear': clear,
      'reset': clear,
    };

    Object.entries(handlers).forEach(([event, handler]) => canvasDevice.on(event, handler));
    clear();
    return () => Object.entries(handlers).forEach(([event, handler]) => void canvasDevice.off(event, handler));
  }, [canvasDevice]);

  return (
    <div className={panel.panel}>
      <div className={panel.title}>Canvas</div>
      <div className={styles.canvasContainer}>
        <canvas ref={canvasRef} width={SIZE} height={SIZE} className={styles.canvas} />
      </div>
    </div>
  );
}

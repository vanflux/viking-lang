import type { CanvasDevice } from '@vanflux/viking-core';
import { useEffect, useRef } from 'react';
import panel from '../panel.module.css';
import styles from './CanvasViewer.module.css';

const DEFAULT_SIZE = 16;
const MAX_SIZE = 256;
const CLEAR_COLOR = '#dddddd';

export function CanvasViewer({ canvasDevice }: { canvasDevice: CanvasDevice }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;

    const fill = (color: string, x: number, y: number) => {
      context.fillStyle = color;
      context.fillRect(x, y, 1, 1);
    };
    const clear = () => {
      context.fillStyle = CLEAR_COLOR;
      context.fillRect(0, 0, canvas.width, canvas.height);
    };
    const resize = (width: number, height: number) => {
      canvas.width = Math.min(Math.max(width, 1), MAX_SIZE);
      canvas.height = Math.min(Math.max(height, 1), MAX_SIZE);
      clear();
    };

    const handlers = {
      'draw pixel': (x: number, y: number, color: number) => fill(`rgb(${color}, ${color}, ${color})`, x, y),
      'clear pixel': (x: number, y: number) => fill(CLEAR_COLOR, x, y),
      'clear': clear,
      'resize': resize,
      'reset': () => resize(DEFAULT_SIZE, DEFAULT_SIZE),
    };

    Object.entries(handlers).forEach(([event, handler]) => canvasDevice.on(event, handler));
    resize(DEFAULT_SIZE, DEFAULT_SIZE);
    return () => Object.entries(handlers).forEach(([event, handler]) => void canvasDevice.off(event, handler));
  }, [canvasDevice]);

  return (
    <div className={panel.panel}>
      <div className={panel.title}>Canvas</div>
      <div className={styles.canvasContainer}>
        <canvas ref={canvasRef} width={DEFAULT_SIZE} height={DEFAULT_SIZE} className={styles.canvas} />
      </div>
    </div>
  );
}

import type { ReactNode } from 'react';
import styles from './Window.module.css';

interface WindowProps {
  name: string;
  description: string;
  width: number;
  height: number;
  children: ReactNode;
}

export function Window({ name, description, width, height, children }: WindowProps) {
  return (
    <div className={styles.container} style={{ width, height }}>
      <div className={styles.header}>
        <div className={styles.title}>{name}</div>-<div className={styles.description}>{description}</div>
      </div>
      <div className={styles.content}>{children}</div>
    </div>
  );
}

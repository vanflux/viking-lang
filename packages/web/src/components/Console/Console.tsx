import type { ConsoleDevice } from '@vanflux/viking-core';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import type { OutputSegment } from '../../machine/output';
import panel from '../panel.module.css';
import styles from './Console.module.css';

interface ConsoleProps {
  consoleDevice: ConsoleDevice;
  segments: OutputSegment[];
  onClear(): void;
}

export function Console({ consoleDevice, segments, onClear }: ConsoleProps) {
  const [inputBuffer, setInputBuffer] = useState<number[]>([]);
  const [waiting, setWaiting] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const outputRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onInputBuffer = (buffer: number[]) => setInputBuffer([...buffer]);
    const onWaiting = (isWaiting: boolean) => {
      setWaiting(isWaiting);
      if (isWaiting) inputRef.current?.focus();
    };
    consoleDevice.on('input buffer', onInputBuffer);
    consoleDevice.on('waiting', onWaiting);
    return () => {
      consoleDevice.off('input buffer', onInputBuffer);
      consoleDevice.off('waiting', onWaiting);
    };
  }, [consoleDevice]);

  useEffect(() => {
    const element = outputRef.current;
    if (element) element.scrollTop = element.scrollHeight;
  }, [segments]);

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    const input = e.currentTarget;
    if (e.key !== 'Enter' || input.value.length === 0) return;
    consoleDevice.addBytes([...new TextEncoder().encode(input.value), 0]);
    input.value = '';
  };

  return (
    <div className={panel.panel}>
      <div className={styles.main}>
        <div className={styles.output} ref={outputRef}>
          {segments.map(({ id, kind, text }) => (
            <span key={id} className={styles[kind]}>
              {text}
            </span>
          ))}
        </div>
        <div className={styles.inputBuffer}>
          <div className={panel.title}>Input Buffer</div>
          <div className={styles.bytes}>{inputBuffer.map(byte => byte.toString(16).padStart(2, '0')).join(' ')}</div>
        </div>
      </div>
      <div className={styles.bottom}>
        <input
          ref={inputRef}
          className={waiting ? `${styles.input} ${styles.waiting}` : styles.input}
          placeholder="input..."
          aria-label="Console input"
          onKeyDown={onKeyDown}
        />
        <button className={panel.button} onClick={onClear}>
          Clear Output
        </button>
      </div>
    </div>
  );
}

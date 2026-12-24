import type { Memory } from '@vanflux/viking-core';
import { useEffect, useReducer, useRef, useState } from 'react';
import { throttle } from '../../hooks/throttle';
import styles from './MemoryViewer.module.css';

const COLUMNS = 8;
const WORD_BYTES = 2;
const ROW_BYTES = COLUMNS * WORD_BYTES;
const ROW_HEIGHT = 19;
const REFRESH_MS = 50;

const hex = (value: number, length: number) => value.toString(16).padStart(length, '0');

const columns = Array.from({ length: COLUMNS }, (_, i) => i);

export function MemoryViewer({ memory }: { memory: Memory }) {
  const [, refresh] = useReducer((count: number) => count + 1, 0);
  const [firstRow, setFirstRow] = useState(0);
  const [visibleRows, setVisibleRows] = useState(0);
  const [writes, setWrites] = useState<ReadonlyMap<number, number>>(new Map());
  const containerRef = useRef<HTMLDivElement>(null);
  const rangeRef = useRef({ start: 0, end: 0 });

  const totalRows = Math.floor(memory.getMemoryRegions().io / ROW_BYTES);
  const start = firstRow * ROW_BYTES;
  const rowCount = Math.min(visibleRows, totalRows - firstRow);
  const bytes = memory.getBytesFromRange(start, start + rowCount * ROW_BYTES);

  useEffect(() => {
    rangeRef.current = { start, end: start + rowCount * ROW_BYTES };
  }, [start, rowCount]);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;
    const observer = new ResizeObserver(() => setVisibleRows(Math.max(Math.ceil(element.clientHeight / ROW_HEIGHT) - 1, 0)));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let sequence = 0;
    let pending = new Map<number, number>();
    const flush = throttle(() => {
      const batch = pending;
      pending = new Map();
      setWrites(current => new Map([...current, ...batch]));
    }, REFRESH_MS);

    const markWritten = (address: number, length: number) => {
      const { start, end } = rangeRef.current;
      if (address + length <= start || address >= end) return;
      sequence++;
      for (let i = 0; i < length; i++) pending.set(address + i, sequence);
      flush.call();
    };
    const onByte = (address: number) => markWritten(address, 1);
    const onWord = (address: number) => markWritten(address, WORD_BYTES);
    const onReset = () => {
      pending.clear();
      setWrites(new Map());
      refresh();
    };

    memory.on('reset', onReset);
    memory.on('storage write byte', onByte);
    memory.on('storage write word', onWord);
    return () => {
      flush.cancel();
      memory.off('reset', onReset);
      memory.off('storage write byte', onByte);
      memory.off('storage write word', onWord);
    };
  }, [memory]);

  const onScroll = () => {
    const row = Math.min(Math.floor(containerRef.current!.scrollTop / ROW_HEIGHT), totalRows - 1);
    if (row === firstRow) return;
    setFirstRow(row);
    setWrites(new Map());
  };

  return (
    <div ref={containerRef} className={styles.container} onScroll={onScroll}>
      <div className={styles.scrollArea} style={{ height: (totalRows + 1) * ROW_HEIGHT }}>
        <div className={styles.rows}>
          <div className={styles.row} style={{ height: ROW_HEIGHT }}>
            <span>X</span>
            {columns.map(column => (
              <span key={column} className={styles.columnNumber}>
                {hex(column * WORD_BYTES, 4)}
              </span>
            ))}
          </div>
          {Array.from({ length: rowCount }, (_, row) => (
            <div key={firstRow + row} className={styles.row} style={{ height: ROW_HEIGHT }}>
              <span className={styles.rowNumber}>{hex(start + row * ROW_BYTES, 4)}</span>
              {columns.map(column => (
                <span key={column}>
                  {[0, 1].map(byte => {
                    const offset = row * ROW_BYTES + column * WORD_BYTES + byte;
                    const write = writes.get(start + offset);
                    return (
                      <span key={`${byte}:${write ?? 0}`} className={write ? styles.written : undefined}>
                        {hex(bytes[offset], 2)}
                      </span>
                    );
                  })}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

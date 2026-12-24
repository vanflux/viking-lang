import { useEffect, useMemo, useRef, useState } from 'react';
import { appendOutput, type OutputKind, type OutputSegment } from '../machine/output';
import { throttle } from './throttle';

export interface ConsoleOutput {
  write(text: string, kind?: OutputKind): void;
  writeLine(text: string, kind?: OutputKind): void;
  clear(): void;
}

export function useConsoleOutput() {
  const bufferRef = useRef<OutputSegment[]>([]);
  const [segments, setSegments] = useState<OutputSegment[]>([]);
  const flush = useMemo(() => throttle(() => setSegments(bufferRef.current), 16), []);

  useEffect(() => flush.cancel, [flush]);

  const output = useMemo<ConsoleOutput>(() => {
    const write = (text: string, kind: OutputKind = 'program') => {
      bufferRef.current = appendOutput(bufferRef.current, text, kind);
      flush.call();
    };
    return {
      write,
      writeLine: (text, kind) => {
        const last = bufferRef.current.at(-1);
        write(`${last && !last.text.endsWith('\n') ? '\n' : ''}${text}\n`, kind);
      },
      clear: () => {
        bufferRef.current = [];
        flush.call();
      },
    };
  }, [flush]);

  return { segments, output };
}

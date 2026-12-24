export type OutputKind = 'program' | 'info' | 'error';

export interface OutputSegment {
  id: number;
  kind: OutputKind;
  text: string;
}

const MAX_SEGMENTS = 500;
const MAX_SEGMENT_LENGTH = 50_000;

export function appendOutput(segments: OutputSegment[], text: string, kind: OutputKind): OutputSegment[] {
  if (text.length === 0) return segments;
  const last = segments.at(-1);
  if (last?.kind === kind) {
    return [...segments.slice(0, -1), { ...last, text: (last.text + text).slice(-MAX_SEGMENT_LENGTH) }];
  }
  return [...segments, { id: (last?.id ?? 0) + 1, kind, text }].slice(-MAX_SEGMENTS);
}

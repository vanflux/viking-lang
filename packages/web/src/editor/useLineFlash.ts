import type { Monaco } from './monaco';
import type { editor } from 'monaco-editor';
import { useEffect } from 'react';

export interface MountedEditor {
  editor: editor.IStandaloneCodeEditor;
  monaco: Monaco;
}

export interface LineFlash {
  line: number;
}

const FLASH_MS = 700;

export function useLineFlash(mounted: MountedEditor | null, flash: LineFlash | null, className: string) {
  useEffect(() => {
    if (!mounted || !flash) return;
    const { editor, monaco } = mounted;
    const lineCount = editor.getModel()?.getLineCount() ?? 0;
    if (flash.line < 1 || flash.line > lineCount) return;
    editor.revealLineInCenterIfOutsideViewport(flash.line);
    const decorations = editor.createDecorationsCollection([
      { range: new monaco.Range(flash.line, 1, flash.line, 1), options: { isWholeLine: true, className } },
    ]);
    const timer = setTimeout(() => decorations.clear(), FLASH_MS);
    return () => {
      clearTimeout(timer);
      decorations.clear();
    };
  }, [mounted, flash, className]);
}

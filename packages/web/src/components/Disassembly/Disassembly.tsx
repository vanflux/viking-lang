import Editor from '@monaco-editor/react';
import type { Simulation } from '@vanflux/viking-core';
import type { editor } from 'monaco-editor';
import { useEffect, useRef, useState } from 'react';
import { ASM_LANGUAGE, setupMonaco, THEME } from '../../editor/setupMonaco';
import { useLineFlash, type LineFlash, type MountedEditor } from '../../editor/useLineFlash';
import { useEmitterValue } from '../../hooks/useEmitterValue';
import panel from '../panel.module.css';
import styles from './Disassembly.module.css';

interface DisassemblyProps {
  code: string;
  simulation: Simulation;
  breakpoints: ReadonlySet<number>;
  flash: LineFlash | null;
  onToggleBreakpoint(pc: number): void;
}

const options: editor.IStandaloneEditorConstructionOptions = {
  readOnly: true,
  automaticLayout: true,
  glyphMargin: true,
  folding: false,
  lineDecorationsWidth: 10,
  lineNumbersMinChars: 4,
  minimap: { enabled: false },
  scrollBeyondLastLine: false,
  lineNumbers: line => ((line - 1) * 2).toString(16).padStart(4, '0'),
};

const lineOf = (pc: number) => pc / 2 + 1;

export function Disassembly({ code, simulation, breakpoints, flash, onToggleBreakpoint }: DisassemblyProps) {
  const [mounted, setMounted] = useState<MountedEditor | null>(null);
  const pc = useEmitterValue(simulation, 'pc update', () => simulation.getPC(), 20);
  const toggleRef = useRef(onToggleBreakpoint);

  useEffect(() => {
    toggleRef.current = onToggleBreakpoint;
  });

  useEffect(() => {
    if (!mounted) return;
    const { editor, monaco } = mounted;
    const subscription = editor.onMouseDown(({ target }) => {
      if (target.type !== monaco.editor.MouseTargetType.GUTTER_GLYPH_MARGIN || !target.position) return;
      toggleRef.current((target.position.lineNumber - 1) * 2);
    });
    return () => subscription.dispose();
  }, [mounted]);

  useEffect(() => {
    if (!mounted || !code) return;
    const { editor, monaco } = mounted;
    const decorations = editor.createDecorationsCollection(
      [...breakpoints].map(address => ({
        range: new monaco.Range(lineOf(address), 1, lineOf(address), 1),
        options: { glyphMarginClassName: styles.breakpoint },
      }))
    );
    return () => decorations.clear();
  }, [mounted, code, breakpoints]);

  useEffect(() => {
    if (!mounted || !code) return;
    const { editor, monaco } = mounted;
    const line = lineOf(pc);
    if (line > (editor.getModel()?.getLineCount() ?? 0)) return;
    const decorations = editor.createDecorationsCollection([
      { range: new monaco.Range(line, 1, line, 1), options: { isWholeLine: true, className: styles.currentLine } },
    ]);
    editor.revealLine(line);
    return () => decorations.clear();
  }, [mounted, code, pc]);

  useLineFlash(mounted, flash, styles.lineFlash);

  return (
    <div className={panel.panel}>
      <div className={panel.title}>Disassembly</div>
      <div className={panel.editor}>
        <Editor
          path="disassembly.asm"
          language={ASM_LANGUAGE}
          theme={THEME}
          value={code}
          options={options}
          beforeMount={monaco => setupMonaco(monaco, simulation.getPortsSymbolsList())}
          onMount={(editor, monaco) => setMounted({ editor, monaco })}
        />
      </div>
    </div>
  );
}

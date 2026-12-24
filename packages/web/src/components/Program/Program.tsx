import Editor from '@monaco-editor/react';
import { useEffect, useRef, useState } from 'react';
import { ASM_LANGUAGE, setupMonaco, THEME, VIKING_LANGUAGE } from '../../editor/setupMonaco';
import { useLineFlash, type LineFlash, type MountedEditor } from '../../editor/useLineFlash';
import type { Language } from '../../machine/build';
import { examples } from '../../machine/examples';
import panel from '../panel.module.css';
import styles from './Program.module.css';

export type ProgramView = Language | 'compiled';

interface ProgramProps {
  view: ProgramView;
  language: Language;
  sources: Record<Language, string>;
  compiledAssembly: string;
  portSymbols: string[];
  flash: LineFlash | null;
  onViewChange(view: ProgramView): void;
  onSourceChange(code: string): void;
  onSave(): boolean;
  onLoad(): string | null;
}

const documents = {
  asm: { path: 'program.asm', language: ASM_LANGUAGE },
  viking: { path: 'program.vk', language: VIKING_LANGUAGE },
  compiled: { path: 'compiled.asm', language: ASM_LANGUAGE },
};

const viewLabels: Record<ProgramView, string> = { asm: 'Assembly', viking: 'Viking Lang', compiled: 'Compiled' };

const NOTICE_MS = 3000;

export function Program(props: ProgramProps) {
  const { view, language, sources, compiledAssembly, portSymbols, flash, onViewChange, onSourceChange, onSave, onLoad } = props;
  const [mounted, setMounted] = useState<MountedEditor | null>(null);
  const [notice, setNotice] = useState<{ text: string } | null>(null);
  const saveRef = useRef(() => {});

  const views: ProgramView[] = language === 'viking' && compiledAssembly ? ['asm', 'viking', 'compiled'] : ['asm', 'viking'];
  const readOnly = view === 'compiled';

  const save = () => setNotice({ text: onSave() ? 'Saved' : 'Could not save' });

  const load = () => {
    const code = onLoad();
    if (code === null) setNotice({ text: 'Nothing saved' });
    else replaceSource(code);
  };

  const replaceSource = (code: string) => {
    onViewChange(language);
    onSourceChange(code);
  };

  useEffect(() => {
    saveRef.current = save;
  });

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), NOTICE_MS);
    return () => clearTimeout(timer);
  }, [notice]);

  useLineFlash(mounted, flash, styles.lineFlash);

  return (
    <div className={panel.panel}>
      <div className={panel.title}>
        <div role="tablist">
          {views.map(name => (
            <button key={name} role="tab" aria-selected={name === view} className={styles.tab} onClick={() => onViewChange(name)}>
              {viewLabels[name]}
            </button>
          ))}
        </div>
        <div className={styles.notice} role="status">
          {notice?.text}
        </div>
      </div>
      <div className={styles.toolbar}>
        <button className={panel.button} onClick={save}>
          Save
        </button>
        <button className={panel.button} onClick={load}>
          Load
        </button>
        <select
          className={panel.button}
          aria-label="Load example"
          value=""
          onChange={e => replaceSource(examples[language][Number(e.target.value)].code)}
        >
          <option value="" disabled>
            Load Example
          </option>
          {examples[language].map(({ name }, i) => (
            <option key={name} value={i}>
              {name}
            </option>
          ))}
        </select>
      </div>
      <div className={panel.editor}>
        <Editor
          key={view}
          path={documents[view].path}
          language={documents[view].language}
          theme={THEME}
          value={view === 'compiled' ? compiledAssembly : sources[view]}
          options={{
            readOnly,
            automaticLayout: true,
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            fixedOverflowWidgets: true,
          }}
          beforeMount={monaco => setupMonaco(monaco, portSymbols)}
          onMount={(editor, monaco) => {
            editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, () => saveRef.current());
            setMounted({ editor, monaco });
          }}
          onChange={code => {
            if (!readOnly) onSourceChange(code ?? '');
          }}
        />
      </div>
    </div>
  );
}

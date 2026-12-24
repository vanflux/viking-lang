import { useEffect, useRef, useState } from 'react';
import type { LineFlash } from '../../editor/useLineFlash';
import { useConsoleOutput } from '../../hooks/useConsoleOutput';
import { build, type BuildResult, type Language } from '../../machine/build';
import type { Machine } from '../../machine/machine';
import { initialSources, loadSource, saveSource } from '../../machine/storage';
import { CanvasViewer } from '../CanvasViewer/CanvasViewer';
import { Console } from '../Console/Console';
import { Control } from '../Control/Control';
import { Disassembly } from '../Disassembly/Disassembly';
import { Program, type ProgramView } from '../Program/Program';
import { Registers } from '../Registers/Registers';
import { SymbolTable } from '../SymbolTable/SymbolTable';
import styles from './Simulator.module.css';

const errorMessage = (error: unknown) => (error instanceof Error ? error.message : String(error));

export function Simulator({ machine }: { machine: Machine }) {
  const { simulation, registerBank, consoleDevice, canvasDevice, architecture } = machine;

  const { segments, output } = useConsoleOutput();
  const [sources, setSources] = useState(initialSources);
  const [language, setLanguage] = useState<Language>('asm');
  const [view, setView] = useState<ProgramView>('asm');
  const [result, setResult] = useState<BuildResult | null>(null);
  const [compiledAssembly, setCompiledAssembly] = useState('');
  const [breakpoints, setBreakpoints] = useState<ReadonlySet<number>>(new Set());
  const [autoAssemble, setAutoAssemble] = useState(true);
  const [stepInterval, setStepInterval] = useState(50);
  const [programFlash, setProgramFlash] = useState<LineFlash | null>(null);
  const [disassemblyFlash, setDisassemblyFlash] = useState<LineFlash | null>(null);
  const lastBuildRef = useRef<{ language: Language; source: string } | null>(null);

  useEffect(() => {
    const onError = (error: unknown) => output.writeLine(`[Error | Simulation] ${errorMessage(error)}`, 'error');
    const onEnded = () => output.writeLine('[Info | Simulation] run ended.', 'info');
    const onBreakpoint = (pc: number) => output.writeLine(`[Info | Simulation] breakpoint at PC=${pc.toString(16)}`, 'info');
    const onReset = () => {
      consoleDevice.reset();
      canvasDevice.reset();
    };
    const onWrite = (value: string | number) => output.write(String(value));

    simulation.on('run error', onError);
    simulation.on('run ended', onEnded);
    simulation.on('breakpoint', onBreakpoint);
    simulation.on('reset', onReset);
    consoleDevice.on('write char', onWrite);
    consoleDevice.on('write int', onWrite);
    return () => {
      simulation.off('run error', onError);
      simulation.off('run ended', onEnded);
      simulation.off('breakpoint', onBreakpoint);
      simulation.off('reset', onReset);
      consoleDevice.off('write char', onWrite);
      consoleDevice.off('write int', onWrite);
    };
  }, [simulation, consoleDevice, canvasDevice, output]);

  useEffect(() => {
    simulation.setBreakpointHandler((_, pc) => breakpoints.has(pc));
  }, [simulation, breakpoints]);

  useEffect(() => {
    simulation.setStepInterval(stepInterval);
  }, [simulation, stepInterval]);

  const attempt = (action: () => void) => {
    try {
      action();
    } catch (error) {
      output.writeLine(`[Error | Simulation] ${errorMessage(error)}`, 'error');
    }
  };

  const assemble = () => {
    const source = sources[language];
    const stage = language === 'viking' ? 'Compiler' : 'Assembler';
    try {
      const next = build(machine, language, source);
      simulation.setRawObjCode(next.objectCode);
      const codeSize = next.objectCode.length / 2;
      setResult(next);
      if (language === 'viking') setCompiledAssembly(next.assembly);
      setBreakpoints(current => new Set([...current].filter(pc => pc < codeSize)));
      lastBuildRef.current = { language, source };
      output.writeLine(`[Info | ${stage}] Successfully ${language === 'viking' ? 'compiled' : 'assembled'}`, 'info');
      return true;
    } catch (error) {
      console.error(error);
      output.writeLine(`[Error | ${stage}] ${errorMessage(error)}`, 'error');
      return false;
    }
  };

  const run = () => {
    if (simulation.isRunning()) return;
    const last = lastBuildRef.current;
    const changed = last?.language !== language || last.source !== sources[language];
    if (autoAssemble && changed) {
      if (!assemble()) return;
    } else if (simulation.hasEnded()) {
      simulation.reset();
    }
    attempt(() => simulation.run());
  };

  const pause = () => {
    if (simulation.isRunning() && !simulation.isStopping()) simulation.stop();
  };

  const step = () => {
    if (!simulation.isRunning()) attempt(() => simulation.step());
  };

  const selectView = (next: ProgramView) => {
    setView(next);
    setProgramFlash(null);
    if (next !== 'compiled') setLanguage(next);
  };

  const showSymbolSource = (name: string) => {
    const line = result?.symbolLines[name];
    if (line === undefined) return;
    selectView(lastBuildRef.current?.language === 'viking' ? 'compiled' : 'asm');
    setProgramFlash({ line });
  };

  const toggleBreakpoint = (pc: number) =>
    setBreakpoints(current => {
      const next = new Set(current);
      if (!next.delete(pc)) next.add(pc);
      return next;
    });

  return (
    <div className={styles.container}>
      <div className={styles.top}>
        <div className={styles.programContainer}>
          <Program
            view={view}
            language={language}
            sources={sources}
            compiledAssembly={compiledAssembly}
            portSymbols={simulation.getPortsSymbolsList()}
            flash={programFlash}
            onViewChange={selectView}
            onSourceChange={code => setSources(current => ({ ...current, [language]: code }))}
            onSave={() => saveSource(language, sources[language])}
            onLoad={() => loadSource(language)}
          />
        </div>
        <div className={styles.assembledContainer}>
          <Disassembly
            code={result?.disassembly ?? ''}
            simulation={simulation}
            breakpoints={breakpoints}
            flash={disassemblyFlash}
            onToggleBreakpoint={toggleBreakpoint}
          />
        </div>
        <div className={styles.symbolTableContainer}>
          <SymbolTable
            symbolTable={result?.symbolTable ?? {}}
            byteWidth={architecture.getByteWidth()}
            onNameClick={showSymbolSource}
            onValueClick={address => setDisassemblyFlash({ line: Math.floor(address / 2) + 1 })}
          />
        </div>
        <div className={styles.registersControlArea}>
          <Registers architecture={architecture} registerBank={registerBank} simulation={simulation} />
          <Control
            simulation={simulation}
            buildLabel={language === 'viking' ? 'Compile' : 'Assemble'}
            autoAssemble={autoAssemble}
            stepInterval={stepInterval}
            onAutoAssembleChange={setAutoAssemble}
            onStepIntervalChange={setStepInterval}
            onAssemble={assemble}
            onRun={run}
            onPause={pause}
            onStep={step}
            onReset={() => attempt(() => simulation.reset())}
          />
        </div>
      </div>
      <div className={styles.bottom}>
        <div className={styles.consoleContainer}>
          <Console consoleDevice={consoleDevice} segments={segments} onClear={output.clear} />
        </div>
        <div className={styles.canvasContainer}>
          <CanvasViewer canvasDevice={canvasDevice} />
        </div>
      </div>
    </div>
  );
}

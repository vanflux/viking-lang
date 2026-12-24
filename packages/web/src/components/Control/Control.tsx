import type { Simulation } from '@vanflux/viking-core';
import assembleIcon from '../../assets/assemble.svg';
import pauseIcon from '../../assets/pause.svg';
import resetIcon from '../../assets/reset.svg';
import runIcon from '../../assets/run.svg';
import stepIcon from '../../assets/step.svg';
import { useEmitterValue } from '../../hooks/useEmitterValue';
import panel from '../panel.module.css';
import styles from './Control.module.css';

interface ControlProps {
  simulation: Simulation;
  buildLabel: string;
  autoAssemble: boolean;
  stepInterval: number;
  onAutoAssembleChange(enabled: boolean): void;
  onStepIntervalChange(ms: number): void;
  onAssemble(): void;
  onRun(): void;
  onPause(): void;
  onStep(): void;
  onReset(): void;
}

const MAX_STEP_INTERVAL = 1000;

export function Control(props: ControlProps) {
  const { simulation, buildLabel, autoAssemble, stepInterval, onAutoAssembleChange, onStepIntervalChange } = props;
  const cycles = useEmitterValue(simulation, 'cycles update', () => simulation.getCycles(), 50);

  const actions = [
    { label: buildLabel, icon: assembleIcon, onClick: props.onAssemble },
    { label: 'Run', icon: runIcon, onClick: props.onRun },
    { label: 'Pause', icon: pauseIcon, onClick: props.onPause },
    { label: 'Step', icon: stepIcon, onClick: props.onStep },
    { label: 'Reset', icon: resetIcon, onClick: props.onReset },
  ];

  return (
    <div className={styles.container}>
      <div className={panel.title}>Control</div>
      <div className={styles.content}>
        <div>Cycle: {cycles}</div>
        <label>
          <input type="checkbox" checked={autoAssemble} onChange={e => onAutoAssembleChange(e.target.checked)} /> Auto-assemble
        </label>
        {actions.map(({ label, icon, onClick }) => (
          <button key={label} className={styles.action} onClick={onClick}>
            <span className={styles.icon} style={{ maskImage: `url("${icon}")` }} />
            <span>{label}</span>
          </button>
        ))}
        <label className={styles.delay}>
          Delay (ms):
          <input
            type="number"
            min={0}
            max={MAX_STEP_INTERVAL}
            value={stepInterval}
            onChange={e => onStepIntervalChange(Math.min(Math.max(e.target.valueAsNumber || 0, 0), MAX_STEP_INTERVAL))}
          />
        </label>
      </div>
    </div>
  );
}

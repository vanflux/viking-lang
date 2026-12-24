import type { Architecture, ArchitectureRegister, RegisterBank, Simulation } from '@vanflux/viking-core';
import { useEmitterValue } from '../../hooks/useEmitterValue';
import panel from '../panel.module.css';
import styles from './Registers.module.css';

interface RegistersProps {
  architecture: Architecture;
  registerBank: RegisterBank;
  simulation: Simulation;
}

export function Registers({ architecture, registerBank, simulation }: RegistersProps) {
  const pc = useEmitterValue(simulation, 'pc update', () => simulation.getPC(), 20);

  return (
    <div className={styles.container}>
      <div className={panel.title}>Registers</div>
      <div className={styles.content}>
        {architecture.getRegisters().map(register => (
          <Register key={register.name} register={register} registerBank={registerBank} />
        ))}
        <div className={styles.pcRegister}>
          <RegisterRow label="pc" value={pc} />
        </div>
      </div>
    </div>
  );
}

function Register({ register, registerBank }: { register: ArchitectureRegister; registerBank: RegisterBank }) {
  const { name, aliases } = register;
  const value = useEmitterValue(registerBank, 'value update', () => registerBank.getUValue(name), 50);
  return <RegisterRow label={aliases.length > 0 ? `${name} (${aliases.join(',')})` : name} value={value} />;
}

function RegisterRow({ label, value }: { label: string; value: number }) {
  return (
    <div className={styles.registerContainer}>
      <div>{label}</div>
      <div>{value.toString(16).padStart(4, '0')}</div>
    </div>
  );
}

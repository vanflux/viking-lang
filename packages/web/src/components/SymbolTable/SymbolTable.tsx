import { signedNumberToHex } from '@vanflux/viking-core';
import panel from '../panel.module.css';
import styles from './SymbolTable.module.css';

interface SymbolTableProps {
  symbolTable: Record<string, number>;
  byteWidth: number;
  onNameClick(name: string): void;
  onValueClick(value: number): void;
}

export function SymbolTable({ symbolTable, byteWidth, onNameClick, onValueClick }: SymbolTableProps) {
  return (
    <div className={panel.panel}>
      <div className={panel.title}>Symbol Table</div>
      <div className={styles.content}>
        <table>
          <tbody>
            {Object.entries(symbolTable).map(([name, value]) => (
              <tr key={name}>
                <td>
                  <button onClick={() => onNameClick(name)}>{name}</button>
                </td>
                <td>
                  <button onClick={() => onValueClick(value)}>0x{signedNumberToHex(value, byteWidth)}</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

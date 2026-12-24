import { useState } from 'react';
import { createMachine } from '../../machine/machine';
import { MemoryViewer } from '../MemoryViewer/MemoryViewer';
import { Simulator } from '../Simulator/Simulator';
import { Window } from '../Window/Window';
import styles from './Home.module.css';

export function Home() {
  const [machine] = useState(createMachine);
  const [aboutOpen, setAboutOpen] = useState(true);

  return (
    <div className={styles.container}>
      <div className={styles.windowsContainer}>
        <Window name="Simulator" description="Viking CPU Simulator" width={1040} height={710}>
          <Simulator machine={machine} />
        </Window>
        <Window name="MemView" description="Memory Viewer" width={440} height={450}>
          <MemoryViewer memory={machine.memory} />
        </Window>
      </div>
      {aboutOpen && (
        <div className={styles.aboutContainer}>
          <div>
            Developed by <a href="https://github.com/vanflux">vanflux</a>
          </div>
          <div>
            Viking architecture by <a href="https://github.com/sjohann81">sjohann81</a>
          </div>
          <div>
            Repo Link: <a href="https://github.com/vanflux/viking-lang">viking-lang</a>
          </div>
          <button onClick={() => setAboutOpen(false)}>Close This Pop-up</button>
        </div>
      )}
    </div>
  );
}

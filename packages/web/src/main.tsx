import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Home } from './components/Home/Home';
import './styles.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Home />
  </StrictMode>
);

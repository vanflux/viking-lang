import type { Language } from './build';
import { examples } from './examples';

const storageKeys: Record<Language, string> = { asm: 'asmCode', viking: 'vikingCode' };

export function loadSource(language: Language) {
  try {
    return localStorage.getItem(storageKeys[language]);
  } catch {
    return null;
  }
}

export function saveSource(language: Language, code: string) {
  try {
    localStorage.setItem(storageKeys[language], code);
    return true;
  } catch (error) {
    console.error(error);
    return false;
  }
}

export function initialSources(): Record<Language, string> {
  return {
    asm: loadSource('asm') || examples.asm[0].code,
    viking: loadSource('viking') || examples.viking[0].code,
  };
}

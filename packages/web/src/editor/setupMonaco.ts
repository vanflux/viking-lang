import type { Monaco } from './monaco';
import { ArchitectureManager, BUILTINS, DIRECTIVES, Doc, KEYWORDS, LIBRARIES, OperationsManager } from '@vanflux/viking-core';

export const ASM_LANGUAGE = 'vikingAsm';
export const VIKING_LANGUAGE = 'vikingLang';
export const THEME = 'vikingTheme';

const stringRules = {
  string: [
    [/[^\\"]+/, 'string'],
    [/@escapes/, 'string.escape'],
    [/\\./, 'string.escape.invalid'],
    [/"/, { token: 'string.quote', bracket: '@close', next: '@pop' }],
  ],
};

const stringStart = [
  [/"([^"\\]|\\.)*$/, 'string.invalid'],
  [/"/, { token: 'string.quote', bracket: '@open', next: '@string' }],
];

const escapes = /\\(?:[abfnrtv\\"']|x[0-9A-Fa-f]{1,4}|u[0-9A-Fa-f]{4}|U[0-9A-Fa-f]{8})/;

let configured = false;

const docMarkdown = (language: string, { signature, description, example }: Doc, note?: string) => ({
  value: [`\`\`\`${language}\n${signature}\n\`\`\``, description, note, `**Example**\n\`\`\`${language}\n${example}\n\`\`\``]
    .filter(Boolean)
    .join('\n\n'),
});

export function setupMonaco(monaco: Monaco, portSymbols: string[]) {
  if (configured) return;
  configured = true;

  const operations = OperationsManager.getOperationNames();
  const registers = ArchitectureManager.getViking16Arch().getRegisterNames();
  const keywords = KEYWORDS.map(doc => doc.name);
  const libraryFunctions = Object.values(LIBRARIES).flatMap(library => library.functions);
  const builtins = [...BUILTINS, ...libraryFunctions].map(doc => doc.name);

  const { Keyword, Function: FunctionKind, Constant, Variable, Module } = monaco.languages.CompletionItemKind;
  const pseudoNote = 'Pseudo operation, expanded by the assembler.';

  monaco.languages.registerHoverProvider(ASM_LANGUAGE, {
    provideHover: (model, position) => {
      const word = model.getWordAtPosition(position);
      if (!word || !operations.includes(word.word)) return null;
      const operation = OperationsManager.getOperationByName(word.word);
      return {
        range: new monaco.Range(position.lineNumber, word.startColumn, position.lineNumber, word.endColumn),
        contents: [docMarkdown(ASM_LANGUAGE, operation.getDoc(), operation.isPseudo() ? pseudoNote : undefined)],
      };
    },
  });

  monaco.languages.registerCompletionItemProvider(ASM_LANGUAGE, {
    provideCompletionItems: (model, position) => {
      const { startColumn, endColumn } = model.getWordUntilPosition(position);
      const range = new monaco.Range(position.lineNumber, startColumn, position.lineNumber, endColumn);
      return {
        suggestions: [
          ...operations.map(name => {
            const operation = OperationsManager.getOperationByName(name);
            const doc = operation.getDoc();
            return {
              label: name,
              insertText: name,
              kind: FunctionKind,
              detail: doc.signature.split('\n')[0],
              documentation: docMarkdown(ASM_LANGUAGE, doc, operation.isPseudo() ? pseudoNote : undefined),
              range,
            };
          }),
          ...registers.map(name => ({ label: name, insertText: name, kind: Variable, detail: 'register', range })),
          ...portSymbols.map(name => ({ label: name, insertText: name, kind: Constant, detail: 'IO port', range })),
        ],
      };
    },
  });

  monaco.languages.registerHoverProvider(VIKING_LANGUAGE, {
    provideHover: (model, position) => {
      const word = model.getWordAtPosition(position);
      if (!word) return null;
      const range = new monaco.Range(position.lineNumber, word.startColumn, position.lineNumber, word.endColumn);
      const library = Object.keys(LIBRARIES).find(name => LIBRARIES[name].functions.some(doc => doc.name === word.word));
      if (library) {
        const doc = LIBRARIES[library].functions.find(doc => doc.name === word.word)!;
        return { range, contents: [docMarkdown(VIKING_LANGUAGE, doc, `Needs \`#include <${library}>\`.`)] };
      }
      if (LIBRARIES[word.word]) return { range, contents: [docMarkdown(VIKING_LANGUAGE, LIBRARIES[word.word])] };
      const doc = [...KEYWORDS, ...BUILTINS, ...DIRECTIVES].find(doc => doc.name === word.word || doc.name === `#${word.word}`);
      if (!doc) return null;
      return { range, contents: [docMarkdown(VIKING_LANGUAGE, doc)] };
    },
  });

  monaco.languages.registerCompletionItemProvider(VIKING_LANGUAGE, {
    triggerCharacters: ['#', '<'],
    provideCompletionItems: (model, position) => {
      const before = model.getLineContent(position.lineNumber).slice(0, position.column - 1);
      const typed = before.match(/#?\w*$/)![0];
      const range = new monaco.Range(position.lineNumber, position.column - typed.length, position.lineNumber, position.column);

      if (/#include\s*<\w*$/.test(before)) {
        return {
          suggestions: Object.keys(LIBRARIES).map(name => ({
            label: name,
            insertText: name,
            kind: Module,
            detail: LIBRARIES[name].signature,
            documentation: docMarkdown(VIKING_LANGUAGE, LIBRARIES[name]),
            range,
          })),
        };
      }
      if (/^\s*#\w*$/.test(before)) {
        return {
          suggestions: DIRECTIVES.map(doc => ({
            label: doc.name,
            insertText: doc.name,
            kind: Keyword,
            detail: doc.signature,
            documentation: docMarkdown(VIKING_LANGUAGE, doc),
            range,
          })),
        };
      }
      if (typed.startsWith('#')) return { suggestions: [] };

      return {
        suggestions: [
          ...KEYWORDS.map(doc => ({
            label: doc.name,
            insertText: doc.name,
            kind: Keyword,
            detail: doc.signature.split('\n')[0],
            documentation: docMarkdown(VIKING_LANGUAGE, doc),
            range,
          })),
          ...BUILTINS.map(doc => ({
            label: doc.name,
            insertText: doc.name,
            kind: Constant,
            detail: doc.signature,
            documentation: docMarkdown(VIKING_LANGUAGE, doc),
            range,
          })),
          ...Object.keys(LIBRARIES).flatMap(library =>
            LIBRARIES[library].functions.map(doc => ({
              label: doc.name,
              insertText: doc.name,
              kind: FunctionKind,
              detail: doc.signature,
              documentation: docMarkdown(VIKING_LANGUAGE, doc, `Needs \`#include <${library}>\`.`),
              range,
            }))
          ),
        ],
      };
    },
  });

  monaco.languages.register({ id: ASM_LANGUAGE });
  monaco.languages.setLanguageConfiguration(ASM_LANGUAGE, { comments: { lineComment: '//' } });
  monaco.languages.setMonarchTokensProvider(ASM_LANGUAGE, {
    operations,
    registers,
    portSymbols,
    escapes,
    tokenizer: {
      root: [
        [/\b(?:0[xX][\da-fA-F]+|0[oO][0-7]+|0[bB][01]+|\d+)\b/, 'number'],
        [
          /\b\w+\b/,
          {
            cases: {
              '@operations': 'operation',
              '@registers': 'register',
              '@portSymbols': 'port',
              '@default': 'symbol',
            },
          },
        ],
        [/(?:\/\/|;).*$/, 'comment'],
        ...stringStart,
      ],
      ...stringRules,
    },
  } as Parameters<typeof monaco.languages.setMonarchTokensProvider>[1]);

  monaco.languages.register({ id: VIKING_LANGUAGE });
  monaco.languages.setLanguageConfiguration(VIKING_LANGUAGE, {
    brackets: [
      ['{', '}'],
      ['[', ']'],
      ['(', ')'],
    ],
    autoClosingPairs: [
      { open: '{', close: '}' },
      { open: '[', close: ']' },
      { open: '(', close: ')' },
    ],
  });
  monaco.languages.setMonarchTokensProvider(VIKING_LANGUAGE, {
    keywords,
    builtins,
    escapes,
    tokenizer: {
      root: [
        [/^\s*#\w+/, { token: 'operation', next: '@directive' }],
        [/\b(?:0[xX][\da-fA-F]+|0[oO][0-7]+|0[bB][01]+|\d+)\b/, 'number'],
        [/'(?:[^'\\]|\\.)'/, 'string'],
        [/[a-zA-Z]+\d*/, { cases: { '@keywords': 'operation', '@builtins': 'port', '@default': 'symbol' } }],
        [/[{}()[\]]/, '@brackets'],
        ...stringStart,
      ],
      directive: [
        [/<\w+>/, 'string'],
        [/$/, '', '@pop'],
      ],
      ...stringRules,
    },
  } as Parameters<typeof monaco.languages.setMonarchTokensProvider>[1]);

  monaco.editor.defineTheme(THEME, {
    base: 'vs-dark',
    inherit: true,
    rules: [
      { token: 'operation', foreground: 'e55283' },
      { token: 'register', foreground: 'ffc100' },
      { token: 'port', foreground: '40f0e3' },
      { token: 'symbol', foreground: '92db57' },
      { token: 'number', foreground: '7d81ea' },
    ],
    colors: { 'editor.background': '#00000000' },
  });
}

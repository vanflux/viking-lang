import type { Monaco } from './monaco';
import { ArchitectureManager, OperationsManager } from '@vanflux/viking-core';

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

export function setupMonaco(monaco: Monaco, portSymbols: string[]) {
  if (configured) return;
  configured = true;

  const operations = OperationsManager.getOperationNames();
  const registers = ArchitectureManager.getViking16Arch().getRegisterNames();
  const keywords = ['int', 'if', 'else', 'while', 'return'];
  const builtins = ['malloc', 'free', 'heapstart'];

  const { Keyword, Function: FunctionKind, Constant, Variable } = monaco.languages.CompletionItemKind;

  const registerCompletions = (language: string, groups: { names: string[]; kind: number }[]) => {
    monaco.languages.registerCompletionItemProvider(language, {
      provideCompletionItems: (model, position) => {
        const { startColumn, endColumn } = model.getWordUntilPosition(position);
        const range = new monaco.Range(position.lineNumber, startColumn, position.lineNumber, endColumn);
        return {
          suggestions: groups.flatMap(({ names, kind }) => names.map(name => ({ label: name, insertText: name, kind, range }))),
        };
      },
    });
  };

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
  registerCompletions(ASM_LANGUAGE, [
    { names: operations, kind: FunctionKind },
    { names: registers, kind: Variable },
    { names: portSymbols, kind: Constant },
  ]);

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
        [/\d+/, 'number'],
        [/[a-zA-Z]+\d*/, { cases: { '@keywords': 'operation', '@builtins': 'port', '@default': 'symbol' } }],
        [/[{}()[\]]/, '@brackets'],
        ...stringStart,
      ],
      ...stringRules,
    },
  } as Parameters<typeof monaco.languages.setMonarchTokensProvider>[1]);
  registerCompletions(VIKING_LANGUAGE, [
    { names: keywords, kind: Keyword },
    { names: builtins, kind: FunctionKind },
  ]);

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

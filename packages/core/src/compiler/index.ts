import { ANTLRErrorListener, CharStreams, CommonTokenStream, Token } from 'antlr4ts';
import { Architecture } from '../common';
import { Ast } from './ast-ir';
import { ICodeGen } from './code-gen';
import { Lexer, Parser } from './lex-parser';
import { PRELUDE } from './stdlib/prelude';

// Making compiler
// https://tomassetti.me/parse-tree-abstract-syntax-tree/

export * from './ast-ir';
export * from './code-gen';
export * from './lex-parser';
export * from './register-allocator';
export * from './ssa-ir';
export * from './stdlib/prelude';

export interface CompilerResult {
  code: string;
}

export interface CompileOptions {
  stdlib?: boolean;
}

export interface SyntaxIssue {
  line: number;
  column: number;
  message: string;
}

export class CompilerSyntaxError extends Error {
  public constructor(public issues: SyntaxIssue[]) {
    super(issues.map(({ line, column, message }) => `Syntax error at ${line}:${column}: ${message}`).join('\n'));
    this.name = 'CompilerSyntaxError';
  }
}

export class Compiler {
  public constructor(private architecture: Architecture, private codeGen: ICodeGen) {}

  public compile(code: string, { stdlib = true }: CompileOptions = {}): CompilerResult {
    const prelude = stdlib ? PRELUDE : '';
    const preludeLines = prelude.split('\n').length - 1;
    const issues: SyntaxIssue[] = [];
    const errorListener: ANTLRErrorListener<unknown> = {
      syntaxError: (_recognizer, _symbol, line, column, message) => {
        issues.push({ line: line - preludeLines, column: column + 1, message });
      },
    };

    const lexer = new Lexer(CharStreams.fromString(prelude + code));
    lexer.removeErrorListeners();
    lexer.addErrorListener(errorListener);
    const tokenStream = new CommonTokenStream(lexer);
    const parser = new Parser(tokenStream);
    parser.removeErrorListeners();
    parser.addErrorListener(errorListener);
    const parseTree = parser.entry();

    const nextToken = tokenStream.LT(1);
    if (issues.length === 0 && nextToken.type !== Token.EOF) {
      issues.push({
        line: nextToken.line - preludeLines,
        column: nextToken.charPositionInLine + 1,
        message: `unexpected '${nextToken.text}'`,
      });
    }
    if (issues.length > 0) throw new CompilerSyntaxError(issues);

    const astIr = new Ast(parseTree);
    const generatedCode = this.codeGen.generate(astIr);
    return { code: generatedCode };
  }
}


import { ANTLRErrorListener, CharStreams, CommonTokenStream, Token } from 'antlr4ts';
import { Architecture } from '../common';
import { Ast } from './ast-ir';
import { ICodeGen } from './code-gen';
import { Lexer, Parser } from './lex-parser';
import { preprocess } from './preprocessor';

// Making compiler
// https://tomassetti.me/parse-tree-abstract-syntax-tree/

export * from './ast-ir';
export * from './code-gen';
export * from './lex-parser';
export * from './optimizer';
export * from './preprocessor';
export * from './register-allocator';
export * from './ssa-ir';
export * from './stdlib/prelude';

export interface CompilerResult {
  code: string;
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

  public compile(code: string): CompilerResult {
    const { code: source, headerLines, issues } = preprocess(code);
    if (issues.length > 0) throw new CompilerSyntaxError(issues);
    const errorListener: ANTLRErrorListener<unknown> = {
      syntaxError: (_recognizer, _symbol, line, column, message) => {
        issues.push({ line: line - headerLines, column: column + 1, message });
      },
    };

    const lexer = new Lexer(CharStreams.fromString(source));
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
        line: nextToken.line - headerLines,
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


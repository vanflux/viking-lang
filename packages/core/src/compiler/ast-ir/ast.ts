import { EntryContext } from '../lex-parser';
import { ASTStatement, externalStmtToAst } from './statements';

export interface ASTNode {
  text: string;
}

export class Ast {
  externalStatements: ASTStatement[];

  constructor(entryContext: EntryContext) {
    function programToAst(ctx: EntryContext) {
      return ctx.externalStmt().flatMap(externalStmtToAst);
    }

    this.externalStatements = programToAst(entryContext);
  }
}

import { ExternalStmtContext, StmtContext, VarDeclStmtContext } from '../lex-parser';
import { ASTNode, ASTProcessFunc } from './ast';
import { ASTArrayLiteralExpression, ASTExpression, expressionToAst } from './expressions';

export interface ASTStatement extends ASTNode {}

export interface ASTFunctionArgument {
  type: string;
  id: string;
}

export class ASTIfStatement implements ASTStatement {
  constructor(
    public text: string,
    public conditionExpression: ASTExpression,
    public ifStatements: ASTStatement[],
    public elseStatements: ASTStatement[]
  ) {}
  process<T>(func: ASTProcessFunc<T>, ctx?: T) {
    ctx = func(this, ctx);
    this.conditionExpression.process(func, ctx);
    this.ifStatements.forEach(x => x.process(func, ctx));
    this.elseStatements.forEach(x => x.process(func, ctx));
  }
}

export class ASTWhileStatement implements ASTStatement {
  constructor(public text: string, public conditionExpression: ASTExpression, public statements: ASTStatement[]) {}
  process<T>(func: ASTProcessFunc<T>, ctx?: T) {
    ctx = func(this, ctx);
    this.conditionExpression.process(func, ctx);
    this.statements.forEach(x => x.process(func, ctx));
  }
}

export class ASTExpressionStatement implements ASTStatement {
  constructor(public text: string, public expression: ASTExpression) {}
  process<T>(func: ASTProcessFunc<T>, ctx?: T) {
    ctx = func(this, ctx);
    this.expression.process(func, ctx);
  }
}

export class ASTVarDeclarationStatement implements ASTStatement {
  constructor(public text: string, public type: string, public id: string, public expression: ASTExpression) {}
  process<T>(func: ASTProcessFunc<T>, ctx?: T) {
    ctx = func(this, ctx);
    this.expression.process(func, ctx);
  }
}

export class ASTArrayDeclarationStatement implements ASTStatement {
  constructor(
    public text: string,
    public type: string,
    public id: string,
    public dims: number[],
    public size: number,
    public initExpressions: ASTExpression[]
  ) {}
  process<T>(func: ASTProcessFunc<T>, ctx?: T) {
    ctx = func(this, ctx);
    this.initExpressions.forEach(x => x.process(func, ctx));
  }
}

export class ASTReturnStatement implements ASTStatement {
  constructor(public text: string, public expression: ASTExpression) {}
  process<T>(func: ASTProcessFunc<T>, ctx?: T) {
    ctx = func(this, ctx);
    this.expression.process(func, ctx);
  }
}

export class ASTFunctionDeclarationStatement implements ASTStatement {
  constructor(
    public text: string,
    public type: string,
    public id: string,
    public args: ASTFunctionArgument[],
    public stmts: ASTStatement[]
  ) {}
  process<T>(func: ASTProcessFunc<T>, ctx?: T) {
    ctx = func(this, ctx);
    this.stmts.forEach(x => x.process(func, ctx));
  }
}

export class ASTExternalStatement implements ASTStatement {
  constructor(public text: string, public expression: ASTExpression) {}
  process<T>(func: ASTProcessFunc<T>, ctx?: T) {
    ctx = func(this, ctx);
    this.expression.process(func, ctx);
  }
}

export function externalStmtToAst(ctx: ExternalStmtContext): ASTStatement[] {
  if (ctx.fnDeclStmt()) {
    const types = ctx
      .fnDeclStmt()!
      .type()
      .map(x => x.text);
    const ids = ctx
      .fnDeclStmt()!
      .ID()
      .map(x => x.text);
    const args = types.slice(1).map<ASTFunctionArgument>((type, i) => ({ type, id: ids[i + 1] }));
    const stmts = statementToAst(ctx.fnDeclStmt()!.stmt());
    return [new ASTFunctionDeclarationStatement(ctx.text, types[0], ids[0], args, stmts)];
  } else if (ctx.varDeclStmt()) {
    return [varDeclToAst(ctx.varDeclStmt()!)];
  }
  throw new Error('Could not transform external statement to ast');
}

export function statementToAst(ctx: StmtContext): ASTStatement[] {
  if (ctx.ifStmt()) {
    const conditionExpression = expressionToAst(ctx.ifStmt()!.parenExpr());
    const ifStatements = statementToAst(ctx.ifStmt()!.stmt()[0]);
    const elseStatements = ctx.ifStmt()!.stmt()[1] ? statementToAst(ctx.ifStmt()!.stmt()[1]) : [];
    return [new ASTIfStatement(ctx.text, conditionExpression, ifStatements, elseStatements)];
  } else if (ctx.whileStmt()) {
    const conditionExpression = expressionToAst(ctx.whileStmt()!.parenExpr());
    const bodyStatements = statementToAst(ctx.whileStmt()!.stmt());
    return [new ASTWhileStatement(ctx.text, conditionExpression, bodyStatements)];
  } else if (ctx.stmtBlock()) {
    return ctx
      .stmtBlock()!
      .stmt()
      .flatMap(x => statementToAst(x));
  } else if (ctx.expr()) {
    return [new ASTExpressionStatement(ctx.text, expressionToAst(ctx.expr()!))];
  } else if (ctx.varDeclStmt()) {
    return [varDeclToAst(ctx.varDeclStmt()!)];
  } else if (ctx.retStmt()) {
    const expr = expressionToAst(ctx.retStmt()!.expr());
    return [new ASTReturnStatement(ctx.text, expr)];
  }
  throw new Error('Unhandled statement on ast generation');
}

export function varDeclToAst(ctx: VarDeclStmtContext): ASTStatement {
  const type = ctx.type().text;
  const id = ctx.ID().text;
  if (ctx.expr()) {
    return new ASTVarDeclarationStatement(ctx.text, type, id, expressionToAst(ctx.expr()!));
  }
  const dims = ctx.arrayDim().map(dim => (dim.DIGITS() ? Number(dim.DIGITS()!.text) : 0));
  const init = ctx.arrayExpr() ? expressionToAst(ctx.arrayExpr()!) : undefined;
  if (dims[0] === 0 && init instanceof ASTArrayLiteralExpression) dims[0] = init.expressions.length;
  if (dims.some(dim => dim < 1)) throw new Error(`Array "${id}" must have a size of at least 1 in every dimension`);
  const initExpressions: ASTExpression[] = [];
  const place = (expression: ASTExpression, depth: number, offset: number) => {
    if (depth === dims.length) {
      initExpressions[offset] = expression;
      return;
    }
    if (!(expression instanceof ASTArrayLiteralExpression))
      throw new Error(`Array "${id}" needs ${dims.length} levels of brackets in its initializer`);
    if (expression.expressions.length > dims[depth]) throw new Error(`Array "${id}" has more initializers than its size`);
    const stride = dims.slice(depth + 1).reduce((a, b) => a * b, 1);
    expression.expressions.forEach((item, i) => place(item, depth + 1, offset + i * stride));
  };
  if (init) place(init, 0, 0);
  return new ASTArrayDeclarationStatement(
    ctx.text,
    type,
    id,
    dims,
    dims.reduce((a, b) => a * b, 1),
    initExpressions
  );
}

import { ParseTree } from 'antlr4ts/tree/ParseTree';
import {
  AddExprContext,
  AndExprContext,
  ArrayExprContext,
  AssignExprContext,
  EqExprContext,
  ExprContext,
  MulExprContext,
  OrExprContext,
  ParenExprContext,
  PostfixExprContext,
  RelExprContext,
  TermExprContext,
  UnaryExprContext,
} from '../lex-parser';
import { ASTNode, ASTProcessFunc } from './ast';

export interface ASTExpression extends ASTNode {}

const ESCAPES: Record<string, string> = { n: '\n', t: '\t', r: '\r', '0': '\0' };

export class ASTVarReference implements ASTExpression {
  constructor(public text: string, public varName: string) {}
  process<T>(func: ASTProcessFunc<T>, ctx?: T) {
    func(this, ctx);
  }
}

export class ASTNumberLiteralExpression implements ASTExpression {
  constructor(public text: string, public value: number) {}
  process<T>(func: ASTProcessFunc<T>, ctx?: T) {
    func(this, ctx);
  }
}

export class ASTStringLiteralExpression implements ASTExpression {
  constructor(public text: string, public value: string) {}
  process<T>(func: ASTProcessFunc<T>, ctx?: T) {
    func(this, ctx);
  }
}

export class ASTArrayLiteralExpression implements ASTExpression {
  constructor(public text: string, public expressions: ASTExpression[]) {}
  process<T>(func: ASTProcessFunc<T>, ctx?: T) {
    func(this, ctx);
  }
}

export class ASTArrayAccessExpression implements ASTExpression {
  constructor(public text: string, public array: ASTExpression, public offset: ASTExpression) {}
  process<T>(func: ASTProcessFunc<T>, ctx?: T) {
    func(this, ctx);
  }
}

export class ASTUnaryExpression implements ASTExpression {
  constructor(public text: string, public operation: string, public expression: ASTExpression) {}
  process<T>(func: ASTProcessFunc<T>, ctx?: T) {
    ctx = func(this, ctx);
    this.expression.process(func, ctx);
  }
}

export class ASTAssignExpression implements ASTExpression {
  constructor(public text: string, public target: ASTExpression, public expression: ASTExpression) {}
  process<T>(func: ASTProcessFunc<T>, ctx?: T) {
    ctx = func(this, ctx);
    this.target.process(func, ctx);
    this.expression.process(func, ctx);
  }
}

export class ASTBinaryExpression implements ASTExpression {
  constructor(public text: string, public operation: string, public leftExpression: ASTExpression, public rightExpression: ASTExpression) {}
  process<T>(func: ASTProcessFunc<T>, ctx?: T) {
    ctx = func(this, ctx);
    this.leftExpression.process(func, ctx);
    this.rightExpression.process(func, ctx);
  }
}

export class ASTCallExpression implements ASTExpression {
  constructor(public text: string, public funcName: string, public paramExpressions: ASTExpression[]) {}
  process<T>(func: ASTProcessFunc<T>, ctx?: T) {
    ctx = func(this, ctx);
    this.paramExpressions.forEach(x => x.process(func, ctx));
  }
}

export function expressionToAst(ctx: ParseTree): ASTExpression {
  const one = new ASTNumberLiteralExpression('1', 1);
  if (ctx instanceof ParenExprContext) {
    return expressionToAst(ctx.expr());
  } else if (ctx instanceof ExprContext) {
    return expressionToAst(ctx.assignExpr());
  } else if (ctx instanceof AssignExprContext) {
    if (ctx.orExpr()) return expressionToAst(ctx.orExpr()!);
    const target = expressionToAst(ctx.unaryExpr()!);
    const value = expressionToAst(ctx.assignExpr()!);
    const operation = ctx.getChild(1).text;
    if (operation === '=') return new ASTAssignExpression(ctx.text, target, value);
    return new ASTAssignExpression(ctx.text, target, new ASTBinaryExpression(ctx.text, operation[0], target, value));
  } else if (
    ctx instanceof OrExprContext ||
    ctx instanceof AndExprContext ||
    ctx instanceof EqExprContext ||
    ctx instanceof RelExprContext ||
    ctx instanceof AddExprContext ||
    ctx instanceof MulExprContext
  ) {
    if (ctx.childCount === 1) return expressionToAst(ctx.getChild(0));
    return new ASTBinaryExpression(ctx.text, ctx.getChild(1).text, expressionToAst(ctx.getChild(0)), expressionToAst(ctx.getChild(2)));
  } else if (ctx instanceof UnaryExprContext) {
    if (ctx.postfixExpr()) return expressionToAst(ctx.postfixExpr()!);
    const operation = ctx.getChild(0).text;
    const value = expressionToAst(ctx.unaryExpr()!);
    if (operation === '-') return new ASTUnaryExpression(ctx.text, '-', value);
    if (operation === '*') return new ASTArrayAccessExpression(ctx.text, value, new ASTNumberLiteralExpression('0', 0));
    return new ASTAssignExpression(ctx.text, value, new ASTBinaryExpression(ctx.text, operation[0], value, one));
  } else if (ctx instanceof PostfixExprContext) {
    if (ctx.termExpr()) return expressionToAst(ctx.termExpr()!);
    const value = expressionToAst(ctx.postfixExpr()!);
    if (ctx.expr()) return new ASTArrayAccessExpression(ctx.text, value, expressionToAst(ctx.expr()!));
    const operation = ctx.getChild(1).text;
    const assign = new ASTAssignExpression(ctx.text, value, new ASTBinaryExpression(ctx.text, operation[0], value, one));
    return new ASTBinaryExpression(ctx.text, operation === '++' ? '-' : '+', assign, one);
  } else if (ctx instanceof TermExprContext) {
    const text = ctx.text;
    if (ctx.parenExpr()) {
      return expressionToAst(ctx.parenExpr()!);
    } else if (ctx.arrayExpr()) {
      return expressionToAst(ctx.arrayExpr()!);
    } else if (ctx.STRING()) {
      const value = text.slice(1, text.length - 1).replace(/\\(.)/g, (_, char) => ESCAPES[char] ?? char);
      return new ASTStringLiteralExpression(text, value);
    } else if (ctx.CHAR()) {
      const inner = text.slice(1, text.length - 1);
      const char = inner[0] === '\\' ? ESCAPES[inner[1]] ?? inner[1] : inner;
      return new ASTNumberLiteralExpression(text, char.charCodeAt(0));
    } else if (ctx.DIGITS()) {
      return new ASTNumberLiteralExpression(text, Number(text));
    } else if (text === 'true' || text === 'false') {
      return new ASTNumberLiteralExpression(text, text === 'true' ? 1 : 0);
    } else if (ctx.childCount > 1) {
      return new ASTCallExpression(
        text,
        ctx.ID()!.text,
        ctx.expr().map(x => expressionToAst(x))
      );
    } else {
      return new ASTVarReference(text, text);
    }
  } else if (ctx instanceof ArrayExprContext) {
    return new ASTArrayLiteralExpression(
      ctx.text,
      ctx.expr().map(x => expressionToAst(x))
    );
  }
  throw new Error('Unknown expression: ' + ctx.text);
}

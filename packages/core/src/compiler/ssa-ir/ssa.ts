import {
  Ast,
  ASTArrayAccessExpression,
  ASTArrayAssignExpression,
  ASTArrayDeclarationStatement,
  ASTArrayLiteralExpression,
  ASTAssignExpression,
  ASTBinaryExpression,
  ASTCallExpression,
  ASTExpression,
  ASTExpressionStatement,
  ASTFunctionDeclarationStatement,
  ASTIfStatement,
  ASTNumberLiteralExpression,
  ASTReturnStatement,
  ASTStatement,
  ASTStringLiteralExpression,
  ASTUnaryExpression,
  ASTVarDeclarationStatement,
  ASTVarReference,
  ASTWhileStatement,
} from '../ast-ir';
import { NamedDoc } from '../../common';
import { SSABlock, SSABlockArgument, SSABlockGenerationContext } from './blocks';
import {
  SSABinaryInstruction,
  SSABranchGoInstruction,
  SSABranchNZInstruction,
  SSACallInstruction,
  SSAFrameAddressInstruction,
  SSALoadInstruction,
  SSAMoveInstruction,
  SSARetInstruction,
  SSAStoreInstruction,
  SSAUnaryInstruction,
} from './instructions';
import {
  GLOBAL_LABEL_PREFIX,
  HEAP_START_LABEL,
  SSALiteralNumberValue,
  SSALiteralStringValue,
  SSASymbolValue,
  SSAValue,
  SSAVariable,
} from './values';

export interface SSAGlobal {
  isArray: boolean;
  sizeWords: number;
  init: number[];
}

export const BUILTINS: (NamedDoc & { label: string })[] = [
  {
    name: 'heapstart',
    label: HEAP_START_LABEL,
    signature: 'heapstart',
    description: 'Address of the first free word after the program and its globals, where the heap begins.',
    example: 'int p = heapstart;\np[0] = 7;',
  },
  {
    name: 'consolewritei',
    label: 'console_writei',
    signature: 'consolewritei[0] = number;',
    description: 'Address of the console port that writes a number.',
    example: 'consolewritei[0] = 42;',
  },
  {
    name: 'consolewritec',
    label: 'console_writec',
    signature: 'consolewritec[0] = char;',
    description: 'Address of the console port that writes a character code.',
    example: 'consolewritec[0] = 65;',
  },
];

export class SSA {
  public allBlocks: SSABlock[] = [];
  public blocksPerFunction = new Map<string, SSABlock[]>();
  public definedFunctions = new Set<string>();
  public arrayWordsPerFunction = new Map<string, number>();
  public globals = new Map<string, SSAGlobal>();

  constructor(ast: Ast) {
    const constantValue = (expression: ASTExpression, name: string): number => {
      if (expression instanceof ASTNumberLiteralExpression) return expression.value;
      if (expression instanceof ASTUnaryExpression && expression.operation === '-') return -constantValue(expression.expression, name);
      throw new Error(`Global initializer must be constant ("${name}")`);
    };

    const declareGlobal = (statement: ASTVarDeclarationStatement | ASTArrayDeclarationStatement) => {
      if (this.globals.has(statement.id)) throw new Error(`Global "${statement.id}" is declared twice`);
      if (statement instanceof ASTVarDeclarationStatement) {
        this.globals.set(statement.id, { isArray: false, sizeWords: 1, init: [constantValue(statement.expression, statement.id)] });
      } else {
        const init = new Array(statement.sizeWords).fill(0);
        statement.initExpressions.forEach((expression, i) => (init[i] = constantValue(expression, statement.id)));
        this.globals.set(statement.id, { isArray: true, sizeWords: statement.sizeWords, init });
      }
    };

    // Convert function to blocks
    const genFunctionDeclBlocks = (functionDecl: ASTFunctionDeclarationStatement) => {
      if (this.definedFunctions.has(functionDecl.id)) throw new Error(`Function "${functionDecl.id}" is defined twice`);
      this.definedFunctions.add(functionDecl.id);
      const args = functionDecl.args.map(x => new SSABlockArgument(new SSAVariable(x.id, 0, x.type)));
      const existentBlocks = this.blocksPerFunction.get(functionDecl.id);
      const ctx = new SSABlockGenerationContext(functionDecl.id, existentBlocks);
      if (!existentBlocks?.length) {
        ctx.addBlock();
      }
      ctx.curBlock().setArgs(args);
      this.blocksPerFunction.set(functionDecl.id, ctx.blocks);
      genStatementsBlocks(ctx, functionDecl.stmts);
      this.allBlocks.push(...ctx.blocks);
    };

    // Convert statement list to blocks
    const genStatementsBlocks = (ctx: SSABlockGenerationContext, statements: ASTStatement[]) => {
      for (const statement of statements) {
        if (statement instanceof ASTVarDeclarationStatement) {
          evalExpressionTo(ctx, statement.expression, ctx.curBlock().getVar(statement.id, true));
        } else if (statement instanceof ASTArrayDeclarationStatement) {
          const offsetWords = this.arrayWordsPerFunction.get(ctx.name) ?? 0;
          this.arrayWordsPerFunction.set(ctx.name, offsetWords + statement.sizeWords);
          const base = ctx.curBlock().getVar(statement.id, true);
          ctx.curBlock().addInstruction(new SSAFrameAddressInstruction(base, offsetWords, statement.sizeWords));
          statement.initExpressions.forEach((expression, i) => {
            const value = materialize(ctx, evalExpression(ctx, expression));
            const address = offsetAddress(ctx, base, new SSALiteralNumberValue(i, 'int'));
            ctx.curBlock().addInstruction(new SSAStoreInstruction(address, value));
          });
        } else if (statement instanceof ASTExpressionStatement) {
          evalExpression(ctx, statement.expression);
        } else if (statement instanceof ASTWhileStatement) {
          const beforeBlock = ctx.curBlock();
          const initialBlock = ctx.addBlock();
          beforeBlock.addInstruction(new SSABranchGoInstruction(initialBlock, []));
          const condVar = ctx.curBlock().getTmp(true);
          evalExpressionTo(ctx, statement.conditionExpression, condVar);
          const condBlock = ctx.curBlock();
          const bodyBlock = ctx.addBlock();
          genStatementsBlocks(ctx, statement.statements);
          ctx.curBlock().addInstruction(new SSABranchGoInstruction(initialBlock, []));
          const outBlock = ctx.addBlock();
          condBlock.addInstruction(new SSABranchNZInstruction(condVar, bodyBlock, [], outBlock, []));
        } else if (statement instanceof ASTIfStatement) {
          const condVar = ctx.curBlock().getTmp(true);
          evalExpressionTo(ctx, statement.conditionExpression, condVar);
          const condBlock = ctx.curBlock();

          const ifBlockStart = ctx.addBlock();
          genStatementsBlocks(ctx, statement.ifStatements);
          const ifBlockEnd = ctx.curBlock();

          const elseBlockStart = ctx.addBlock();
          genStatementsBlocks(ctx, statement.elseStatements);
          const elseBlockEnd = ctx.curBlock();

          const endBlock = ctx.addBlock();

          ifBlockEnd.addInstruction(new SSABranchGoInstruction(endBlock, []));
          elseBlockEnd.addInstruction(new SSABranchGoInstruction(endBlock, []));
          condBlock.addInstruction(new SSABranchNZInstruction(condVar, ifBlockStart, [], elseBlockStart, []));
        } else if (statement instanceof ASTReturnStatement) {
          const dest = ctx.curBlock().getTmp(true);
          ctx.curBlock()
            .addInstruction(new SSAMoveInstruction(dest, evalExpression(ctx, statement.expression)))
            .addInstruction(new SSARetInstruction(dest));
        } else {
          throw new Error('Unsupported SSA statement generation!');
        }
      }
    };

    const evalExpressionTo = (ctx: SSABlockGenerationContext, expression: ASTExpression, dest: SSAVariable) => {
      ctx.curBlock().addInstruction(new SSAMoveInstruction(dest, evalExpression(ctx, expression)));
    };

    const materialize = (ctx: SSABlockGenerationContext, value: SSAValue): SSAVariable => {
      if (value instanceof SSAVariable) return value;
      const tmp = ctx.curBlock().getTmp(true);
      ctx.curBlock().addInstruction(new SSAMoveInstruction(tmp, value));
      return tmp;
    };

    const offsetAddress = (ctx: SSABlockGenerationContext, base: SSAVariable, index: SSAValue): SSAVariable => {
      if (index instanceof SSALiteralNumberValue) {
        if (index.value === 0) return base;
        const address = ctx.curBlock().getTmp(true);
        ctx.curBlock().addInstruction(new SSABinaryInstruction(address, base, new SSALiteralNumberValue(index.value * 2, 'int'), '+'));
        return address;
      }
      const indexVar = materialize(ctx, index);
      const byteOffset = ctx.curBlock().getTmp(true);
      ctx.curBlock().addInstruction(new SSABinaryInstruction(byteOffset, indexVar, indexVar, '+'));
      const address = ctx.curBlock().getTmp(true);
      ctx.curBlock().addInstruction(new SSABinaryInstruction(address, base, byteOffset, '+'));
      return address;
    };

    const elementAddress = (ctx: SSABlockGenerationContext, array: ASTExpression, index: ASTExpression) => {
      const base = materialize(ctx, evalExpression(ctx, array));
      return offsetAddress(ctx, base, evalExpression(ctx, index));
    };

    const resolveName = (ctx: SSABlockGenerationContext, name: string): 'local' | 'global' | 'builtin' => {
      if (ctx.curBlock().hasVar(name)) return 'local';
      if (this.globals.has(name)) return 'global';
      if (BUILTINS.some(builtin => builtin.name === name)) return 'builtin';
      return 'local';
    };

    const symbolAddress = (ctx: SSABlockGenerationContext, label: string) => materialize(ctx, new SSASymbolValue(label));

    // Convert expression to blocks and return the output expression
    const evalExpression = (ctx: SSABlockGenerationContext, expression: ASTExpression): SSAValue => {
      if (expression instanceof ASTVarReference) {
        const kind = resolveName(ctx, expression.varName);
        if (kind === 'builtin') return symbolAddress(ctx, BUILTINS.find(builtin => builtin.name === expression.varName)!.label);
        if (kind === 'global') {
          const address = symbolAddress(ctx, GLOBAL_LABEL_PREFIX + expression.varName);
          if (this.globals.get(expression.varName)!.isArray) return address;
          const value = ctx.curBlock().getTmp(true);
          ctx.curBlock().addInstruction(new SSALoadInstruction(value, address));
          return value;
        }
        return ctx.curBlock().getVar(expression.varName, false);
      } else if (expression instanceof ASTNumberLiteralExpression) {
        return new SSALiteralNumberValue(expression.value, 'int');
      } else if (expression instanceof ASTStringLiteralExpression) {
        return materialize(ctx, new SSALiteralStringValue(expression.value));
      } else if (expression instanceof ASTAssignExpression) {
        const name = expression.varRef.varName;
        const kind = resolveName(ctx, name);
        if (kind === 'global') {
          if (this.globals.get(name)!.isArray) throw new Error(`Cannot assign to global array "${name}"`);
          const value = materialize(ctx, evalExpression(ctx, expression.expression));
          const address = symbolAddress(ctx, GLOBAL_LABEL_PREFIX + name);
          ctx.curBlock().addInstruction(new SSAStoreInstruction(address, value));
          return value;
        }
        const value = evalExpression(ctx, expression.expression);
        const dest = ctx.curBlock().getVar(name, true);
        ctx.curBlock().addInstruction(new SSAMoveInstruction(dest, value));
        return dest;
      } else if (expression instanceof ASTArrayAccessExpression) {
        const address = elementAddress(ctx, expression.array, expression.offset);
        const value = ctx.curBlock().getTmp(true);
        ctx.curBlock().addInstruction(new SSALoadInstruction(value, address));
        return value;
      } else if (expression instanceof ASTArrayAssignExpression) {
        const address = elementAddress(ctx, expression.array, expression.offset);
        const value = materialize(ctx, evalExpression(ctx, expression.expression));
        ctx.curBlock().addInstruction(new SSAStoreInstruction(address, value));
        return value;
      } else if (expression instanceof ASTArrayLiteralExpression) {
        throw new Error('Array literals are only supported as array initializers');
      } else if (expression instanceof ASTBinaryExpression) {
        const leftValue = evalExpression(ctx, expression.leftExpression);
        const rightValue = evalExpression(ctx, expression.rightExpression);
        const result = ctx.curBlock().getTmp(true);
        ctx.curBlock().addInstruction(new SSABinaryInstruction(result, leftValue, rightValue, expression.operation));
        return result;
      } else if (expression instanceof ASTUnaryExpression) {
        const value = evalExpression(ctx, expression.expression);
        const result = ctx.curBlock().getTmp(true);
        ctx.curBlock().addInstruction(new SSAUnaryInstruction(result, value, expression.operation));
        return result;
      } else if (expression instanceof ASTCallExpression) {
        const dest = ctx.curBlock().getTmp(true);
        const args = expression.paramExpressions.map(param => evalExpression(ctx, param));
        let func = this.blocksPerFunction.get(expression.funcName)?.[0];
        if (!func) {
          func = new SSABlock(expression.funcName, 0, undefined);
          this.blocksPerFunction.set(expression.funcName, [func]);
        }
        ctx.curBlock().addInstruction(new SSACallInstruction(func, dest, args));
        return dest;
      } else {
        throw new Error('Unsupported SSA expression generation!');
      }
    };

    ast.externalStatements.forEach(externalStatement => {
      if (externalStatement instanceof ASTVarDeclarationStatement || externalStatement instanceof ASTArrayDeclarationStatement) {
        declareGlobal(externalStatement);
      }
    });
    ast.externalStatements.forEach(externalStatement => {
      if (externalStatement instanceof ASTFunctionDeclarationStatement) {
        genFunctionDeclBlocks(externalStatement);
      }
    });
  }

  toString() {
    return this.allBlocks.map(block => block.toString()).join('\n\n');
  }
}

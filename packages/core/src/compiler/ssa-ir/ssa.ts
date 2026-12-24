import {
  Ast,
  ASTArrayAccessExpression,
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
  type: string;
  isArray: boolean;
  dims: number[];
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
  {
    name: 'canvassetx',
    label: 'canvas_setX',
    signature: 'canvassetx[0] = x;',
    description: 'Address of the canvas port that sets the current x (also the width for `canvasresize`).',
    example: 'canvassetx[0] = 3;',
  },
  {
    name: 'canvassety',
    label: 'canvas_setY',
    signature: 'canvassety[0] = y;',
    description: 'Address of the canvas port that sets the current y (also the height for `canvasresize`).',
    example: 'canvassety[0] = 5;',
  },
  {
    name: 'canvasdrawpixel',
    label: 'canvas_drawPixel',
    signature: 'canvasdrawpixel[0] = 0;',
    description: 'Address of the canvas port that paints the pixel at the current x and y with the current color.',
    example: 'canvasdrawpixel[0] = 0;',
  },
  {
    name: 'canvasclear',
    label: 'canvas_clear',
    signature: 'canvasclear[0] = 0;',
    description: 'Address of the canvas port that clears the whole canvas.',
    example: 'canvasclear[0] = 0;',
  },
  {
    name: 'canvassetcolor',
    label: 'canvas_setColor',
    signature: 'canvassetcolor[0] = gray;',
    description: 'Address of the canvas port that sets the drawing color, a gray level from 0 (black) to 255 (white).',
    example: 'canvassetcolor[0] = 128;',
  },
  {
    name: 'canvasresize',
    label: 'canvas_resize',
    signature: 'canvasresize[0] = 0;',
    description: 'Address of the canvas port that resizes the canvas to the current x (width) and y (height), up to 256, and clears it.',
    example: 'canvassetx[0] = 64;\ncanvassety[0] = 64;\ncanvasresize[0] = 0;',
  },
];

export class SSA {
  public allBlocks: SSABlock[] = [];
  public blocksPerFunction = new Map<string, SSABlock[]>();
  public definedFunctions = new Set<string>();
  public arrayWordsPerFunction = new Map<string, number>();
  public globals = new Map<string, SSAGlobal>();
  public functionTypes = new Map<string, string>();

  constructor(ast: Ast) {
    const constantValue = (expression: ASTExpression, name: string): number => {
      if (expression instanceof ASTNumberLiteralExpression) return expression.value;
      if (expression instanceof ASTUnaryExpression && expression.operation === '-') return -constantValue(expression.expression, name);
      throw new Error(`Global initializer must be constant ("${name}")`);
    };

    const isPointer = (type: string) => type.endsWith('*');
    const elementType = (type: string) => (isPointer(type) ? type.slice(0, -1) : 'int');
    const sizeOf = (type: string) => (type === 'char' ? 1 : 2);

    const declareGlobal = (statement: ASTVarDeclarationStatement | ASTArrayDeclarationStatement) => {
      if (this.globals.has(statement.id)) throw new Error(`Global "${statement.id}" is declared twice`);
      if (statement instanceof ASTVarDeclarationStatement) {
        const init = [constantValue(statement.expression, statement.id)];
        this.globals.set(statement.id, { type: statement.type, isArray: false, dims: [], init });
      } else {
        const init = new Array(statement.size).fill(0);
        statement.initExpressions.forEach((expression, i) => (init[i] = constantValue(expression, statement.id)));
        this.globals.set(statement.id, { type: statement.type + '*', isArray: true, dims: statement.dims, init });
      }
    };

    // Convert function to blocks
    const genFunctionDeclBlocks = (functionDecl: ASTFunctionDeclarationStatement) => {
      if (this.definedFunctions.has(functionDecl.id)) throw new Error(`Function "${functionDecl.id}" is defined twice`);
      this.definedFunctions.add(functionDecl.id);
      const args = functionDecl.args.map(x => new SSABlockArgument(new SSAVariable(x.id, 0, x.type)));
      const existentBlocks = this.blocksPerFunction.get(functionDecl.id);
      const ctx = new SSABlockGenerationContext(functionDecl.id, existentBlocks);
      functionDecl.args.forEach(arg => ctx.types.set(arg.id, arg.type));
      functionDecl.args.forEach(arg => ctx.dims.delete(arg.id));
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
          ctx.types.set(statement.id, statement.type);
          ctx.dims.delete(statement.id);
          evalExpressionTo(ctx, statement.expression, ctx.curBlock().getVar(statement.id, true));
        } else if (statement instanceof ASTArrayDeclarationStatement) {
          const size = sizeOf(statement.type);
          const words = Math.ceil((statement.size * size) / 2);
          const offsetWords = this.arrayWordsPerFunction.get(ctx.name) ?? 0;
          this.arrayWordsPerFunction.set(ctx.name, offsetWords + words);
          ctx.types.set(statement.id, statement.type + '*');
          ctx.dims.set(statement.id, statement.dims);
          const base = ctx.curBlock().getVar(statement.id, true);
          ctx.curBlock().addInstruction(new SSAFrameAddressInstruction(base, offsetWords, words));
          statement.initExpressions.forEach((expression, i) => {
            const value = materialize(ctx, evalExpression(ctx, expression));
            const address = offsetAddress(ctx, base, new SSALiteralNumberValue(i, 'int'), size);
            ctx.curBlock().addInstruction(new SSAStoreInstruction(address, value, size));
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
          ctx
            .curBlock()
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

    const binary = (ctx: SSABlockGenerationContext, left: SSAValue, right: SSAValue, operation: string) => {
      const result = ctx.curBlock().getTmp(true);
      ctx.curBlock().addInstruction(new SSABinaryInstruction(result, left, right, operation));
      return result;
    };

    const scale = (ctx: SSABlockGenerationContext, value: SSAValue, size: number): SSAValue => {
      return binary(ctx, materialize(ctx, value), new SSALiteralNumberValue(size, 'int'), '*');
    };

    const offsetAddress = (ctx: SSABlockGenerationContext, base: SSAVariable, index: SSAValue, size: number): SSAVariable => {
      return binary(ctx, base, scale(ctx, index, size), '+');
    };

    const elementAddress = (ctx: SSABlockGenerationContext, array: ASTExpression, index: ASTExpression, size: number) => {
      const base = materialize(ctx, evalExpression(ctx, array));
      return offsetAddress(ctx, base, evalExpression(ctx, index), size);
    };

    const rowSizes = (ctx: SSABlockGenerationContext, expression: ASTExpression): number[] => {
      if (expression instanceof ASTVarReference) {
        if (resolveName(ctx, expression.varName) === 'global') return this.globals.get(expression.varName)!.dims.slice(1);
        return ctx.dims.get(expression.varName)?.slice(1) ?? [];
      }
      if (expression instanceof ASTArrayAccessExpression) return rowSizes(ctx, expression.array).slice(1);
      return [];
    };

    const typeOf = (ctx: SSABlockGenerationContext, expression: ASTExpression): string => {
      if (expression instanceof ASTVarReference) {
        const kind = resolveName(ctx, expression.varName);
        if (kind === 'builtin') return 'int*';
        if (kind === 'global') return this.globals.get(expression.varName)!.type;
        return ctx.types.get(expression.varName) ?? 'int';
      } else if (expression instanceof ASTStringLiteralExpression) {
        return 'char*';
      } else if (expression instanceof ASTAssignExpression) {
        return typeOf(ctx, expression.target);
      } else if (expression instanceof ASTArrayAccessExpression) {
        if (rowSizes(ctx, expression.array).length) return typeOf(ctx, expression.array);
        return elementType(typeOf(ctx, expression.array));
      } else if (expression instanceof ASTCallExpression) {
        return this.functionTypes.get(expression.funcName) ?? 'int';
      } else if (expression instanceof ASTBinaryExpression && (expression.operation === '+' || expression.operation === '-')) {
        const leftType = typeOf(ctx, expression.leftExpression);
        const rightType = typeOf(ctx, expression.rightExpression);
        if (isPointer(leftType) && !isPointer(rightType)) return leftType;
        if (isPointer(rightType) && !isPointer(leftType)) return rightType;
      }
      return 'int';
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
          ctx.curBlock().addInstruction(new SSALoadInstruction(value, address, 2));
          return value;
        }
        return ctx.curBlock().getVar(expression.varName, false);
      } else if (expression instanceof ASTNumberLiteralExpression) {
        return new SSALiteralNumberValue(expression.value, 'int');
      } else if (expression instanceof ASTStringLiteralExpression) {
        return materialize(ctx, new SSALiteralStringValue(expression.value));
      } else if (expression instanceof ASTAssignExpression) {
        const target = expression.target;
        if (target instanceof ASTArrayAccessExpression) {
          if (rowSizes(ctx, target.array).length) throw new Error(`Cannot assign to "${target.text}"`);
          const size = sizeOf(elementType(typeOf(ctx, target.array)));
          const address = elementAddress(ctx, target.array, target.offset, size);
          const value = materialize(ctx, evalExpression(ctx, expression.expression));
          ctx.curBlock().addInstruction(new SSAStoreInstruction(address, value, size));
          return value;
        }
        if (!(target instanceof ASTVarReference)) throw new Error(`Cannot assign to "${target.text}"`);
        const name = target.varName;
        const kind = resolveName(ctx, name);
        if (kind === 'global') {
          if (this.globals.get(name)!.isArray) throw new Error(`Cannot assign to global array "${name}"`);
          const value = materialize(ctx, evalExpression(ctx, expression.expression));
          const address = symbolAddress(ctx, GLOBAL_LABEL_PREFIX + name);
          ctx.curBlock().addInstruction(new SSAStoreInstruction(address, value, 2));
          return value;
        }
        const value = evalExpression(ctx, expression.expression);
        const dest = ctx.curBlock().getVar(name, true);
        ctx.curBlock().addInstruction(new SSAMoveInstruction(dest, value));
        return dest;
      } else if (expression instanceof ASTArrayAccessExpression) {
        const rows = rowSizes(ctx, expression.array);
        const size = sizeOf(elementType(typeOf(ctx, expression.array)));
        const address = elementAddress(ctx, expression.array, expression.offset, size * rows.reduce((a, b) => a * b, 1));
        if (rows.length) return address;
        const value = ctx.curBlock().getTmp(true);
        ctx.curBlock().addInstruction(new SSALoadInstruction(value, address, size));
        return value;
      } else if (expression instanceof ASTArrayLiteralExpression) {
        throw new Error('Array literals are only supported as array initializers');
      } else if (expression instanceof ASTBinaryExpression) {
        const operation = expression.operation;
        const leftType = typeOf(ctx, expression.leftExpression);
        const rightType = typeOf(ctx, expression.rightExpression);
        let left = evalExpression(ctx, expression.leftExpression);
        let right = evalExpression(ctx, expression.rightExpression);
        const zero = new SSALiteralNumberValue(0, 'int');
        if (operation === '+' || operation === '-') {
          if (isPointer(leftType) && !isPointer(rightType)) right = scale(ctx, right, sizeOf(elementType(leftType)));
          if (isPointer(rightType) && !isPointer(leftType)) left = scale(ctx, left, sizeOf(elementType(rightType)));
          const result = binary(ctx, left, right, operation);
          if (operation === '-' && isPointer(leftType) && isPointer(rightType)) {
            return binary(ctx, result, new SSALiteralNumberValue(sizeOf(elementType(leftType)), 'int'), '/');
          }
          return result;
        } else if (operation === '==') {
          return binary(ctx, binary(ctx, left, right, '-'), new SSALiteralNumberValue(1, 'int'), '<u');
        } else if (operation === '!=') {
          return binary(ctx, zero, binary(ctx, left, right, '-'), '<u');
        } else if (operation === '&&') {
          return binary(ctx, binary(ctx, zero, left, '<u'), binary(ctx, zero, right, '<u'), '&');
        } else if (operation === '||') {
          return binary(ctx, binary(ctx, zero, left, '<u'), binary(ctx, zero, right, '<u'), '|');
        }
        return binary(ctx, left, right, operation);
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
      } else if (externalStatement instanceof ASTFunctionDeclarationStatement) {
        this.functionTypes.set(externalStatement.id, externalStatement.type);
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

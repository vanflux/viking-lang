// Generated from viking.g4 by ANTLR 4.9.0-SNAPSHOT


import { ParseTreeVisitor } from "antlr4ts/tree/ParseTreeVisitor";

import { EntryContext } from "./vikingParser";
import { ExternalStmtContext } from "./vikingParser";
import { StmtContext } from "./vikingParser";
import { IfStmtContext } from "./vikingParser";
import { WhileStmtContext } from "./vikingParser";
import { RetStmtContext } from "./vikingParser";
import { StmtBlockContext } from "./vikingParser";
import { VarDeclStmtContext } from "./vikingParser";
import { ArrayDimContext } from "./vikingParser";
import { FnDeclStmtContext } from "./vikingParser";
import { TypeContext } from "./vikingParser";
import { ParenExprContext } from "./vikingParser";
import { ExprContext } from "./vikingParser";
import { AssignExprContext } from "./vikingParser";
import { OrExprContext } from "./vikingParser";
import { AndExprContext } from "./vikingParser";
import { EqExprContext } from "./vikingParser";
import { RelExprContext } from "./vikingParser";
import { AddExprContext } from "./vikingParser";
import { MulExprContext } from "./vikingParser";
import { UnaryExprContext } from "./vikingParser";
import { PostfixExprContext } from "./vikingParser";
import { TermExprContext } from "./vikingParser";
import { ArrayExprContext } from "./vikingParser";


/**
 * This interface defines a complete generic visitor for a parse tree produced
 * by `vikingParser`.
 *
 * @param <Result> The return type of the visit operation. Use `void` for
 * operations with no return type.
 */
export interface vikingVisitor<Result> extends ParseTreeVisitor<Result> {
	/**
	 * Visit a parse tree produced by `vikingParser.entry`.
	 * @param ctx the parse tree
	 * @return the visitor result
	 */
	visitEntry?: (ctx: EntryContext) => Result;

	/**
	 * Visit a parse tree produced by `vikingParser.externalStmt`.
	 * @param ctx the parse tree
	 * @return the visitor result
	 */
	visitExternalStmt?: (ctx: ExternalStmtContext) => Result;

	/**
	 * Visit a parse tree produced by `vikingParser.stmt`.
	 * @param ctx the parse tree
	 * @return the visitor result
	 */
	visitStmt?: (ctx: StmtContext) => Result;

	/**
	 * Visit a parse tree produced by `vikingParser.ifStmt`.
	 * @param ctx the parse tree
	 * @return the visitor result
	 */
	visitIfStmt?: (ctx: IfStmtContext) => Result;

	/**
	 * Visit a parse tree produced by `vikingParser.whileStmt`.
	 * @param ctx the parse tree
	 * @return the visitor result
	 */
	visitWhileStmt?: (ctx: WhileStmtContext) => Result;

	/**
	 * Visit a parse tree produced by `vikingParser.retStmt`.
	 * @param ctx the parse tree
	 * @return the visitor result
	 */
	visitRetStmt?: (ctx: RetStmtContext) => Result;

	/**
	 * Visit a parse tree produced by `vikingParser.stmtBlock`.
	 * @param ctx the parse tree
	 * @return the visitor result
	 */
	visitStmtBlock?: (ctx: StmtBlockContext) => Result;

	/**
	 * Visit a parse tree produced by `vikingParser.varDeclStmt`.
	 * @param ctx the parse tree
	 * @return the visitor result
	 */
	visitVarDeclStmt?: (ctx: VarDeclStmtContext) => Result;

	/**
	 * Visit a parse tree produced by `vikingParser.arrayDim`.
	 * @param ctx the parse tree
	 * @return the visitor result
	 */
	visitArrayDim?: (ctx: ArrayDimContext) => Result;

	/**
	 * Visit a parse tree produced by `vikingParser.fnDeclStmt`.
	 * @param ctx the parse tree
	 * @return the visitor result
	 */
	visitFnDeclStmt?: (ctx: FnDeclStmtContext) => Result;

	/**
	 * Visit a parse tree produced by `vikingParser.type`.
	 * @param ctx the parse tree
	 * @return the visitor result
	 */
	visitType?: (ctx: TypeContext) => Result;

	/**
	 * Visit a parse tree produced by `vikingParser.parenExpr`.
	 * @param ctx the parse tree
	 * @return the visitor result
	 */
	visitParenExpr?: (ctx: ParenExprContext) => Result;

	/**
	 * Visit a parse tree produced by `vikingParser.expr`.
	 * @param ctx the parse tree
	 * @return the visitor result
	 */
	visitExpr?: (ctx: ExprContext) => Result;

	/**
	 * Visit a parse tree produced by `vikingParser.assignExpr`.
	 * @param ctx the parse tree
	 * @return the visitor result
	 */
	visitAssignExpr?: (ctx: AssignExprContext) => Result;

	/**
	 * Visit a parse tree produced by `vikingParser.orExpr`.
	 * @param ctx the parse tree
	 * @return the visitor result
	 */
	visitOrExpr?: (ctx: OrExprContext) => Result;

	/**
	 * Visit a parse tree produced by `vikingParser.andExpr`.
	 * @param ctx the parse tree
	 * @return the visitor result
	 */
	visitAndExpr?: (ctx: AndExprContext) => Result;

	/**
	 * Visit a parse tree produced by `vikingParser.eqExpr`.
	 * @param ctx the parse tree
	 * @return the visitor result
	 */
	visitEqExpr?: (ctx: EqExprContext) => Result;

	/**
	 * Visit a parse tree produced by `vikingParser.relExpr`.
	 * @param ctx the parse tree
	 * @return the visitor result
	 */
	visitRelExpr?: (ctx: RelExprContext) => Result;

	/**
	 * Visit a parse tree produced by `vikingParser.addExpr`.
	 * @param ctx the parse tree
	 * @return the visitor result
	 */
	visitAddExpr?: (ctx: AddExprContext) => Result;

	/**
	 * Visit a parse tree produced by `vikingParser.mulExpr`.
	 * @param ctx the parse tree
	 * @return the visitor result
	 */
	visitMulExpr?: (ctx: MulExprContext) => Result;

	/**
	 * Visit a parse tree produced by `vikingParser.unaryExpr`.
	 * @param ctx the parse tree
	 * @return the visitor result
	 */
	visitUnaryExpr?: (ctx: UnaryExprContext) => Result;

	/**
	 * Visit a parse tree produced by `vikingParser.postfixExpr`.
	 * @param ctx the parse tree
	 * @return the visitor result
	 */
	visitPostfixExpr?: (ctx: PostfixExprContext) => Result;

	/**
	 * Visit a parse tree produced by `vikingParser.termExpr`.
	 * @param ctx the parse tree
	 * @return the visitor result
	 */
	visitTermExpr?: (ctx: TermExprContext) => Result;

	/**
	 * Visit a parse tree produced by `vikingParser.arrayExpr`.
	 * @param ctx the parse tree
	 * @return the visitor result
	 */
	visitArrayExpr?: (ctx: ArrayExprContext) => Result;
}


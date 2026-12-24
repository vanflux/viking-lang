// Generated from viking.g4 by ANTLR 4.9.0-SNAPSHOT


import { ATN } from "antlr4ts/atn/ATN";
import { ATNDeserializer } from "antlr4ts/atn/ATNDeserializer";
import { FailedPredicateException } from "antlr4ts/FailedPredicateException";
import { NotNull } from "antlr4ts/Decorators";
import { NoViableAltException } from "antlr4ts/NoViableAltException";
import { Override } from "antlr4ts/Decorators";
import { Parser } from "antlr4ts/Parser";
import { ParserRuleContext } from "antlr4ts/ParserRuleContext";
import { ParserATNSimulator } from "antlr4ts/atn/ParserATNSimulator";
import { ParseTreeListener } from "antlr4ts/tree/ParseTreeListener";
import { ParseTreeVisitor } from "antlr4ts/tree/ParseTreeVisitor";
import { RecognitionException } from "antlr4ts/RecognitionException";
import { RuleContext } from "antlr4ts/RuleContext";
//import { RuleVersion } from "antlr4ts/RuleVersion";
import { TerminalNode } from "antlr4ts/tree/TerminalNode";
import { Token } from "antlr4ts/Token";
import { TokenStream } from "antlr4ts/TokenStream";
import { Vocabulary } from "antlr4ts/Vocabulary";
import { VocabularyImpl } from "antlr4ts/VocabularyImpl";

import * as Utils from "antlr4ts/misc/Utils";

import { vikingListener } from "./vikingListener";
import { vikingVisitor } from "./vikingVisitor";


export class vikingParser extends Parser {
	public static readonly T__0 = 1;
	public static readonly T__1 = 2;
	public static readonly T__2 = 3;
	public static readonly T__3 = 4;
	public static readonly T__4 = 5;
	public static readonly T__5 = 6;
	public static readonly T__6 = 7;
	public static readonly T__7 = 8;
	public static readonly T__8 = 9;
	public static readonly T__9 = 10;
	public static readonly T__10 = 11;
	public static readonly T__11 = 12;
	public static readonly T__12 = 13;
	public static readonly T__13 = 14;
	public static readonly T__14 = 15;
	public static readonly T__15 = 16;
	public static readonly T__16 = 17;
	public static readonly T__17 = 18;
	public static readonly T__18 = 19;
	public static readonly T__19 = 20;
	public static readonly T__20 = 21;
	public static readonly T__21 = 22;
	public static readonly T__22 = 23;
	public static readonly T__23 = 24;
	public static readonly T__24 = 25;
	public static readonly T__25 = 26;
	public static readonly T__26 = 27;
	public static readonly T__27 = 28;
	public static readonly T__28 = 29;
	public static readonly T__29 = 30;
	public static readonly T__30 = 31;
	public static readonly TYPE = 32;
	public static readonly CHAR = 33;
	public static readonly STRING = 34;
	public static readonly ID = 35;
	public static readonly DIGITS = 36;
	public static readonly WS = 37;
	public static readonly RULE_entry = 0;
	public static readonly RULE_externalStmt = 1;
	public static readonly RULE_stmt = 2;
	public static readonly RULE_ifStmt = 3;
	public static readonly RULE_whileStmt = 4;
	public static readonly RULE_retStmt = 5;
	public static readonly RULE_stmtBlock = 6;
	public static readonly RULE_varDeclStmt = 7;
	public static readonly RULE_arrayDim = 8;
	public static readonly RULE_fnDeclStmt = 9;
	public static readonly RULE_type = 10;
	public static readonly RULE_parenExpr = 11;
	public static readonly RULE_expr = 12;
	public static readonly RULE_assignExpr = 13;
	public static readonly RULE_orExpr = 14;
	public static readonly RULE_andExpr = 15;
	public static readonly RULE_eqExpr = 16;
	public static readonly RULE_relExpr = 17;
	public static readonly RULE_addExpr = 18;
	public static readonly RULE_mulExpr = 19;
	public static readonly RULE_unaryExpr = 20;
	public static readonly RULE_postfixExpr = 21;
	public static readonly RULE_termExpr = 22;
	public static readonly RULE_arrayExpr = 23;
	// tslint:disable:no-trailing-whitespace
	public static readonly ruleNames: string[] = [
		"entry", "externalStmt", "stmt", "ifStmt", "whileStmt", "retStmt", "stmtBlock", 
		"varDeclStmt", "arrayDim", "fnDeclStmt", "type", "parenExpr", "expr", 
		"assignExpr", "orExpr", "andExpr", "eqExpr", "relExpr", "addExpr", "mulExpr", 
		"unaryExpr", "postfixExpr", "termExpr", "arrayExpr",
	];

	private static readonly _LITERAL_NAMES: Array<string | undefined> = [
		undefined, "';'", "'if'", "'else'", "'while'", "'return'", "'{'", "'}'", 
		"'='", "'['", "']'", "'('", "','", "')'", "'*'", "'+='", "'-='", "'*='", 
		"'/='", "'||'", "'&&'", "'=='", "'!='", "'<'", "'>'", "'+'", "'-'", "'/'", 
		"'++'", "'--'", "'true'", "'false'",
	];
	private static readonly _SYMBOLIC_NAMES: Array<string | undefined> = [
		undefined, undefined, undefined, undefined, undefined, undefined, undefined, 
		undefined, undefined, undefined, undefined, undefined, undefined, undefined, 
		undefined, undefined, undefined, undefined, undefined, undefined, undefined, 
		undefined, undefined, undefined, undefined, undefined, undefined, undefined, 
		undefined, undefined, undefined, undefined, "TYPE", "CHAR", "STRING", 
		"ID", "DIGITS", "WS",
	];
	public static readonly VOCABULARY: Vocabulary = new VocabularyImpl(vikingParser._LITERAL_NAMES, vikingParser._SYMBOLIC_NAMES, []);

	// @Override
	// @NotNull
	public get vocabulary(): Vocabulary {
		return vikingParser.VOCABULARY;
	}
	// tslint:enable:no-trailing-whitespace

	// @Override
	public get grammarFileName(): string { return "viking.g4"; }

	// @Override
	public get ruleNames(): string[] { return vikingParser.ruleNames; }

	// @Override
	public get serializedATN(): string { return vikingParser._serializedATN; }

	protected createFailedPredicateException(predicate?: string, message?: string): FailedPredicateException {
		return new FailedPredicateException(this, predicate, message);
	}

	constructor(input: TokenStream) {
		super(input);
		this._interp = new ParserATNSimulator(vikingParser._ATN, this);
	}
	// @RuleVersion(0)
	public entry(): EntryContext {
		let _localctx: EntryContext = new EntryContext(this._ctx, this.state);
		this.enterRule(_localctx, 0, vikingParser.RULE_entry);
		let _la: number;
		try {
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 49;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			do {
				{
				{
				this.state = 48;
				this.externalStmt();
				}
				}
				this.state = 51;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
			} while (_la === vikingParser.TYPE);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public externalStmt(): ExternalStmtContext {
		let _localctx: ExternalStmtContext = new ExternalStmtContext(this._ctx, this.state);
		this.enterRule(_localctx, 2, vikingParser.RULE_externalStmt);
		try {
			this.state = 55;
			this._errHandler.sync(this);
			switch ( this.interpreter.adaptivePredict(this._input, 1, this._ctx) ) {
			case 1:
				this.enterOuterAlt(_localctx, 1);
				{
				this.state = 53;
				this.varDeclStmt();
				}
				break;

			case 2:
				this.enterOuterAlt(_localctx, 2);
				{
				this.state = 54;
				this.fnDeclStmt();
				}
				break;
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public stmt(): StmtContext {
		let _localctx: StmtContext = new StmtContext(this._ctx, this.state);
		this.enterRule(_localctx, 4, vikingParser.RULE_stmt);
		try {
			this.state = 66;
			this._errHandler.sync(this);
			switch (this._input.LA(1)) {
			case vikingParser.TYPE:
				this.enterOuterAlt(_localctx, 1);
				{
				this.state = 57;
				this.varDeclStmt();
				}
				break;
			case vikingParser.T__1:
				this.enterOuterAlt(_localctx, 2);
				{
				this.state = 58;
				this.ifStmt();
				}
				break;
			case vikingParser.T__3:
				this.enterOuterAlt(_localctx, 3);
				{
				this.state = 59;
				this.whileStmt();
				}
				break;
			case vikingParser.T__4:
				this.enterOuterAlt(_localctx, 4);
				{
				this.state = 60;
				this.retStmt();
				}
				break;
			case vikingParser.T__5:
				this.enterOuterAlt(_localctx, 5);
				{
				this.state = 61;
				this.stmtBlock();
				}
				break;
			case vikingParser.T__8:
			case vikingParser.T__10:
			case vikingParser.T__13:
			case vikingParser.T__25:
			case vikingParser.T__27:
			case vikingParser.T__28:
			case vikingParser.T__29:
			case vikingParser.T__30:
			case vikingParser.CHAR:
			case vikingParser.STRING:
			case vikingParser.ID:
			case vikingParser.DIGITS:
				this.enterOuterAlt(_localctx, 6);
				{
				this.state = 62;
				this.expr();
				this.state = 63;
				this.match(vikingParser.T__0);
				}
				break;
			case vikingParser.T__0:
				this.enterOuterAlt(_localctx, 7);
				{
				this.state = 65;
				this.match(vikingParser.T__0);
				}
				break;
			default:
				throw new NoViableAltException(this);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public ifStmt(): IfStmtContext {
		let _localctx: IfStmtContext = new IfStmtContext(this._ctx, this.state);
		this.enterRule(_localctx, 6, vikingParser.RULE_ifStmt);
		try {
			this.state = 78;
			this._errHandler.sync(this);
			switch ( this.interpreter.adaptivePredict(this._input, 3, this._ctx) ) {
			case 1:
				this.enterOuterAlt(_localctx, 1);
				{
				this.state = 68;
				this.match(vikingParser.T__1);
				this.state = 69;
				this.parenExpr();
				this.state = 70;
				this.stmt();
				}
				break;

			case 2:
				this.enterOuterAlt(_localctx, 2);
				{
				this.state = 72;
				this.match(vikingParser.T__1);
				this.state = 73;
				this.parenExpr();
				this.state = 74;
				this.stmt();
				this.state = 75;
				this.match(vikingParser.T__2);
				this.state = 76;
				this.stmt();
				}
				break;
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public whileStmt(): WhileStmtContext {
		let _localctx: WhileStmtContext = new WhileStmtContext(this._ctx, this.state);
		this.enterRule(_localctx, 8, vikingParser.RULE_whileStmt);
		try {
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 80;
			this.match(vikingParser.T__3);
			this.state = 81;
			this.parenExpr();
			this.state = 82;
			this.stmt();
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public retStmt(): RetStmtContext {
		let _localctx: RetStmtContext = new RetStmtContext(this._ctx, this.state);
		this.enterRule(_localctx, 10, vikingParser.RULE_retStmt);
		try {
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 84;
			this.match(vikingParser.T__4);
			this.state = 85;
			this.expr();
			this.state = 86;
			this.match(vikingParser.T__0);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public stmtBlock(): StmtBlockContext {
		let _localctx: StmtBlockContext = new StmtBlockContext(this._ctx, this.state);
		this.enterRule(_localctx, 12, vikingParser.RULE_stmtBlock);
		let _la: number;
		try {
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 88;
			this.match(vikingParser.T__5);
			this.state = 92;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			while ((((_la) & ~0x1F) === 0 && ((1 << _la) & ((1 << vikingParser.T__0) | (1 << vikingParser.T__1) | (1 << vikingParser.T__3) | (1 << vikingParser.T__4) | (1 << vikingParser.T__5) | (1 << vikingParser.T__8) | (1 << vikingParser.T__10) | (1 << vikingParser.T__13) | (1 << vikingParser.T__25) | (1 << vikingParser.T__27) | (1 << vikingParser.T__28) | (1 << vikingParser.T__29) | (1 << vikingParser.T__30))) !== 0) || ((((_la - 32)) & ~0x1F) === 0 && ((1 << (_la - 32)) & ((1 << (vikingParser.TYPE - 32)) | (1 << (vikingParser.CHAR - 32)) | (1 << (vikingParser.STRING - 32)) | (1 << (vikingParser.ID - 32)) | (1 << (vikingParser.DIGITS - 32)))) !== 0)) {
				{
				{
				this.state = 89;
				this.stmt();
				}
				}
				this.state = 94;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
			}
			this.state = 95;
			this.match(vikingParser.T__6);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public varDeclStmt(): VarDeclStmtContext {
		let _localctx: VarDeclStmtContext = new VarDeclStmtContext(this._ctx, this.state);
		this.enterRule(_localctx, 14, vikingParser.RULE_varDeclStmt);
		let _la: number;
		try {
			this.state = 116;
			this._errHandler.sync(this);
			switch ( this.interpreter.adaptivePredict(this._input, 7, this._ctx) ) {
			case 1:
				this.enterOuterAlt(_localctx, 1);
				{
				this.state = 97;
				this.type();
				this.state = 98;
				this.match(vikingParser.ID);
				this.state = 99;
				this.match(vikingParser.T__7);
				this.state = 100;
				this.expr();
				this.state = 101;
				this.match(vikingParser.T__0);
				}
				break;

			case 2:
				this.enterOuterAlt(_localctx, 2);
				{
				this.state = 103;
				this.type();
				this.state = 104;
				this.match(vikingParser.ID);
				this.state = 106;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				do {
					{
					{
					this.state = 105;
					this.arrayDim();
					}
					}
					this.state = 108;
					this._errHandler.sync(this);
					_la = this._input.LA(1);
				} while (_la === vikingParser.T__8);
				this.state = 112;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				if (_la === vikingParser.T__7) {
					{
					this.state = 110;
					this.match(vikingParser.T__7);
					this.state = 111;
					this.arrayExpr();
					}
				}

				this.state = 114;
				this.match(vikingParser.T__0);
				}
				break;
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public arrayDim(): ArrayDimContext {
		let _localctx: ArrayDimContext = new ArrayDimContext(this._ctx, this.state);
		this.enterRule(_localctx, 16, vikingParser.RULE_arrayDim);
		let _la: number;
		try {
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 118;
			this.match(vikingParser.T__8);
			this.state = 120;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la === vikingParser.DIGITS) {
				{
				this.state = 119;
				this.match(vikingParser.DIGITS);
				}
			}

			this.state = 122;
			this.match(vikingParser.T__9);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public fnDeclStmt(): FnDeclStmtContext {
		let _localctx: FnDeclStmtContext = new FnDeclStmtContext(this._ctx, this.state);
		this.enterRule(_localctx, 18, vikingParser.RULE_fnDeclStmt);
		let _la: number;
		try {
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 124;
			this.type();
			this.state = 125;
			this.match(vikingParser.ID);
			this.state = 126;
			this.match(vikingParser.T__10);
			this.state = 138;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la === vikingParser.TYPE) {
				{
				this.state = 127;
				this.type();
				this.state = 128;
				this.match(vikingParser.ID);
				this.state = 135;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				while (_la === vikingParser.T__11) {
					{
					{
					this.state = 129;
					this.match(vikingParser.T__11);
					this.state = 130;
					this.type();
					this.state = 131;
					this.match(vikingParser.ID);
					}
					}
					this.state = 137;
					this._errHandler.sync(this);
					_la = this._input.LA(1);
				}
				}
			}

			this.state = 140;
			this.match(vikingParser.T__12);
			this.state = 141;
			this.stmt();
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public type(): TypeContext {
		let _localctx: TypeContext = new TypeContext(this._ctx, this.state);
		this.enterRule(_localctx, 20, vikingParser.RULE_type);
		let _la: number;
		try {
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 143;
			this.match(vikingParser.TYPE);
			this.state = 147;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			while (_la === vikingParser.T__13) {
				{
				{
				this.state = 144;
				this.match(vikingParser.T__13);
				}
				}
				this.state = 149;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public parenExpr(): ParenExprContext {
		let _localctx: ParenExprContext = new ParenExprContext(this._ctx, this.state);
		this.enterRule(_localctx, 22, vikingParser.RULE_parenExpr);
		try {
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 150;
			this.match(vikingParser.T__10);
			this.state = 151;
			this.expr();
			this.state = 152;
			this.match(vikingParser.T__12);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public expr(): ExprContext {
		let _localctx: ExprContext = new ExprContext(this._ctx, this.state);
		this.enterRule(_localctx, 24, vikingParser.RULE_expr);
		try {
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 154;
			this.assignExpr();
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public assignExpr(): AssignExprContext {
		let _localctx: AssignExprContext = new AssignExprContext(this._ctx, this.state);
		this.enterRule(_localctx, 26, vikingParser.RULE_assignExpr);
		let _la: number;
		try {
			this.state = 161;
			this._errHandler.sync(this);
			switch ( this.interpreter.adaptivePredict(this._input, 12, this._ctx) ) {
			case 1:
				this.enterOuterAlt(_localctx, 1);
				{
				this.state = 156;
				this.orExpr(0);
				}
				break;

			case 2:
				this.enterOuterAlt(_localctx, 2);
				{
				this.state = 157;
				this.unaryExpr();
				this.state = 158;
				_la = this._input.LA(1);
				if (!((((_la) & ~0x1F) === 0 && ((1 << _la) & ((1 << vikingParser.T__7) | (1 << vikingParser.T__14) | (1 << vikingParser.T__15) | (1 << vikingParser.T__16) | (1 << vikingParser.T__17))) !== 0))) {
				this._errHandler.recoverInline(this);
				} else {
					if (this._input.LA(1) === Token.EOF) {
						this.matchedEOF = true;
					}

					this._errHandler.reportMatch(this);
					this.consume();
				}
				this.state = 159;
				this.assignExpr();
				}
				break;
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}

	public orExpr(): OrExprContext;
	public orExpr(_p: number): OrExprContext;
	// @RuleVersion(0)
	public orExpr(_p?: number): OrExprContext {
		if (_p === undefined) {
			_p = 0;
		}

		let _parentctx: ParserRuleContext = this._ctx;
		let _parentState: number = this.state;
		let _localctx: OrExprContext = new OrExprContext(this._ctx, _parentState);
		let _prevctx: OrExprContext = _localctx;
		let _startState: number = 28;
		this.enterRecursionRule(_localctx, 28, vikingParser.RULE_orExpr, _p);
		try {
			let _alt: number;
			this.enterOuterAlt(_localctx, 1);
			{
			{
			this.state = 164;
			this.andExpr(0);
			}
			this._ctx._stop = this._input.tryLT(-1);
			this.state = 171;
			this._errHandler.sync(this);
			_alt = this.interpreter.adaptivePredict(this._input, 13, this._ctx);
			while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER) {
				if (_alt === 1) {
					if (this._parseListeners != null) {
						this.triggerExitRuleEvent();
					}
					_prevctx = _localctx;
					{
					{
					_localctx = new OrExprContext(_parentctx, _parentState);
					this.pushNewRecursionContext(_localctx, _startState, vikingParser.RULE_orExpr);
					this.state = 166;
					if (!(this.precpred(this._ctx, 1))) {
						throw this.createFailedPredicateException("this.precpred(this._ctx, 1)");
					}
					this.state = 167;
					this.match(vikingParser.T__18);
					this.state = 168;
					this.andExpr(0);
					}
					}
				}
				this.state = 173;
				this._errHandler.sync(this);
				_alt = this.interpreter.adaptivePredict(this._input, 13, this._ctx);
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.unrollRecursionContexts(_parentctx);
		}
		return _localctx;
	}

	public andExpr(): AndExprContext;
	public andExpr(_p: number): AndExprContext;
	// @RuleVersion(0)
	public andExpr(_p?: number): AndExprContext {
		if (_p === undefined) {
			_p = 0;
		}

		let _parentctx: ParserRuleContext = this._ctx;
		let _parentState: number = this.state;
		let _localctx: AndExprContext = new AndExprContext(this._ctx, _parentState);
		let _prevctx: AndExprContext = _localctx;
		let _startState: number = 30;
		this.enterRecursionRule(_localctx, 30, vikingParser.RULE_andExpr, _p);
		try {
			let _alt: number;
			this.enterOuterAlt(_localctx, 1);
			{
			{
			this.state = 175;
			this.eqExpr(0);
			}
			this._ctx._stop = this._input.tryLT(-1);
			this.state = 182;
			this._errHandler.sync(this);
			_alt = this.interpreter.adaptivePredict(this._input, 14, this._ctx);
			while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER) {
				if (_alt === 1) {
					if (this._parseListeners != null) {
						this.triggerExitRuleEvent();
					}
					_prevctx = _localctx;
					{
					{
					_localctx = new AndExprContext(_parentctx, _parentState);
					this.pushNewRecursionContext(_localctx, _startState, vikingParser.RULE_andExpr);
					this.state = 177;
					if (!(this.precpred(this._ctx, 1))) {
						throw this.createFailedPredicateException("this.precpred(this._ctx, 1)");
					}
					this.state = 178;
					this.match(vikingParser.T__19);
					this.state = 179;
					this.eqExpr(0);
					}
					}
				}
				this.state = 184;
				this._errHandler.sync(this);
				_alt = this.interpreter.adaptivePredict(this._input, 14, this._ctx);
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.unrollRecursionContexts(_parentctx);
		}
		return _localctx;
	}

	public eqExpr(): EqExprContext;
	public eqExpr(_p: number): EqExprContext;
	// @RuleVersion(0)
	public eqExpr(_p?: number): EqExprContext {
		if (_p === undefined) {
			_p = 0;
		}

		let _parentctx: ParserRuleContext = this._ctx;
		let _parentState: number = this.state;
		let _localctx: EqExprContext = new EqExprContext(this._ctx, _parentState);
		let _prevctx: EqExprContext = _localctx;
		let _startState: number = 32;
		this.enterRecursionRule(_localctx, 32, vikingParser.RULE_eqExpr, _p);
		let _la: number;
		try {
			let _alt: number;
			this.enterOuterAlt(_localctx, 1);
			{
			{
			this.state = 186;
			this.relExpr(0);
			}
			this._ctx._stop = this._input.tryLT(-1);
			this.state = 193;
			this._errHandler.sync(this);
			_alt = this.interpreter.adaptivePredict(this._input, 15, this._ctx);
			while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER) {
				if (_alt === 1) {
					if (this._parseListeners != null) {
						this.triggerExitRuleEvent();
					}
					_prevctx = _localctx;
					{
					{
					_localctx = new EqExprContext(_parentctx, _parentState);
					this.pushNewRecursionContext(_localctx, _startState, vikingParser.RULE_eqExpr);
					this.state = 188;
					if (!(this.precpred(this._ctx, 1))) {
						throw this.createFailedPredicateException("this.precpred(this._ctx, 1)");
					}
					this.state = 189;
					_la = this._input.LA(1);
					if (!(_la === vikingParser.T__20 || _la === vikingParser.T__21)) {
					this._errHandler.recoverInline(this);
					} else {
						if (this._input.LA(1) === Token.EOF) {
							this.matchedEOF = true;
						}

						this._errHandler.reportMatch(this);
						this.consume();
					}
					this.state = 190;
					this.relExpr(0);
					}
					}
				}
				this.state = 195;
				this._errHandler.sync(this);
				_alt = this.interpreter.adaptivePredict(this._input, 15, this._ctx);
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.unrollRecursionContexts(_parentctx);
		}
		return _localctx;
	}

	public relExpr(): RelExprContext;
	public relExpr(_p: number): RelExprContext;
	// @RuleVersion(0)
	public relExpr(_p?: number): RelExprContext {
		if (_p === undefined) {
			_p = 0;
		}

		let _parentctx: ParserRuleContext = this._ctx;
		let _parentState: number = this.state;
		let _localctx: RelExprContext = new RelExprContext(this._ctx, _parentState);
		let _prevctx: RelExprContext = _localctx;
		let _startState: number = 34;
		this.enterRecursionRule(_localctx, 34, vikingParser.RULE_relExpr, _p);
		let _la: number;
		try {
			let _alt: number;
			this.enterOuterAlt(_localctx, 1);
			{
			{
			this.state = 197;
			this.addExpr(0);
			}
			this._ctx._stop = this._input.tryLT(-1);
			this.state = 204;
			this._errHandler.sync(this);
			_alt = this.interpreter.adaptivePredict(this._input, 16, this._ctx);
			while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER) {
				if (_alt === 1) {
					if (this._parseListeners != null) {
						this.triggerExitRuleEvent();
					}
					_prevctx = _localctx;
					{
					{
					_localctx = new RelExprContext(_parentctx, _parentState);
					this.pushNewRecursionContext(_localctx, _startState, vikingParser.RULE_relExpr);
					this.state = 199;
					if (!(this.precpred(this._ctx, 1))) {
						throw this.createFailedPredicateException("this.precpred(this._ctx, 1)");
					}
					this.state = 200;
					_la = this._input.LA(1);
					if (!(_la === vikingParser.T__22 || _la === vikingParser.T__23)) {
					this._errHandler.recoverInline(this);
					} else {
						if (this._input.LA(1) === Token.EOF) {
							this.matchedEOF = true;
						}

						this._errHandler.reportMatch(this);
						this.consume();
					}
					this.state = 201;
					this.addExpr(0);
					}
					}
				}
				this.state = 206;
				this._errHandler.sync(this);
				_alt = this.interpreter.adaptivePredict(this._input, 16, this._ctx);
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.unrollRecursionContexts(_parentctx);
		}
		return _localctx;
	}

	public addExpr(): AddExprContext;
	public addExpr(_p: number): AddExprContext;
	// @RuleVersion(0)
	public addExpr(_p?: number): AddExprContext {
		if (_p === undefined) {
			_p = 0;
		}

		let _parentctx: ParserRuleContext = this._ctx;
		let _parentState: number = this.state;
		let _localctx: AddExprContext = new AddExprContext(this._ctx, _parentState);
		let _prevctx: AddExprContext = _localctx;
		let _startState: number = 36;
		this.enterRecursionRule(_localctx, 36, vikingParser.RULE_addExpr, _p);
		let _la: number;
		try {
			let _alt: number;
			this.enterOuterAlt(_localctx, 1);
			{
			{
			this.state = 208;
			this.mulExpr(0);
			}
			this._ctx._stop = this._input.tryLT(-1);
			this.state = 215;
			this._errHandler.sync(this);
			_alt = this.interpreter.adaptivePredict(this._input, 17, this._ctx);
			while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER) {
				if (_alt === 1) {
					if (this._parseListeners != null) {
						this.triggerExitRuleEvent();
					}
					_prevctx = _localctx;
					{
					{
					_localctx = new AddExprContext(_parentctx, _parentState);
					this.pushNewRecursionContext(_localctx, _startState, vikingParser.RULE_addExpr);
					this.state = 210;
					if (!(this.precpred(this._ctx, 1))) {
						throw this.createFailedPredicateException("this.precpred(this._ctx, 1)");
					}
					this.state = 211;
					_la = this._input.LA(1);
					if (!(_la === vikingParser.T__24 || _la === vikingParser.T__25)) {
					this._errHandler.recoverInline(this);
					} else {
						if (this._input.LA(1) === Token.EOF) {
							this.matchedEOF = true;
						}

						this._errHandler.reportMatch(this);
						this.consume();
					}
					this.state = 212;
					this.mulExpr(0);
					}
					}
				}
				this.state = 217;
				this._errHandler.sync(this);
				_alt = this.interpreter.adaptivePredict(this._input, 17, this._ctx);
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.unrollRecursionContexts(_parentctx);
		}
		return _localctx;
	}

	public mulExpr(): MulExprContext;
	public mulExpr(_p: number): MulExprContext;
	// @RuleVersion(0)
	public mulExpr(_p?: number): MulExprContext {
		if (_p === undefined) {
			_p = 0;
		}

		let _parentctx: ParserRuleContext = this._ctx;
		let _parentState: number = this.state;
		let _localctx: MulExprContext = new MulExprContext(this._ctx, _parentState);
		let _prevctx: MulExprContext = _localctx;
		let _startState: number = 38;
		this.enterRecursionRule(_localctx, 38, vikingParser.RULE_mulExpr, _p);
		let _la: number;
		try {
			let _alt: number;
			this.enterOuterAlt(_localctx, 1);
			{
			{
			this.state = 219;
			this.unaryExpr();
			}
			this._ctx._stop = this._input.tryLT(-1);
			this.state = 226;
			this._errHandler.sync(this);
			_alt = this.interpreter.adaptivePredict(this._input, 18, this._ctx);
			while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER) {
				if (_alt === 1) {
					if (this._parseListeners != null) {
						this.triggerExitRuleEvent();
					}
					_prevctx = _localctx;
					{
					{
					_localctx = new MulExprContext(_parentctx, _parentState);
					this.pushNewRecursionContext(_localctx, _startState, vikingParser.RULE_mulExpr);
					this.state = 221;
					if (!(this.precpred(this._ctx, 1))) {
						throw this.createFailedPredicateException("this.precpred(this._ctx, 1)");
					}
					this.state = 222;
					_la = this._input.LA(1);
					if (!(_la === vikingParser.T__13 || _la === vikingParser.T__26)) {
					this._errHandler.recoverInline(this);
					} else {
						if (this._input.LA(1) === Token.EOF) {
							this.matchedEOF = true;
						}

						this._errHandler.reportMatch(this);
						this.consume();
					}
					this.state = 223;
					this.unaryExpr();
					}
					}
				}
				this.state = 228;
				this._errHandler.sync(this);
				_alt = this.interpreter.adaptivePredict(this._input, 18, this._ctx);
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.unrollRecursionContexts(_parentctx);
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public unaryExpr(): UnaryExprContext {
		let _localctx: UnaryExprContext = new UnaryExprContext(this._ctx, this.state);
		this.enterRule(_localctx, 40, vikingParser.RULE_unaryExpr);
		let _la: number;
		try {
			this.state = 232;
			this._errHandler.sync(this);
			switch (this._input.LA(1)) {
			case vikingParser.T__8:
			case vikingParser.T__10:
			case vikingParser.T__29:
			case vikingParser.T__30:
			case vikingParser.CHAR:
			case vikingParser.STRING:
			case vikingParser.ID:
			case vikingParser.DIGITS:
				this.enterOuterAlt(_localctx, 1);
				{
				this.state = 229;
				this.postfixExpr(0);
				}
				break;
			case vikingParser.T__13:
			case vikingParser.T__25:
			case vikingParser.T__27:
			case vikingParser.T__28:
				this.enterOuterAlt(_localctx, 2);
				{
				this.state = 230;
				_la = this._input.LA(1);
				if (!((((_la) & ~0x1F) === 0 && ((1 << _la) & ((1 << vikingParser.T__13) | (1 << vikingParser.T__25) | (1 << vikingParser.T__27) | (1 << vikingParser.T__28))) !== 0))) {
				this._errHandler.recoverInline(this);
				} else {
					if (this._input.LA(1) === Token.EOF) {
						this.matchedEOF = true;
					}

					this._errHandler.reportMatch(this);
					this.consume();
				}
				this.state = 231;
				this.unaryExpr();
				}
				break;
			default:
				throw new NoViableAltException(this);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}

	public postfixExpr(): PostfixExprContext;
	public postfixExpr(_p: number): PostfixExprContext;
	// @RuleVersion(0)
	public postfixExpr(_p?: number): PostfixExprContext {
		if (_p === undefined) {
			_p = 0;
		}

		let _parentctx: ParserRuleContext = this._ctx;
		let _parentState: number = this.state;
		let _localctx: PostfixExprContext = new PostfixExprContext(this._ctx, _parentState);
		let _prevctx: PostfixExprContext = _localctx;
		let _startState: number = 42;
		this.enterRecursionRule(_localctx, 42, vikingParser.RULE_postfixExpr, _p);
		let _la: number;
		try {
			let _alt: number;
			this.enterOuterAlt(_localctx, 1);
			{
			{
			this.state = 235;
			this.termExpr();
			}
			this._ctx._stop = this._input.tryLT(-1);
			this.state = 246;
			this._errHandler.sync(this);
			_alt = this.interpreter.adaptivePredict(this._input, 21, this._ctx);
			while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER) {
				if (_alt === 1) {
					if (this._parseListeners != null) {
						this.triggerExitRuleEvent();
					}
					_prevctx = _localctx;
					{
					this.state = 244;
					this._errHandler.sync(this);
					switch ( this.interpreter.adaptivePredict(this._input, 20, this._ctx) ) {
					case 1:
						{
						_localctx = new PostfixExprContext(_parentctx, _parentState);
						this.pushNewRecursionContext(_localctx, _startState, vikingParser.RULE_postfixExpr);
						this.state = 237;
						if (!(this.precpred(this._ctx, 2))) {
							throw this.createFailedPredicateException("this.precpred(this._ctx, 2)");
						}
						this.state = 238;
						this.match(vikingParser.T__8);
						this.state = 239;
						this.expr();
						this.state = 240;
						this.match(vikingParser.T__9);
						}
						break;

					case 2:
						{
						_localctx = new PostfixExprContext(_parentctx, _parentState);
						this.pushNewRecursionContext(_localctx, _startState, vikingParser.RULE_postfixExpr);
						this.state = 242;
						if (!(this.precpred(this._ctx, 1))) {
							throw this.createFailedPredicateException("this.precpred(this._ctx, 1)");
						}
						this.state = 243;
						_la = this._input.LA(1);
						if (!(_la === vikingParser.T__27 || _la === vikingParser.T__28)) {
						this._errHandler.recoverInline(this);
						} else {
							if (this._input.LA(1) === Token.EOF) {
								this.matchedEOF = true;
							}

							this._errHandler.reportMatch(this);
							this.consume();
						}
						}
						break;
					}
					}
				}
				this.state = 248;
				this._errHandler.sync(this);
				_alt = this.interpreter.adaptivePredict(this._input, 21, this._ctx);
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.unrollRecursionContexts(_parentctx);
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public termExpr(): TermExprContext {
		let _localctx: TermExprContext = new TermExprContext(this._ctx, this.state);
		this.enterRule(_localctx, 44, vikingParser.RULE_termExpr);
		let _la: number;
		try {
			this.state = 270;
			this._errHandler.sync(this);
			switch ( this.interpreter.adaptivePredict(this._input, 24, this._ctx) ) {
			case 1:
				this.enterOuterAlt(_localctx, 1);
				{
				this.state = 249;
				this.match(vikingParser.ID);
				this.state = 250;
				this.match(vikingParser.T__10);
				this.state = 259;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				if (((((_la - 9)) & ~0x1F) === 0 && ((1 << (_la - 9)) & ((1 << (vikingParser.T__8 - 9)) | (1 << (vikingParser.T__10 - 9)) | (1 << (vikingParser.T__13 - 9)) | (1 << (vikingParser.T__25 - 9)) | (1 << (vikingParser.T__27 - 9)) | (1 << (vikingParser.T__28 - 9)) | (1 << (vikingParser.T__29 - 9)) | (1 << (vikingParser.T__30 - 9)) | (1 << (vikingParser.CHAR - 9)) | (1 << (vikingParser.STRING - 9)) | (1 << (vikingParser.ID - 9)) | (1 << (vikingParser.DIGITS - 9)))) !== 0)) {
					{
					this.state = 251;
					this.expr();
					this.state = 256;
					this._errHandler.sync(this);
					_la = this._input.LA(1);
					while (_la === vikingParser.T__11) {
						{
						{
						this.state = 252;
						this.match(vikingParser.T__11);
						this.state = 253;
						this.expr();
						}
						}
						this.state = 258;
						this._errHandler.sync(this);
						_la = this._input.LA(1);
					}
					}
				}

				this.state = 261;
				this.match(vikingParser.T__12);
				}
				break;

			case 2:
				this.enterOuterAlt(_localctx, 2);
				{
				this.state = 262;
				this.match(vikingParser.ID);
				}
				break;

			case 3:
				this.enterOuterAlt(_localctx, 3);
				{
				this.state = 263;
				this.match(vikingParser.DIGITS);
				}
				break;

			case 4:
				this.enterOuterAlt(_localctx, 4);
				{
				this.state = 264;
				this.match(vikingParser.CHAR);
				}
				break;

			case 5:
				this.enterOuterAlt(_localctx, 5);
				{
				this.state = 265;
				this.match(vikingParser.STRING);
				}
				break;

			case 6:
				this.enterOuterAlt(_localctx, 6);
				{
				this.state = 266;
				this.match(vikingParser.T__29);
				}
				break;

			case 7:
				this.enterOuterAlt(_localctx, 7);
				{
				this.state = 267;
				this.match(vikingParser.T__30);
				}
				break;

			case 8:
				this.enterOuterAlt(_localctx, 8);
				{
				this.state = 268;
				this.arrayExpr();
				}
				break;

			case 9:
				this.enterOuterAlt(_localctx, 9);
				{
				this.state = 269;
				this.parenExpr();
				}
				break;
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public arrayExpr(): ArrayExprContext {
		let _localctx: ArrayExprContext = new ArrayExprContext(this._ctx, this.state);
		this.enterRule(_localctx, 46, vikingParser.RULE_arrayExpr);
		let _la: number;
		try {
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 272;
			this.match(vikingParser.T__8);
			this.state = 273;
			this.expr();
			this.state = 278;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			while (_la === vikingParser.T__11) {
				{
				{
				this.state = 274;
				this.match(vikingParser.T__11);
				this.state = 275;
				this.expr();
				}
				}
				this.state = 280;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
			}
			this.state = 281;
			this.match(vikingParser.T__9);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}

	public sempred(_localctx: RuleContext, ruleIndex: number, predIndex: number): boolean {
		switch (ruleIndex) {
		case 14:
			return this.orExpr_sempred(_localctx as OrExprContext, predIndex);

		case 15:
			return this.andExpr_sempred(_localctx as AndExprContext, predIndex);

		case 16:
			return this.eqExpr_sempred(_localctx as EqExprContext, predIndex);

		case 17:
			return this.relExpr_sempred(_localctx as RelExprContext, predIndex);

		case 18:
			return this.addExpr_sempred(_localctx as AddExprContext, predIndex);

		case 19:
			return this.mulExpr_sempred(_localctx as MulExprContext, predIndex);

		case 21:
			return this.postfixExpr_sempred(_localctx as PostfixExprContext, predIndex);
		}
		return true;
	}
	private orExpr_sempred(_localctx: OrExprContext, predIndex: number): boolean {
		switch (predIndex) {
		case 0:
			return this.precpred(this._ctx, 1);
		}
		return true;
	}
	private andExpr_sempred(_localctx: AndExprContext, predIndex: number): boolean {
		switch (predIndex) {
		case 1:
			return this.precpred(this._ctx, 1);
		}
		return true;
	}
	private eqExpr_sempred(_localctx: EqExprContext, predIndex: number): boolean {
		switch (predIndex) {
		case 2:
			return this.precpred(this._ctx, 1);
		}
		return true;
	}
	private relExpr_sempred(_localctx: RelExprContext, predIndex: number): boolean {
		switch (predIndex) {
		case 3:
			return this.precpred(this._ctx, 1);
		}
		return true;
	}
	private addExpr_sempred(_localctx: AddExprContext, predIndex: number): boolean {
		switch (predIndex) {
		case 4:
			return this.precpred(this._ctx, 1);
		}
		return true;
	}
	private mulExpr_sempred(_localctx: MulExprContext, predIndex: number): boolean {
		switch (predIndex) {
		case 5:
			return this.precpred(this._ctx, 1);
		}
		return true;
	}
	private postfixExpr_sempred(_localctx: PostfixExprContext, predIndex: number): boolean {
		switch (predIndex) {
		case 6:
			return this.precpred(this._ctx, 2);

		case 7:
			return this.precpred(this._ctx, 1);
		}
		return true;
	}

	public static readonly _serializedATN: string =
		"\x03\uC91D\uCABA\u058D\uAFBA\u4F53\u0607\uEA8B\uC241\x03\'\u011E\x04\x02" +
		"\t\x02\x04\x03\t\x03\x04\x04\t\x04\x04\x05\t\x05\x04\x06\t\x06\x04\x07" +
		"\t\x07\x04\b\t\b\x04\t\t\t\x04\n\t\n\x04\v\t\v\x04\f\t\f\x04\r\t\r\x04" +
		"\x0E\t\x0E\x04\x0F\t\x0F\x04\x10\t\x10\x04\x11\t\x11\x04\x12\t\x12\x04" +
		"\x13\t\x13\x04\x14\t\x14\x04\x15\t\x15\x04\x16\t\x16\x04\x17\t\x17\x04" +
		"\x18\t\x18\x04\x19\t\x19\x03\x02\x06\x024\n\x02\r\x02\x0E\x025\x03\x03" +
		"\x03\x03\x05\x03:\n\x03\x03\x04\x03\x04\x03\x04\x03\x04\x03\x04\x03\x04" +
		"\x03\x04\x03\x04\x03\x04\x05\x04E\n\x04\x03\x05\x03\x05\x03\x05\x03\x05" +
		"\x03\x05\x03\x05\x03\x05\x03\x05\x03\x05\x03\x05\x05\x05Q\n\x05\x03\x06" +
		"\x03\x06\x03\x06\x03\x06\x03\x07\x03\x07\x03\x07\x03\x07\x03\b\x03\b\x07" +
		"\b]\n\b\f\b\x0E\b`\v\b\x03\b\x03\b\x03\t\x03\t\x03\t\x03\t\x03\t\x03\t" +
		"\x03\t\x03\t\x03\t\x06\tm\n\t\r\t\x0E\tn\x03\t\x03\t\x05\ts\n\t\x03\t" +
		"\x03\t\x05\tw\n\t\x03\n\x03\n\x05\n{\n\n\x03\n\x03\n\x03\v\x03\v\x03\v" +
		"\x03\v\x03\v\x03\v\x03\v\x03\v\x03\v\x07\v\x88\n\v\f\v\x0E\v\x8B\v\v\x05" +
		"\v\x8D\n\v\x03\v\x03\v\x03\v\x03\f\x03\f\x07\f\x94\n\f\f\f\x0E\f\x97\v" +
		"\f\x03\r\x03\r\x03\r\x03\r\x03\x0E\x03\x0E\x03\x0F\x03\x0F\x03\x0F\x03" +
		"\x0F\x03\x0F\x05\x0F\xA4\n\x0F\x03\x10\x03\x10\x03\x10\x03\x10\x03\x10" +
		"\x03\x10\x07\x10\xAC\n\x10\f\x10\x0E\x10\xAF\v\x10\x03\x11\x03\x11\x03" +
		"\x11\x03\x11\x03\x11\x03\x11\x07\x11\xB7\n\x11\f\x11\x0E\x11\xBA\v\x11" +
		"\x03\x12\x03\x12\x03\x12\x03\x12\x03\x12\x03\x12\x07\x12\xC2\n\x12\f\x12" +
		"\x0E\x12\xC5\v\x12\x03\x13\x03\x13\x03\x13\x03\x13\x03\x13\x03\x13\x07" +
		"\x13\xCD\n\x13\f\x13\x0E\x13\xD0\v\x13\x03\x14\x03\x14\x03\x14\x03\x14" +
		"\x03\x14\x03\x14\x07\x14\xD8\n\x14\f\x14\x0E\x14\xDB\v\x14\x03\x15\x03" +
		"\x15\x03\x15\x03\x15\x03\x15\x03\x15\x07\x15\xE3\n\x15\f\x15\x0E\x15\xE6" +
		"\v\x15\x03\x16\x03\x16\x03\x16\x05\x16\xEB\n\x16\x03\x17\x03\x17\x03\x17" +
		"\x03\x17\x03\x17\x03\x17\x03\x17\x03\x17\x03\x17\x03\x17\x07\x17\xF7\n" +
		"\x17\f\x17\x0E\x17\xFA\v\x17\x03\x18\x03\x18\x03\x18\x03\x18\x03\x18\x07" +
		"\x18\u0101\n\x18\f\x18\x0E\x18\u0104\v\x18\x05\x18\u0106\n\x18\x03\x18" +
		"\x03\x18\x03\x18\x03\x18\x03\x18\x03\x18\x03\x18\x03\x18\x03\x18\x05\x18" +
		"\u0111\n\x18\x03\x19\x03\x19\x03\x19\x03\x19\x07\x19\u0117\n\x19\f\x19" +
		"\x0E\x19\u011A\v\x19\x03\x19\x03\x19\x03\x19\x02\x02\t\x1E \"$&(,\x1A" +
		"\x02\x02\x04\x02\x06\x02\b\x02\n\x02\f\x02\x0E\x02\x10\x02\x12\x02\x14" +
		"\x02\x16\x02\x18\x02\x1A\x02\x1C\x02\x1E\x02 \x02\"\x02$\x02&\x02(\x02" +
		"*\x02,\x02.\x020\x02\x02\t\x04\x02\n\n\x11\x14\x03\x02\x17\x18\x03\x02" +
		"\x19\x1A\x03\x02\x1B\x1C\x04\x02\x10\x10\x1D\x1D\x05\x02\x10\x10\x1C\x1C" +
		"\x1E\x1F\x03\x02\x1E\x1F\x02\u012B\x023\x03\x02\x02\x02\x049\x03\x02\x02" +
		"\x02\x06D\x03\x02\x02\x02\bP\x03\x02\x02\x02\nR\x03\x02\x02\x02\fV\x03" +
		"\x02\x02\x02\x0EZ\x03\x02\x02\x02\x10v\x03\x02\x02\x02\x12x\x03\x02\x02" +
		"\x02\x14~\x03\x02\x02\x02\x16\x91\x03\x02\x02\x02\x18\x98\x03\x02\x02" +
		"\x02\x1A\x9C\x03\x02\x02\x02\x1C\xA3\x03\x02\x02\x02\x1E\xA5\x03\x02\x02" +
		"\x02 \xB0\x03\x02\x02\x02\"\xBB\x03\x02\x02\x02$\xC6\x03\x02\x02\x02&" +
		"\xD1\x03\x02\x02\x02(\xDC\x03\x02\x02\x02*\xEA\x03\x02\x02\x02,\xEC\x03" +
		"\x02\x02\x02.\u0110\x03\x02\x02\x020\u0112\x03\x02\x02\x0224\x05\x04\x03" +
		"\x0232\x03\x02\x02\x0245\x03\x02\x02\x0253\x03\x02\x02\x0256\x03\x02\x02" +
		"\x026\x03\x03\x02\x02\x027:\x05\x10\t\x028:\x05\x14\v\x0297\x03\x02\x02" +
		"\x0298\x03\x02\x02\x02:\x05\x03\x02\x02\x02;E\x05\x10\t\x02<E\x05\b\x05" +
		"\x02=E\x05\n\x06\x02>E\x05\f\x07\x02?E\x05\x0E\b\x02@A\x05\x1A\x0E\x02" +
		"AB\x07\x03\x02\x02BE\x03\x02\x02\x02CE\x07\x03\x02\x02D;\x03\x02\x02\x02" +
		"D<\x03\x02\x02\x02D=\x03\x02\x02\x02D>\x03\x02\x02\x02D?\x03\x02\x02\x02" +
		"D@\x03\x02\x02\x02DC\x03\x02\x02\x02E\x07\x03\x02\x02\x02FG\x07\x04\x02" +
		"\x02GH\x05\x18\r\x02HI\x05\x06\x04\x02IQ\x03\x02\x02\x02JK\x07\x04\x02" +
		"\x02KL\x05\x18\r\x02LM\x05\x06\x04\x02MN\x07\x05\x02\x02NO\x05\x06\x04" +
		"\x02OQ\x03\x02\x02\x02PF\x03\x02\x02\x02PJ\x03\x02\x02\x02Q\t\x03\x02" +
		"\x02\x02RS\x07\x06\x02\x02ST\x05\x18\r\x02TU\x05\x06\x04\x02U\v\x03\x02" +
		"\x02\x02VW\x07\x07\x02\x02WX\x05\x1A\x0E\x02XY\x07\x03\x02\x02Y\r\x03" +
		"\x02\x02\x02Z^\x07\b\x02\x02[]\x05\x06\x04\x02\\[\x03\x02\x02\x02]`\x03" +
		"\x02\x02\x02^\\\x03\x02\x02\x02^_\x03\x02\x02\x02_a\x03\x02\x02\x02`^" +
		"\x03\x02\x02\x02ab\x07\t\x02\x02b\x0F\x03\x02\x02\x02cd\x05\x16\f\x02" +
		"de\x07%\x02\x02ef\x07\n\x02\x02fg\x05\x1A\x0E\x02gh\x07\x03\x02\x02hw" +
		"\x03\x02\x02\x02ij\x05\x16\f\x02jl\x07%\x02\x02km\x05\x12\n\x02lk\x03" +
		"\x02\x02\x02mn\x03\x02\x02\x02nl\x03\x02\x02\x02no\x03\x02\x02\x02or\x03" +
		"\x02\x02\x02pq\x07\n\x02\x02qs\x050\x19\x02rp\x03\x02\x02\x02rs\x03\x02" +
		"\x02\x02st\x03\x02\x02\x02tu\x07\x03\x02\x02uw\x03\x02\x02\x02vc\x03\x02" +
		"\x02\x02vi\x03\x02\x02\x02w\x11\x03\x02\x02\x02xz\x07\v\x02\x02y{\x07" +
		"&\x02\x02zy\x03\x02\x02\x02z{\x03\x02\x02\x02{|\x03\x02\x02\x02|}\x07" +
		"\f\x02\x02}\x13\x03\x02\x02\x02~\x7F\x05\x16\f\x02\x7F\x80\x07%\x02\x02" +
		"\x80\x8C\x07\r\x02\x02\x81\x82\x05\x16\f\x02\x82\x89\x07%\x02\x02\x83" +
		"\x84\x07\x0E\x02\x02\x84\x85\x05\x16\f\x02\x85\x86\x07%\x02\x02\x86\x88" +
		"\x03\x02\x02\x02\x87\x83\x03\x02\x02\x02\x88\x8B\x03\x02\x02\x02\x89\x87" +
		"\x03\x02\x02\x02\x89\x8A\x03\x02\x02\x02\x8A\x8D\x03\x02\x02\x02\x8B\x89" +
		"\x03\x02\x02\x02\x8C\x81\x03\x02\x02\x02\x8C\x8D\x03\x02\x02\x02\x8D\x8E" +
		"\x03\x02\x02\x02\x8E\x8F\x07\x0F\x02\x02\x8F\x90\x05\x06\x04\x02\x90\x15" +
		"\x03\x02\x02\x02\x91\x95\x07\"\x02\x02\x92\x94\x07\x10\x02\x02\x93\x92" +
		"\x03\x02\x02\x02\x94\x97\x03\x02\x02\x02\x95\x93\x03\x02\x02\x02\x95\x96" +
		"\x03\x02\x02\x02\x96\x17\x03\x02\x02\x02\x97\x95\x03\x02\x02\x02\x98\x99" +
		"\x07\r\x02\x02\x99\x9A\x05\x1A\x0E\x02\x9A\x9B\x07\x0F\x02\x02\x9B\x19" +
		"\x03\x02\x02\x02\x9C\x9D\x05\x1C\x0F\x02\x9D\x1B\x03\x02\x02\x02\x9E\xA4" +
		"\x05\x1E\x10\x02\x9F\xA0\x05*\x16\x02\xA0\xA1\t\x02\x02\x02\xA1\xA2\x05" +
		"\x1C\x0F\x02\xA2\xA4\x03\x02\x02\x02\xA3\x9E\x03\x02\x02\x02\xA3\x9F\x03" +
		"\x02\x02\x02\xA4\x1D\x03\x02\x02\x02\xA5\xA6\b\x10\x01\x02\xA6\xA7\x05" +
		" \x11\x02\xA7\xAD\x03\x02\x02\x02\xA8\xA9\f\x03\x02\x02\xA9\xAA\x07\x15" +
		"\x02\x02\xAA\xAC\x05 \x11\x02\xAB\xA8\x03\x02\x02\x02\xAC\xAF\x03\x02" +
		"\x02\x02\xAD\xAB\x03\x02\x02\x02\xAD\xAE\x03\x02\x02\x02\xAE\x1F\x03\x02" +
		"\x02\x02\xAF\xAD\x03\x02\x02\x02\xB0\xB1\b\x11\x01\x02\xB1\xB2\x05\"\x12" +
		"\x02\xB2\xB8\x03\x02\x02\x02\xB3\xB4\f\x03\x02\x02\xB4\xB5\x07\x16\x02" +
		"\x02\xB5\xB7\x05\"\x12\x02\xB6\xB3\x03\x02\x02\x02\xB7\xBA\x03\x02\x02" +
		"\x02\xB8\xB6\x03\x02\x02\x02\xB8\xB9\x03\x02\x02\x02\xB9!\x03\x02\x02" +
		"\x02\xBA\xB8\x03\x02\x02\x02\xBB\xBC\b\x12\x01\x02\xBC\xBD\x05$\x13\x02" +
		"\xBD\xC3\x03\x02\x02\x02\xBE\xBF\f\x03\x02\x02\xBF\xC0\t\x03\x02\x02\xC0" +
		"\xC2\x05$\x13\x02\xC1\xBE\x03\x02\x02\x02\xC2\xC5\x03\x02\x02\x02\xC3" +
		"\xC1\x03\x02\x02\x02\xC3\xC4\x03\x02\x02\x02\xC4#\x03\x02\x02\x02\xC5" +
		"\xC3\x03\x02\x02\x02\xC6\xC7\b\x13\x01\x02\xC7\xC8\x05&\x14\x02\xC8\xCE" +
		"\x03\x02\x02\x02\xC9\xCA\f\x03\x02\x02\xCA\xCB\t\x04\x02\x02\xCB\xCD\x05" +
		"&\x14\x02\xCC\xC9\x03\x02\x02\x02\xCD\xD0\x03\x02\x02\x02\xCE\xCC\x03" +
		"\x02\x02\x02\xCE\xCF\x03\x02\x02\x02\xCF%\x03\x02\x02\x02\xD0\xCE\x03" +
		"\x02\x02\x02\xD1\xD2\b\x14\x01\x02\xD2\xD3\x05(\x15\x02\xD3\xD9\x03\x02" +
		"\x02\x02\xD4\xD5\f\x03\x02\x02\xD5\xD6\t\x05\x02\x02\xD6\xD8\x05(\x15" +
		"\x02\xD7\xD4\x03\x02\x02\x02\xD8\xDB\x03\x02\x02\x02\xD9\xD7\x03\x02\x02" +
		"\x02\xD9\xDA\x03\x02\x02\x02\xDA\'\x03\x02\x02\x02\xDB\xD9\x03\x02\x02" +
		"\x02\xDC\xDD\b\x15\x01\x02\xDD\xDE\x05*\x16\x02\xDE\xE4\x03\x02\x02\x02" +
		"\xDF\xE0\f\x03\x02\x02\xE0\xE1\t\x06\x02\x02\xE1\xE3\x05*\x16\x02\xE2" +
		"\xDF\x03\x02\x02\x02\xE3\xE6\x03\x02\x02\x02\xE4\xE2\x03\x02\x02\x02\xE4" +
		"\xE5\x03\x02\x02\x02\xE5)\x03\x02\x02\x02\xE6\xE4\x03\x02\x02\x02\xE7" +
		"\xEB\x05,\x17\x02\xE8\xE9\t\x07\x02\x02\xE9\xEB\x05*\x16\x02\xEA\xE7\x03" +
		"\x02\x02\x02\xEA\xE8\x03\x02\x02\x02\xEB+\x03\x02\x02\x02\xEC\xED\b\x17" +
		"\x01\x02\xED\xEE\x05.\x18\x02\xEE\xF8\x03\x02\x02\x02\xEF\xF0\f\x04\x02" +
		"\x02\xF0\xF1\x07\v\x02\x02\xF1\xF2\x05\x1A\x0E\x02\xF2\xF3\x07\f\x02\x02" +
		"\xF3\xF7\x03\x02\x02\x02\xF4\xF5\f\x03\x02\x02\xF5\xF7\t\b\x02\x02\xF6" +
		"\xEF\x03\x02\x02\x02\xF6\xF4\x03\x02\x02\x02\xF7\xFA\x03\x02\x02\x02\xF8" +
		"\xF6\x03\x02\x02\x02\xF8\xF9\x03\x02\x02\x02\xF9-\x03\x02\x02\x02\xFA" +
		"\xF8\x03\x02\x02\x02\xFB\xFC\x07%\x02\x02\xFC\u0105\x07\r\x02\x02\xFD" +
		"\u0102\x05\x1A\x0E\x02\xFE\xFF\x07\x0E\x02\x02\xFF\u0101\x05\x1A\x0E\x02" +
		"\u0100\xFE\x03\x02\x02\x02\u0101\u0104\x03\x02\x02\x02\u0102\u0100\x03" +
		"\x02\x02\x02\u0102\u0103\x03\x02\x02\x02\u0103\u0106\x03\x02\x02\x02\u0104" +
		"\u0102\x03\x02\x02\x02\u0105\xFD\x03\x02\x02\x02\u0105\u0106\x03\x02\x02" +
		"\x02\u0106\u0107\x03\x02\x02\x02\u0107\u0111\x07\x0F\x02\x02\u0108\u0111" +
		"\x07%\x02\x02\u0109\u0111\x07&\x02\x02\u010A\u0111\x07#\x02\x02\u010B" +
		"\u0111\x07$\x02\x02\u010C\u0111\x07 \x02\x02\u010D\u0111\x07!\x02\x02" +
		"\u010E\u0111\x050\x19\x02\u010F\u0111\x05\x18\r\x02\u0110\xFB\x03\x02" +
		"\x02\x02\u0110\u0108\x03\x02\x02\x02\u0110\u0109\x03\x02\x02\x02\u0110" +
		"\u010A\x03\x02\x02\x02\u0110\u010B\x03\x02\x02\x02\u0110\u010C\x03\x02" +
		"\x02\x02\u0110\u010D\x03\x02\x02\x02\u0110\u010E\x03\x02\x02\x02\u0110" +
		"\u010F\x03\x02\x02\x02\u0111/\x03\x02\x02\x02\u0112\u0113\x07\v\x02\x02" +
		"\u0113\u0118\x05\x1A\x0E\x02\u0114\u0115\x07\x0E\x02\x02\u0115\u0117\x05" +
		"\x1A\x0E\x02\u0116\u0114\x03\x02\x02\x02\u0117\u011A\x03\x02\x02\x02\u0118" +
		"\u0116\x03\x02\x02\x02\u0118\u0119\x03\x02\x02\x02\u0119\u011B\x03\x02" +
		"\x02\x02\u011A\u0118\x03\x02\x02\x02\u011B\u011C\x07\f\x02\x02\u011C1" +
		"\x03\x02\x02\x02\x1C59DP^nrvz\x89\x8C\x95\xA3\xAD\xB8\xC3\xCE\xD9\xE4" +
		"\xEA\xF6\xF8\u0102\u0105\u0110\u0118";
	public static __ATN: ATN;
	public static get _ATN(): ATN {
		if (!vikingParser.__ATN) {
			vikingParser.__ATN = new ATNDeserializer().deserialize(Utils.toCharArray(vikingParser._serializedATN));
		}

		return vikingParser.__ATN;
	}

}

export class EntryContext extends ParserRuleContext {
	public externalStmt(): ExternalStmtContext[];
	public externalStmt(i: number): ExternalStmtContext;
	public externalStmt(i?: number): ExternalStmtContext | ExternalStmtContext[] {
		if (i === undefined) {
			return this.getRuleContexts(ExternalStmtContext);
		} else {
			return this.getRuleContext(i, ExternalStmtContext);
		}
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	// @Override
	public get ruleIndex(): number { return vikingParser.RULE_entry; }
	// @Override
	public enterRule(listener: vikingListener): void {
		if (listener.enterEntry) {
			listener.enterEntry(this);
		}
	}
	// @Override
	public exitRule(listener: vikingListener): void {
		if (listener.exitEntry) {
			listener.exitEntry(this);
		}
	}
	// @Override
	public accept<Result>(visitor: vikingVisitor<Result>): Result {
		if (visitor.visitEntry) {
			return visitor.visitEntry(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class ExternalStmtContext extends ParserRuleContext {
	public varDeclStmt(): VarDeclStmtContext | undefined {
		return this.tryGetRuleContext(0, VarDeclStmtContext);
	}
	public fnDeclStmt(): FnDeclStmtContext | undefined {
		return this.tryGetRuleContext(0, FnDeclStmtContext);
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	// @Override
	public get ruleIndex(): number { return vikingParser.RULE_externalStmt; }
	// @Override
	public enterRule(listener: vikingListener): void {
		if (listener.enterExternalStmt) {
			listener.enterExternalStmt(this);
		}
	}
	// @Override
	public exitRule(listener: vikingListener): void {
		if (listener.exitExternalStmt) {
			listener.exitExternalStmt(this);
		}
	}
	// @Override
	public accept<Result>(visitor: vikingVisitor<Result>): Result {
		if (visitor.visitExternalStmt) {
			return visitor.visitExternalStmt(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class StmtContext extends ParserRuleContext {
	public varDeclStmt(): VarDeclStmtContext | undefined {
		return this.tryGetRuleContext(0, VarDeclStmtContext);
	}
	public ifStmt(): IfStmtContext | undefined {
		return this.tryGetRuleContext(0, IfStmtContext);
	}
	public whileStmt(): WhileStmtContext | undefined {
		return this.tryGetRuleContext(0, WhileStmtContext);
	}
	public retStmt(): RetStmtContext | undefined {
		return this.tryGetRuleContext(0, RetStmtContext);
	}
	public stmtBlock(): StmtBlockContext | undefined {
		return this.tryGetRuleContext(0, StmtBlockContext);
	}
	public expr(): ExprContext | undefined {
		return this.tryGetRuleContext(0, ExprContext);
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	// @Override
	public get ruleIndex(): number { return vikingParser.RULE_stmt; }
	// @Override
	public enterRule(listener: vikingListener): void {
		if (listener.enterStmt) {
			listener.enterStmt(this);
		}
	}
	// @Override
	public exitRule(listener: vikingListener): void {
		if (listener.exitStmt) {
			listener.exitStmt(this);
		}
	}
	// @Override
	public accept<Result>(visitor: vikingVisitor<Result>): Result {
		if (visitor.visitStmt) {
			return visitor.visitStmt(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class IfStmtContext extends ParserRuleContext {
	public parenExpr(): ParenExprContext {
		return this.getRuleContext(0, ParenExprContext);
	}
	public stmt(): StmtContext[];
	public stmt(i: number): StmtContext;
	public stmt(i?: number): StmtContext | StmtContext[] {
		if (i === undefined) {
			return this.getRuleContexts(StmtContext);
		} else {
			return this.getRuleContext(i, StmtContext);
		}
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	// @Override
	public get ruleIndex(): number { return vikingParser.RULE_ifStmt; }
	// @Override
	public enterRule(listener: vikingListener): void {
		if (listener.enterIfStmt) {
			listener.enterIfStmt(this);
		}
	}
	// @Override
	public exitRule(listener: vikingListener): void {
		if (listener.exitIfStmt) {
			listener.exitIfStmt(this);
		}
	}
	// @Override
	public accept<Result>(visitor: vikingVisitor<Result>): Result {
		if (visitor.visitIfStmt) {
			return visitor.visitIfStmt(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class WhileStmtContext extends ParserRuleContext {
	public parenExpr(): ParenExprContext {
		return this.getRuleContext(0, ParenExprContext);
	}
	public stmt(): StmtContext {
		return this.getRuleContext(0, StmtContext);
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	// @Override
	public get ruleIndex(): number { return vikingParser.RULE_whileStmt; }
	// @Override
	public enterRule(listener: vikingListener): void {
		if (listener.enterWhileStmt) {
			listener.enterWhileStmt(this);
		}
	}
	// @Override
	public exitRule(listener: vikingListener): void {
		if (listener.exitWhileStmt) {
			listener.exitWhileStmt(this);
		}
	}
	// @Override
	public accept<Result>(visitor: vikingVisitor<Result>): Result {
		if (visitor.visitWhileStmt) {
			return visitor.visitWhileStmt(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class RetStmtContext extends ParserRuleContext {
	public expr(): ExprContext {
		return this.getRuleContext(0, ExprContext);
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	// @Override
	public get ruleIndex(): number { return vikingParser.RULE_retStmt; }
	// @Override
	public enterRule(listener: vikingListener): void {
		if (listener.enterRetStmt) {
			listener.enterRetStmt(this);
		}
	}
	// @Override
	public exitRule(listener: vikingListener): void {
		if (listener.exitRetStmt) {
			listener.exitRetStmt(this);
		}
	}
	// @Override
	public accept<Result>(visitor: vikingVisitor<Result>): Result {
		if (visitor.visitRetStmt) {
			return visitor.visitRetStmt(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class StmtBlockContext extends ParserRuleContext {
	public stmt(): StmtContext[];
	public stmt(i: number): StmtContext;
	public stmt(i?: number): StmtContext | StmtContext[] {
		if (i === undefined) {
			return this.getRuleContexts(StmtContext);
		} else {
			return this.getRuleContext(i, StmtContext);
		}
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	// @Override
	public get ruleIndex(): number { return vikingParser.RULE_stmtBlock; }
	// @Override
	public enterRule(listener: vikingListener): void {
		if (listener.enterStmtBlock) {
			listener.enterStmtBlock(this);
		}
	}
	// @Override
	public exitRule(listener: vikingListener): void {
		if (listener.exitStmtBlock) {
			listener.exitStmtBlock(this);
		}
	}
	// @Override
	public accept<Result>(visitor: vikingVisitor<Result>): Result {
		if (visitor.visitStmtBlock) {
			return visitor.visitStmtBlock(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class VarDeclStmtContext extends ParserRuleContext {
	public type(): TypeContext {
		return this.getRuleContext(0, TypeContext);
	}
	public ID(): TerminalNode { return this.getToken(vikingParser.ID, 0); }
	public expr(): ExprContext | undefined {
		return this.tryGetRuleContext(0, ExprContext);
	}
	public arrayDim(): ArrayDimContext[];
	public arrayDim(i: number): ArrayDimContext;
	public arrayDim(i?: number): ArrayDimContext | ArrayDimContext[] {
		if (i === undefined) {
			return this.getRuleContexts(ArrayDimContext);
		} else {
			return this.getRuleContext(i, ArrayDimContext);
		}
	}
	public arrayExpr(): ArrayExprContext | undefined {
		return this.tryGetRuleContext(0, ArrayExprContext);
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	// @Override
	public get ruleIndex(): number { return vikingParser.RULE_varDeclStmt; }
	// @Override
	public enterRule(listener: vikingListener): void {
		if (listener.enterVarDeclStmt) {
			listener.enterVarDeclStmt(this);
		}
	}
	// @Override
	public exitRule(listener: vikingListener): void {
		if (listener.exitVarDeclStmt) {
			listener.exitVarDeclStmt(this);
		}
	}
	// @Override
	public accept<Result>(visitor: vikingVisitor<Result>): Result {
		if (visitor.visitVarDeclStmt) {
			return visitor.visitVarDeclStmt(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class ArrayDimContext extends ParserRuleContext {
	public DIGITS(): TerminalNode | undefined { return this.tryGetToken(vikingParser.DIGITS, 0); }
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	// @Override
	public get ruleIndex(): number { return vikingParser.RULE_arrayDim; }
	// @Override
	public enterRule(listener: vikingListener): void {
		if (listener.enterArrayDim) {
			listener.enterArrayDim(this);
		}
	}
	// @Override
	public exitRule(listener: vikingListener): void {
		if (listener.exitArrayDim) {
			listener.exitArrayDim(this);
		}
	}
	// @Override
	public accept<Result>(visitor: vikingVisitor<Result>): Result {
		if (visitor.visitArrayDim) {
			return visitor.visitArrayDim(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class FnDeclStmtContext extends ParserRuleContext {
	public type(): TypeContext[];
	public type(i: number): TypeContext;
	public type(i?: number): TypeContext | TypeContext[] {
		if (i === undefined) {
			return this.getRuleContexts(TypeContext);
		} else {
			return this.getRuleContext(i, TypeContext);
		}
	}
	public ID(): TerminalNode[];
	public ID(i: number): TerminalNode;
	public ID(i?: number): TerminalNode | TerminalNode[] {
		if (i === undefined) {
			return this.getTokens(vikingParser.ID);
		} else {
			return this.getToken(vikingParser.ID, i);
		}
	}
	public stmt(): StmtContext {
		return this.getRuleContext(0, StmtContext);
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	// @Override
	public get ruleIndex(): number { return vikingParser.RULE_fnDeclStmt; }
	// @Override
	public enterRule(listener: vikingListener): void {
		if (listener.enterFnDeclStmt) {
			listener.enterFnDeclStmt(this);
		}
	}
	// @Override
	public exitRule(listener: vikingListener): void {
		if (listener.exitFnDeclStmt) {
			listener.exitFnDeclStmt(this);
		}
	}
	// @Override
	public accept<Result>(visitor: vikingVisitor<Result>): Result {
		if (visitor.visitFnDeclStmt) {
			return visitor.visitFnDeclStmt(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class TypeContext extends ParserRuleContext {
	public TYPE(): TerminalNode { return this.getToken(vikingParser.TYPE, 0); }
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	// @Override
	public get ruleIndex(): number { return vikingParser.RULE_type; }
	// @Override
	public enterRule(listener: vikingListener): void {
		if (listener.enterType) {
			listener.enterType(this);
		}
	}
	// @Override
	public exitRule(listener: vikingListener): void {
		if (listener.exitType) {
			listener.exitType(this);
		}
	}
	// @Override
	public accept<Result>(visitor: vikingVisitor<Result>): Result {
		if (visitor.visitType) {
			return visitor.visitType(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class ParenExprContext extends ParserRuleContext {
	public expr(): ExprContext {
		return this.getRuleContext(0, ExprContext);
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	// @Override
	public get ruleIndex(): number { return vikingParser.RULE_parenExpr; }
	// @Override
	public enterRule(listener: vikingListener): void {
		if (listener.enterParenExpr) {
			listener.enterParenExpr(this);
		}
	}
	// @Override
	public exitRule(listener: vikingListener): void {
		if (listener.exitParenExpr) {
			listener.exitParenExpr(this);
		}
	}
	// @Override
	public accept<Result>(visitor: vikingVisitor<Result>): Result {
		if (visitor.visitParenExpr) {
			return visitor.visitParenExpr(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class ExprContext extends ParserRuleContext {
	public assignExpr(): AssignExprContext {
		return this.getRuleContext(0, AssignExprContext);
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	// @Override
	public get ruleIndex(): number { return vikingParser.RULE_expr; }
	// @Override
	public enterRule(listener: vikingListener): void {
		if (listener.enterExpr) {
			listener.enterExpr(this);
		}
	}
	// @Override
	public exitRule(listener: vikingListener): void {
		if (listener.exitExpr) {
			listener.exitExpr(this);
		}
	}
	// @Override
	public accept<Result>(visitor: vikingVisitor<Result>): Result {
		if (visitor.visitExpr) {
			return visitor.visitExpr(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class AssignExprContext extends ParserRuleContext {
	public orExpr(): OrExprContext | undefined {
		return this.tryGetRuleContext(0, OrExprContext);
	}
	public unaryExpr(): UnaryExprContext | undefined {
		return this.tryGetRuleContext(0, UnaryExprContext);
	}
	public assignExpr(): AssignExprContext | undefined {
		return this.tryGetRuleContext(0, AssignExprContext);
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	// @Override
	public get ruleIndex(): number { return vikingParser.RULE_assignExpr; }
	// @Override
	public enterRule(listener: vikingListener): void {
		if (listener.enterAssignExpr) {
			listener.enterAssignExpr(this);
		}
	}
	// @Override
	public exitRule(listener: vikingListener): void {
		if (listener.exitAssignExpr) {
			listener.exitAssignExpr(this);
		}
	}
	// @Override
	public accept<Result>(visitor: vikingVisitor<Result>): Result {
		if (visitor.visitAssignExpr) {
			return visitor.visitAssignExpr(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class OrExprContext extends ParserRuleContext {
	public andExpr(): AndExprContext {
		return this.getRuleContext(0, AndExprContext);
	}
	public orExpr(): OrExprContext | undefined {
		return this.tryGetRuleContext(0, OrExprContext);
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	// @Override
	public get ruleIndex(): number { return vikingParser.RULE_orExpr; }
	// @Override
	public enterRule(listener: vikingListener): void {
		if (listener.enterOrExpr) {
			listener.enterOrExpr(this);
		}
	}
	// @Override
	public exitRule(listener: vikingListener): void {
		if (listener.exitOrExpr) {
			listener.exitOrExpr(this);
		}
	}
	// @Override
	public accept<Result>(visitor: vikingVisitor<Result>): Result {
		if (visitor.visitOrExpr) {
			return visitor.visitOrExpr(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class AndExprContext extends ParserRuleContext {
	public eqExpr(): EqExprContext {
		return this.getRuleContext(0, EqExprContext);
	}
	public andExpr(): AndExprContext | undefined {
		return this.tryGetRuleContext(0, AndExprContext);
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	// @Override
	public get ruleIndex(): number { return vikingParser.RULE_andExpr; }
	// @Override
	public enterRule(listener: vikingListener): void {
		if (listener.enterAndExpr) {
			listener.enterAndExpr(this);
		}
	}
	// @Override
	public exitRule(listener: vikingListener): void {
		if (listener.exitAndExpr) {
			listener.exitAndExpr(this);
		}
	}
	// @Override
	public accept<Result>(visitor: vikingVisitor<Result>): Result {
		if (visitor.visitAndExpr) {
			return visitor.visitAndExpr(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class EqExprContext extends ParserRuleContext {
	public relExpr(): RelExprContext {
		return this.getRuleContext(0, RelExprContext);
	}
	public eqExpr(): EqExprContext | undefined {
		return this.tryGetRuleContext(0, EqExprContext);
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	// @Override
	public get ruleIndex(): number { return vikingParser.RULE_eqExpr; }
	// @Override
	public enterRule(listener: vikingListener): void {
		if (listener.enterEqExpr) {
			listener.enterEqExpr(this);
		}
	}
	// @Override
	public exitRule(listener: vikingListener): void {
		if (listener.exitEqExpr) {
			listener.exitEqExpr(this);
		}
	}
	// @Override
	public accept<Result>(visitor: vikingVisitor<Result>): Result {
		if (visitor.visitEqExpr) {
			return visitor.visitEqExpr(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class RelExprContext extends ParserRuleContext {
	public addExpr(): AddExprContext {
		return this.getRuleContext(0, AddExprContext);
	}
	public relExpr(): RelExprContext | undefined {
		return this.tryGetRuleContext(0, RelExprContext);
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	// @Override
	public get ruleIndex(): number { return vikingParser.RULE_relExpr; }
	// @Override
	public enterRule(listener: vikingListener): void {
		if (listener.enterRelExpr) {
			listener.enterRelExpr(this);
		}
	}
	// @Override
	public exitRule(listener: vikingListener): void {
		if (listener.exitRelExpr) {
			listener.exitRelExpr(this);
		}
	}
	// @Override
	public accept<Result>(visitor: vikingVisitor<Result>): Result {
		if (visitor.visitRelExpr) {
			return visitor.visitRelExpr(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class AddExprContext extends ParserRuleContext {
	public mulExpr(): MulExprContext {
		return this.getRuleContext(0, MulExprContext);
	}
	public addExpr(): AddExprContext | undefined {
		return this.tryGetRuleContext(0, AddExprContext);
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	// @Override
	public get ruleIndex(): number { return vikingParser.RULE_addExpr; }
	// @Override
	public enterRule(listener: vikingListener): void {
		if (listener.enterAddExpr) {
			listener.enterAddExpr(this);
		}
	}
	// @Override
	public exitRule(listener: vikingListener): void {
		if (listener.exitAddExpr) {
			listener.exitAddExpr(this);
		}
	}
	// @Override
	public accept<Result>(visitor: vikingVisitor<Result>): Result {
		if (visitor.visitAddExpr) {
			return visitor.visitAddExpr(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class MulExprContext extends ParserRuleContext {
	public unaryExpr(): UnaryExprContext {
		return this.getRuleContext(0, UnaryExprContext);
	}
	public mulExpr(): MulExprContext | undefined {
		return this.tryGetRuleContext(0, MulExprContext);
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	// @Override
	public get ruleIndex(): number { return vikingParser.RULE_mulExpr; }
	// @Override
	public enterRule(listener: vikingListener): void {
		if (listener.enterMulExpr) {
			listener.enterMulExpr(this);
		}
	}
	// @Override
	public exitRule(listener: vikingListener): void {
		if (listener.exitMulExpr) {
			listener.exitMulExpr(this);
		}
	}
	// @Override
	public accept<Result>(visitor: vikingVisitor<Result>): Result {
		if (visitor.visitMulExpr) {
			return visitor.visitMulExpr(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class UnaryExprContext extends ParserRuleContext {
	public postfixExpr(): PostfixExprContext | undefined {
		return this.tryGetRuleContext(0, PostfixExprContext);
	}
	public unaryExpr(): UnaryExprContext | undefined {
		return this.tryGetRuleContext(0, UnaryExprContext);
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	// @Override
	public get ruleIndex(): number { return vikingParser.RULE_unaryExpr; }
	// @Override
	public enterRule(listener: vikingListener): void {
		if (listener.enterUnaryExpr) {
			listener.enterUnaryExpr(this);
		}
	}
	// @Override
	public exitRule(listener: vikingListener): void {
		if (listener.exitUnaryExpr) {
			listener.exitUnaryExpr(this);
		}
	}
	// @Override
	public accept<Result>(visitor: vikingVisitor<Result>): Result {
		if (visitor.visitUnaryExpr) {
			return visitor.visitUnaryExpr(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class PostfixExprContext extends ParserRuleContext {
	public termExpr(): TermExprContext | undefined {
		return this.tryGetRuleContext(0, TermExprContext);
	}
	public postfixExpr(): PostfixExprContext | undefined {
		return this.tryGetRuleContext(0, PostfixExprContext);
	}
	public expr(): ExprContext | undefined {
		return this.tryGetRuleContext(0, ExprContext);
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	// @Override
	public get ruleIndex(): number { return vikingParser.RULE_postfixExpr; }
	// @Override
	public enterRule(listener: vikingListener): void {
		if (listener.enterPostfixExpr) {
			listener.enterPostfixExpr(this);
		}
	}
	// @Override
	public exitRule(listener: vikingListener): void {
		if (listener.exitPostfixExpr) {
			listener.exitPostfixExpr(this);
		}
	}
	// @Override
	public accept<Result>(visitor: vikingVisitor<Result>): Result {
		if (visitor.visitPostfixExpr) {
			return visitor.visitPostfixExpr(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class TermExprContext extends ParserRuleContext {
	public ID(): TerminalNode | undefined { return this.tryGetToken(vikingParser.ID, 0); }
	public expr(): ExprContext[];
	public expr(i: number): ExprContext;
	public expr(i?: number): ExprContext | ExprContext[] {
		if (i === undefined) {
			return this.getRuleContexts(ExprContext);
		} else {
			return this.getRuleContext(i, ExprContext);
		}
	}
	public DIGITS(): TerminalNode | undefined { return this.tryGetToken(vikingParser.DIGITS, 0); }
	public CHAR(): TerminalNode | undefined { return this.tryGetToken(vikingParser.CHAR, 0); }
	public STRING(): TerminalNode | undefined { return this.tryGetToken(vikingParser.STRING, 0); }
	public arrayExpr(): ArrayExprContext | undefined {
		return this.tryGetRuleContext(0, ArrayExprContext);
	}
	public parenExpr(): ParenExprContext | undefined {
		return this.tryGetRuleContext(0, ParenExprContext);
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	// @Override
	public get ruleIndex(): number { return vikingParser.RULE_termExpr; }
	// @Override
	public enterRule(listener: vikingListener): void {
		if (listener.enterTermExpr) {
			listener.enterTermExpr(this);
		}
	}
	// @Override
	public exitRule(listener: vikingListener): void {
		if (listener.exitTermExpr) {
			listener.exitTermExpr(this);
		}
	}
	// @Override
	public accept<Result>(visitor: vikingVisitor<Result>): Result {
		if (visitor.visitTermExpr) {
			return visitor.visitTermExpr(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class ArrayExprContext extends ParserRuleContext {
	public expr(): ExprContext[];
	public expr(i: number): ExprContext;
	public expr(i?: number): ExprContext | ExprContext[] {
		if (i === undefined) {
			return this.getRuleContexts(ExprContext);
		} else {
			return this.getRuleContext(i, ExprContext);
		}
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	// @Override
	public get ruleIndex(): number { return vikingParser.RULE_arrayExpr; }
	// @Override
	public enterRule(listener: vikingListener): void {
		if (listener.enterArrayExpr) {
			listener.enterArrayExpr(this);
		}
	}
	// @Override
	public exitRule(listener: vikingListener): void {
		if (listener.exitArrayExpr) {
			listener.exitArrayExpr(this);
		}
	}
	// @Override
	public accept<Result>(visitor: vikingVisitor<Result>): Result {
		if (visitor.visitArrayExpr) {
			return visitor.visitArrayExpr(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}



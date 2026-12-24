grammar viking;

entry
   : externalStmt +
   ;

// Statements

externalStmt
   : varDeclStmt
   | fnDeclStmt
   ;

stmt
   : varDeclStmt
   | ifStmt
   | whileStmt
   | retStmt
   | stmtBlock
   | expr ';'
   | ';'
   ;

ifStmt
   : 'if' parenExpr stmt
   | 'if' parenExpr stmt 'else' stmt
   ;

whileStmt
   : 'while' parenExpr stmt
   ;

retStmt
   : 'return' expr ';'
   ;

stmtBlock
   : '{' stmt* '}'
   ;

varDeclStmt
   : type ID '=' expr ';'
   | type ID arrayDim+ ('=' arrayExpr)? ';'
   ;

arrayDim
   : '[' DIGITS? ']'
   ;

fnDeclStmt
   : type ID '(' (type ID (',' type ID)*)? ')' stmt
   ;

type
   : TYPE '*'*
   ;

// Expressions

parenExpr
   : '(' expr ')'
   ;

expr
   : assignExpr
   ;

assignExpr
   : orExpr
   | unaryExpr ('=' | '+=' | '-=' | '*=' | '/=') assignExpr
   ;

orExpr
   : andExpr
   | orExpr '||' andExpr
   ;

andExpr
   : eqExpr
   | andExpr '&&' eqExpr
   ;

eqExpr
   : relExpr
   | eqExpr ('==' | '!=') relExpr
   ;

relExpr
   : addExpr
   | relExpr ('<' | '>') addExpr
   ;

addExpr
   : mulExpr
   | addExpr ('+' | '-') mulExpr
   ;

mulExpr
   : unaryExpr
   | mulExpr ('*' | '/') unaryExpr
   ;

unaryExpr
   : postfixExpr
   | ('-' | '*' | '++' | '--') unaryExpr
   ;

postfixExpr
   : termExpr
   | postfixExpr '[' expr ']'
   | postfixExpr ('++' | '--')
   ;

termExpr
   : ID '(' (expr (',' expr)*)? ')'
   | ID
   | DIGITS
   | CHAR
   | STRING
   | 'true'
   | 'false'
   | arrayExpr
   | parenExpr
   ;

arrayExpr
   : '[' expr (',' expr)* ']'
   ;

// Tokens

TYPE
   : 'int'
   | 'char'
   ;

CHAR
   : '\'' CHAR_CHAR '\''
   ;

fragment
CHAR_CHAR
   : ~['\\\n\r]
   | '\\' ['"?abfnrtv\\0]
   ;

STRING
   : '"' STRING_CHAR* '"'
   ;

fragment
STRING_CHAR
   : ~["\\\n\r]
   | '\\\n'
   | '\\\r\n'
   | '\\' ['"?abfnrtv\\]
   | '\\' [0-7] [0-7]? [0-7]?
   | '\\x' [0-9a-fA-F]+
   ;

ID
   : [a-zA-Z] + [0-9] *
   ;

DIGITS
   : '0' [xX] [0-9a-fA-F] +
   | '0' [oO] [0-7] +
   | '0' [bB] [01] +
   | [0-9] +
   ;

WS
   : [ \r\n\t] -> skip
   ;

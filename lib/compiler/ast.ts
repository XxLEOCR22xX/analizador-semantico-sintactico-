// Nodos del Árbol de Sintaxis Abstracta (AST)

export enum NodeType {
  PROGRAM = "PROGRAM",
  VARIABLE_DECLARATION = "VARIABLE_DECLARATION",
  ASSIGNMENT = "ASSIGNMENT",
  BINARY_EXPRESSION = "BINARY_EXPRESSION",
  IDENTIFIER = "IDENTIFIER",
  NUMBER_LITERAL = "NUMBER_LITERAL",
  STRING_LITERAL = "STRING_LITERAL",
  IF_STATEMENT = "IF_STATEMENT",
  WHILE_STATEMENT = "WHILE_STATEMENT",
  BLOCK = "BLOCK",
}

export interface ASTNode {
  type: NodeType
  line: number
  column: number
}

export interface Program extends ASTNode {
  type: NodeType.PROGRAM
  statements: Statement[]
}

export type Statement = VariableDeclaration | Assignment | IfStatement | WhileStatement

export interface VariableDeclaration extends ASTNode {
  type: NodeType.VARIABLE_DECLARATION
  dataType: "int" | "float" | "string"
  identifier: string
  initializer?: Expression
}

export interface Assignment extends ASTNode {
  type: NodeType.ASSIGNMENT
  identifier: string
  value: Expression
}

export type Expression = BinaryExpression | Identifier | NumberLiteral | StringLiteral

export interface BinaryExpression extends ASTNode {
  type: NodeType.BINARY_EXPRESSION
  operator: "+" | "-" | "*" | "/" | "==" | "!=" | "<" | ">"
  left: Expression
  right: Expression
}

export interface Identifier extends ASTNode {
  type: NodeType.IDENTIFIER
  name: string
}

export interface NumberLiteral extends ASTNode {
  type: NodeType.NUMBER_LITERAL
  value: number
}

export interface StringLiteral extends ASTNode {
  type: NodeType.STRING_LITERAL
  value: string
}

export interface IfStatement extends ASTNode {
  type: NodeType.IF_STATEMENT
  condition: Expression
  thenBlock: Block
  elseBlock?: Block
}

export interface WhileStatement extends ASTNode {
  type: NodeType.WHILE_STATEMENT
  condition: Expression
  body: Block
}

export interface Block extends ASTNode {
  type: NodeType.BLOCK
  statements: Statement[]
}

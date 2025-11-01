import { type Token, TokenType } from "./lexer"
import * as AST from "./ast"

export interface ParseError {
  message: string
  line: number
  column: number
}

export class Parser {
  private tokens: Token[]
  private current = 0
  public errors: ParseError[] = []

  constructor(tokens: Token[]) {
    this.tokens = tokens
  }

  parse(): AST.Program {
    const statements: AST.Statement[] = []

    while (!this.isAtEnd()) {
      try {
        const stmt = this.statement()
        if (stmt) {
          statements.push(stmt)
        }
      } catch (error) {
        // Sincronización de errores
        this.synchronize()
      }
    }

    return {
      type: AST.NodeType.PROGRAM,
      statements,
      line: 1,
      column: 1,
    }
  }

  private statement(): AST.Statement | null {
    try {
      if (this.match(TokenType.INT, TokenType.FLOAT, TokenType.STRING)) {
        return this.variableDeclaration()
      }

      if (this.match(TokenType.IF)) {
        return this.ifStatement()
      }

      if (this.match(TokenType.WHILE)) {
        return this.whileStatement()
      }

      if (this.check(TokenType.IDENTIFIER)) {
        return this.assignment()
      }

      this.error("Declaración inválida")
      return null
    } catch (error) {
      return null
    }
  }

  private variableDeclaration(): AST.VariableDeclaration {
    const typeToken = this.previous()
    const dataType = typeToken.value as "int" | "float" | "string"

    const identifier = this.consume(TokenType.IDENTIFIER, "Se esperaba un identificador")

    let initializer: AST.Expression | undefined
    if (this.match(TokenType.ASSIGN)) {
      initializer = this.expression()
    }

    this.consume(TokenType.SEMICOLON, 'Se esperaba ";" después de la declaración')

    return {
      type: AST.NodeType.VARIABLE_DECLARATION,
      dataType,
      identifier: identifier.value,
      initializer,
      line: typeToken.line,
      column: typeToken.column,
    }
  }

  private assignment(): AST.Assignment {
    const identifier = this.consume(TokenType.IDENTIFIER, "Se esperaba un identificador")
    this.consume(TokenType.ASSIGN, 'Se esperaba "="')
    const value = this.expression()
    this.consume(TokenType.SEMICOLON, 'Se esperaba ";" después de la asignación')

    return {
      type: AST.NodeType.ASSIGNMENT,
      identifier: identifier.value,
      value,
      line: identifier.line,
      column: identifier.column,
    }
  }

  private ifStatement(): AST.IfStatement {
    const ifToken = this.previous()
    this.consume(TokenType.LPAREN, 'Se esperaba "(" después de "if"')
    const condition = this.expression()
    this.consume(TokenType.RPAREN, 'Se esperaba ")" después de la condición')

    const thenBlock = this.block()

    let elseBlock: AST.Block | undefined
    if (this.match(TokenType.ELSE)) {
      elseBlock = this.block()
    }

    return {
      type: AST.NodeType.IF_STATEMENT,
      condition,
      thenBlock,
      elseBlock,
      line: ifToken.line,
      column: ifToken.column,
    }
  }

  private whileStatement(): AST.WhileStatement {
    const whileToken = this.previous()
    this.consume(TokenType.LPAREN, 'Se esperaba "(" después de "while"')
    const condition = this.expression()
    this.consume(TokenType.RPAREN, 'Se esperaba ")" después de la condición')

    const body = this.block()

    return {
      type: AST.NodeType.WHILE_STATEMENT,
      condition,
      body,
      line: whileToken.line,
      column: whileToken.column,
    }
  }

  private block(): AST.Block {
    const lbrace = this.consume(TokenType.LBRACE, 'Se esperaba "{"')
    const statements: AST.Statement[] = []

    while (!this.check(TokenType.RBRACE) && !this.isAtEnd()) {
      const stmt = this.statement()
      if (stmt) {
        statements.push(stmt)
      }
    }

    this.consume(TokenType.RBRACE, 'Se esperaba "}"')

    return {
      type: AST.NodeType.BLOCK,
      statements,
      line: lbrace.line,
      column: lbrace.column,
    }
  }

  private expression(): AST.Expression {
    return this.comparison()
  }

  private comparison(): AST.Expression {
    let expr = this.term()

    while (this.match(TokenType.EQUALS, TokenType.NOT_EQUALS, TokenType.LESS_THAN, TokenType.GREATER_THAN)) {
      const operator = this.previous()
      const right = this.term()
      expr = {
        type: AST.NodeType.BINARY_EXPRESSION,
        operator: operator.value as any,
        left: expr,
        right,
        line: operator.line,
        column: operator.column,
      }
    }

    return expr
  }

  private term(): AST.Expression {
    let expr = this.factor()

    while (this.match(TokenType.PLUS, TokenType.MINUS)) {
      const operator = this.previous()
      const right = this.factor()
      expr = {
        type: AST.NodeType.BINARY_EXPRESSION,
        operator: operator.value as "+" | "-",
        left: expr,
        right,
        line: operator.line,
        column: operator.column,
      }
    }

    return expr
  }

  private factor(): AST.Expression {
    let expr = this.primary()

    while (this.match(TokenType.MULTIPLY, TokenType.DIVIDE)) {
      const operator = this.previous()
      const right = this.primary()
      expr = {
        type: AST.NodeType.BINARY_EXPRESSION,
        operator: operator.value as "*" | "/",
        left: expr,
        right,
        line: operator.line,
        column: operator.column,
      }
    }

    return expr
  }

  private primary(): AST.Expression {
    if (this.match(TokenType.NUMBER)) {
      const token = this.previous()
      return {
        type: AST.NodeType.NUMBER_LITERAL,
        value: Number.parseFloat(token.value),
        line: token.line,
        column: token.column,
      }
    }

    if (this.match(TokenType.STRING_LITERAL)) {
      const token = this.previous()
      return {
        type: AST.NodeType.STRING_LITERAL,
        value: token.value,
        line: token.line,
        column: token.column,
      }
    }

    if (this.match(TokenType.IDENTIFIER)) {
      const token = this.previous()
      return {
        type: AST.NodeType.IDENTIFIER,
        name: token.value,
        line: token.line,
        column: token.column,
      }
    }

    if (this.match(TokenType.LPAREN)) {
      const expr = this.expression()
      this.consume(TokenType.RPAREN, 'Se esperaba ")" después de la expresión')
      return expr
    }

    throw this.error("Se esperaba una expresión")
  }

  private match(...types: TokenType[]): boolean {
    for (const type of types) {
      if (this.check(type)) {
        this.advance()
        return true
      }
    }
    return false
  }

  private check(type: TokenType): boolean {
    if (this.isAtEnd()) return false
    return this.peek().type === type
  }

  private advance(): Token {
    if (!this.isAtEnd()) this.current++
    return this.previous()
  }

  private isAtEnd(): boolean {
    return this.peek().type === TokenType.EOF
  }

  private peek(): Token {
    return this.tokens[this.current]
  }

  private previous(): Token {
    return this.tokens[this.current - 1]
  }

  private consume(type: TokenType, message: string): Token {
    if (this.check(type)) return this.advance()
    throw this.error(message)
  }

  private error(message: string): Error {
    const token = this.peek()
    this.errors.push({
      message,
      line: token.line,
      column: token.column,
    })
    return new Error(message)
  }

  private synchronize(): void {
    this.advance()

    while (!this.isAtEnd()) {
      if (this.previous().type === TokenType.SEMICOLON) return

      switch (this.peek().type) {
        case TokenType.INT:
        case TokenType.FLOAT:
        case TokenType.STRING:
        case TokenType.IF:
        case TokenType.WHILE:
          return
      }

      this.advance()
    }
  }
}

// Tipos de tokens
export enum TokenType {
  // Palabras clave
  INT = "INT",
  FLOAT = "FLOAT",
  STRING = "STRING",
  IF = "IF",
  ELSE = "ELSE",
  WHILE = "WHILE",

  // Identificadores y literales
  IDENTIFIER = "IDENTIFIER",
  NUMBER = "NUMBER",
  STRING_LITERAL = "STRING_LITERAL",

  // Operadores
  PLUS = "PLUS",
  MINUS = "MINUS",
  MULTIPLY = "MULTIPLY",
  DIVIDE = "DIVIDE",
  ASSIGN = "ASSIGN",
  EQUALS = "EQUALS",
  NOT_EQUALS = "NOT_EQUALS",
  LESS_THAN = "LESS_THAN",
  GREATER_THAN = "GREATER_THAN",

  // Delimitadores
  SEMICOLON = "SEMICOLON",
  LPAREN = "LPAREN",
  RPAREN = "RPAREN",
  LBRACE = "LBRACE",
  RBRACE = "RBRACE",

  // Especiales
  EOF = "EOF",
  INVALID = "INVALID",
}

export interface Token {
  type: TokenType
  value: string
  line: number
  column: number
}

export class Lexer {
  private input: string
  private position = 0
  private line = 1
  private column = 1

  private keywords: Map<string, TokenType> = new Map([
    ["int", TokenType.INT],
    ["float", TokenType.FLOAT],
    ["string", TokenType.STRING],
    ["if", TokenType.IF],
    ["else", TokenType.ELSE],
    ["while", TokenType.WHILE],
  ])

  constructor(input: string) {
    this.input = input
  }

  tokenize(): Token[] {
    const tokens: Token[] = []

    while (this.position < this.input.length) {
      const token = this.nextToken()
      if (token.type !== TokenType.INVALID || token.value !== "") {
        tokens.push(token)
      }
    }

    tokens.push({
      type: TokenType.EOF,
      value: "",
      line: this.line,
      column: this.column,
    })

    return tokens
  }

  private nextToken(): Token {
    this.skipWhitespace()

    if (this.position >= this.input.length) {
      return this.createToken(TokenType.EOF, "")
    }

    const char = this.input[this.position]

    // Comentarios
    if (char === "/" && this.peek() === "/") {
      this.skipComment()
      return this.createToken(TokenType.INVALID, "")
    }

    // Números
    if (this.isDigit(char)) {
      return this.readNumber()
    }

    // Identificadores y palabras clave
    if (this.isAlpha(char)) {
      return this.readIdentifier()
    }

    // String literals
    if (char === '"') {
      return this.readString()
    }

    // Operadores y delimitadores
    return this.readOperator()
  }

  private skipWhitespace(): void {
    while (this.position < this.input.length) {
      const char = this.input[this.position]
      if (char === " " || char === "\t" || char === "\r") {
        this.advance()
      } else if (char === "\n") {
        this.advance()
        this.line++
        this.column = 1
      } else {
        break
      }
    }
  }

  private skipComment(): void {
    while (this.position < this.input.length && this.input[this.position] !== "\n") {
      this.advance()
    }
  }

  private readNumber(): Token {
    const start = this.position
    const startColumn = this.column

    while (this.position < this.input.length && this.isDigit(this.input[this.position])) {
      this.advance()
    }

    if (this.position < this.input.length && this.input[this.position] === ".") {
      this.advance()
      while (this.position < this.input.length && this.isDigit(this.input[this.position])) {
        this.advance()
      }
    }

    const value = this.input.substring(start, this.position)
    return {
      type: TokenType.NUMBER,
      value,
      line: this.line,
      column: startColumn,
    }
  }

  private readIdentifier(): Token {
    const start = this.position
    const startColumn = this.column

    while (this.position < this.input.length && this.isAlphaNumeric(this.input[this.position])) {
      this.advance()
    }

    const value = this.input.substring(start, this.position)
    const type = this.keywords.get(value) || TokenType.IDENTIFIER

    return {
      type,
      value,
      line: this.line,
      column: startColumn,
    }
  }

  private readString(): Token {
    const startColumn = this.column
    this.advance() // Skip opening quote
    const start = this.position

    while (this.position < this.input.length && this.input[this.position] !== '"') {
      this.advance()
    }

    const value = this.input.substring(start, this.position)
    this.advance() // Skip closing quote

    return {
      type: TokenType.STRING_LITERAL,
      value,
      line: this.line,
      column: startColumn,
    }
  }

  private readOperator(): Token {
    const char = this.input[this.position]
    const startColumn = this.column

    const operators: Record<string, TokenType> = {
      "+": TokenType.PLUS,
      "-": TokenType.MINUS,
      "*": TokenType.MULTIPLY,
      "/": TokenType.DIVIDE,
      "=": TokenType.ASSIGN,
      ";": TokenType.SEMICOLON,
      "(": TokenType.LPAREN,
      ")": TokenType.RPAREN,
      "{": TokenType.LBRACE,
      "}": TokenType.RBRACE,
    }

    // Operadores de dos caracteres
    if (char === "=" && this.peek() === "=") {
      this.advance()
      this.advance()
      return {
        type: TokenType.EQUALS,
        value: "==",
        line: this.line,
        column: startColumn,
      }
    }

    if (char === "!" && this.peek() === "=") {
      this.advance()
      this.advance()
      return {
        type: TokenType.NOT_EQUALS,
        value: "!=",
        line: this.line,
        column: startColumn,
      }
    }

    if (char === "<") {
      this.advance()
      return {
        type: TokenType.LESS_THAN,
        value: "<",
        line: this.line,
        column: startColumn,
      }
    }

    if (char === ">") {
      this.advance()
      return {
        type: TokenType.GREATER_THAN,
        value: ">",
        line: this.line,
        column: startColumn,
      }
    }

    const type = operators[char]
    if (type) {
      this.advance()
      return {
        type,
        value: char,
        line: this.line,
        column: startColumn,
      }
    }

    this.advance()
    return {
      type: TokenType.INVALID,
      value: char,
      line: this.line,
      column: startColumn,
    }
  }

  private advance(): void {
    this.position++
    this.column++
  }

  private peek(): string {
    if (this.position + 1 < this.input.length) {
      return this.input[this.position + 1]
    }
    return ""
  }

  private isDigit(char: string): boolean {
    return char >= "0" && char <= "9"
  }

  private isAlpha(char: string): boolean {
    return (char >= "a" && char <= "z") || (char >= "A" && char <= "Z") || char === "_"
  }

  private isAlphaNumeric(char: string): boolean {
    return this.isAlpha(char) || this.isDigit(char)
  }

  private createToken(type: TokenType, value: string): Token {
    return {
      type,
      value,
      line: this.line,
      column: this.column,
    }
  }
}

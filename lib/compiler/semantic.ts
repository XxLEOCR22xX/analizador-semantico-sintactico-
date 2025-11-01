import * as AST from "./ast"

export interface Symbol {
  name: string
  type: "int" | "float" | "string"
  line: number
  column: number
}

export interface SemanticError {
  message: string
  line: number
  column: number
}

export class SemanticAnalyzer {
  private symbolTable: Map<string, Symbol> = new Map()
  public errors: SemanticError[] = []

  analyze(program: AST.Program): Map<string, Symbol> {
    this.symbolTable.clear()
    this.errors = []

    for (const statement of program.statements) {
      this.analyzeStatement(statement)
    }

    return this.symbolTable
  }

  private analyzeStatement(statement: AST.Statement): void {
    switch (statement.type) {
      case AST.NodeType.VARIABLE_DECLARATION:
        this.analyzeVariableDeclaration(statement)
        break
      case AST.NodeType.ASSIGNMENT:
        this.analyzeAssignment(statement)
        break
      case AST.NodeType.IF_STATEMENT:
        this.analyzeIfStatement(statement)
        break
      case AST.NodeType.WHILE_STATEMENT:
        this.analyzeWhileStatement(statement)
        break
    }
  }

  private analyzeVariableDeclaration(node: AST.VariableDeclaration): void {
    // Verificar si la variable ya fue declarada
    if (this.symbolTable.has(node.identifier)) {
      this.errors.push({
        message: `Variable "${node.identifier}" ya fue declarada`,
        line: node.line,
        column: node.column,
      })
      return
    }

    // Agregar a la tabla de símbolos
    this.symbolTable.set(node.identifier, {
      name: node.identifier,
      type: node.dataType,
      line: node.line,
      column: node.column,
    })

    // Verificar el inicializador si existe
    if (node.initializer) {
      const initType = this.getExpressionType(node.initializer)
      if (initType && !this.isTypeCompatible(node.dataType, initType)) {
        this.errors.push({
          message: `Tipo incompatible: no se puede asignar "${initType}" a "${node.dataType}"`,
          line: node.line,
          column: node.column,
        })
      }
    }
  }

  private analyzeAssignment(node: AST.Assignment): void {
    // Verificar si la variable fue declarada
    const symbol = this.symbolTable.get(node.identifier)
    if (!symbol) {
      this.errors.push({
        message: `Variable "${node.identifier}" no ha sido declarada`,
        line: node.line,
        column: node.column,
      })
      return
    }

    // Verificar compatibilidad de tipos
    const valueType = this.getExpressionType(node.value)
    if (valueType && !this.isTypeCompatible(symbol.type, valueType)) {
      this.errors.push({
        message: `Tipo incompatible: no se puede asignar "${valueType}" a "${symbol.type}"`,
        line: node.line,
        column: node.column,
      })
    }
  }

  private analyzeIfStatement(node: AST.IfStatement): void {
    // Verificar la condición
    this.analyzeExpression(node.condition)

    // Analizar el bloque then
    for (const stmt of node.thenBlock.statements) {
      this.analyzeStatement(stmt)
    }

    // Analizar el bloque else si existe
    if (node.elseBlock) {
      for (const stmt of node.elseBlock.statements) {
        this.analyzeStatement(stmt)
      }
    }
  }

  private analyzeWhileStatement(node: AST.WhileStatement): void {
    // Verificar la condición
    this.analyzeExpression(node.condition)

    // Analizar el cuerpo del bucle
    for (const stmt of node.body.statements) {
      this.analyzeStatement(stmt)
    }
  }

  private analyzeExpression(expr: AST.Expression): void {
    if (expr.type === AST.NodeType.IDENTIFIER) {
      const symbol = this.symbolTable.get(expr.name)
      if (!symbol) {
        this.errors.push({
          message: `Variable "${expr.name}" no ha sido declarada`,
          line: expr.line,
          column: expr.column,
        })
      }
    } else if (expr.type === AST.NodeType.BINARY_EXPRESSION) {
      this.analyzeExpression(expr.left)
      this.analyzeExpression(expr.right)

      const leftType = this.getExpressionType(expr.left)
      const rightType = this.getExpressionType(expr.right)

      if (leftType && rightType && leftType !== rightType) {
        // Permitir operaciones entre int y float
        if (!((leftType === "int" || leftType === "float") && (rightType === "int" || rightType === "float"))) {
          this.errors.push({
            message: `Tipos incompatibles en operación: "${leftType}" y "${rightType}"`,
            line: expr.line,
            column: expr.column,
          })
        }
      }
    }
  }

  private getExpressionType(expr: AST.Expression): "int" | "float" | "string" | null {
    switch (expr.type) {
      case AST.NodeType.NUMBER_LITERAL:
        return Number.isInteger(expr.value) ? "int" : "float"
      case AST.NodeType.STRING_LITERAL:
        return "string"
      case AST.NodeType.IDENTIFIER:
        const symbol = this.symbolTable.get(expr.name)
        return symbol ? symbol.type : null
      case AST.NodeType.BINARY_EXPRESSION:
        const leftType = this.getExpressionType(expr.left)
        const rightType = this.getExpressionType(expr.right)

        // Si alguno es float, el resultado es float
        if (leftType === "float" || rightType === "float") {
          return "float"
        }

        return leftType
      default:
        return null
    }
  }

  private isTypeCompatible(target: string, source: string): boolean {
    if (target === source) return true

    // Permitir asignar int a float
    if (target === "float" && source === "int") return true

    return false
  }

  getSymbolTable(): Map<string, Symbol> {
    return this.symbolTable
  }
}

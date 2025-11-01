"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Lexer, type Token } from "@/lib/compiler/lexer"
import { Parser } from "@/lib/compiler/parser"
import { SemanticAnalyzer } from "@/lib/compiler/semantic"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AlertCircle, CheckCircle2, Play } from "lucide-react"

const EXAMPLE_CODE = `// Ejemplo de código
int x = 10;
float y = 3.14;
string nombre = "Juan";

int suma = x + 5;
y = y * 2.0;

if (x > 5) {
  int temp = x * 2;
  x = temp;
}

while (x < 100) {
  x = x + 10;
}`

export function CompilerAnalyzer() {
  const [code, setCode] = useState(EXAMPLE_CODE)
  const [tokens, setTokens] = useState<Token[]>([])
  const [ast, setAst] = useState<any>(null)
  const [symbolTable, setSymbolTable] = useState<Map<string, any>>(new Map())
  const [syntaxErrors, setSyntaxErrors] = useState<any[]>([])
  const [semanticErrors, setSemanticErrors] = useState<any[]>([])
  const [analyzed, setAnalyzed] = useState(false)

  const analyze = () => {
    // Análisis léxico
    const lexer = new Lexer(code)
    const tokenList = lexer.tokenize()
    setTokens(tokenList)

    // Análisis sintáctico
    const parser = new Parser(tokenList)
    const program = parser.parse()
    setAst(program)
    setSyntaxErrors(parser.errors)

    // Análisis semántico
    const semantic = new SemanticAnalyzer()
    const symbols = semantic.analyze(program)
    setSymbolTable(symbols)
    setSemanticErrors(semantic.errors)

    setAnalyzed(true)
  }

  const hasErrors = syntaxErrors.length > 0 || semanticErrors.length > 0

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold text-foreground">Analizador Semántico y Sintáctico</h1>
          <p className="text-muted-foreground">Compilador con análisis léxico, sintáctico y semántico</p>
        </div>

        {/* Editor */}
        <Card className="p-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Editor de Código</h2>
              <Button onClick={analyze} className="gap-2">
                <Play className="w-4 h-4" />
                Analizar
              </Button>
            </div>
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="w-full h-64 p-4 font-mono text-sm bg-slate-950 text-slate-50 rounded-lg border border-slate-800 focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder="Escribe tu código aquí..."
            />
          </div>
        </Card>

        {/* Results */}
        {analyzed && (
          <>
            {/* Status */}
            <Alert
              variant={hasErrors ? "destructive" : "default"}
              className={!hasErrors ? "border-green-500 bg-green-50 dark:bg-green-950" : ""}
            >
              {hasErrors ? <AlertCircle className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4 text-green-600" />}
              <AlertDescription className={!hasErrors ? "text-green-800 dark:text-green-200" : ""}>
                {hasErrors
                  ? `Se encontraron ${syntaxErrors.length + semanticErrors.length} error(es)`
                  : "Análisis completado sin errores"}
              </AlertDescription>
            </Alert>

            {/* Errors */}
            {(syntaxErrors.length > 0 || semanticErrors.length > 0) && (
              <Card className="p-6">
                <h2 className="text-xl font-semibold mb-4">Errores</h2>
                <div className="space-y-2">
                  {syntaxErrors.map((error, idx) => (
                    <Alert key={`syntax-${idx}`} variant="destructive">
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>
                        <strong>
                          Error Sintáctico (Línea {error.line}, Columna {error.column}):
                        </strong>{" "}
                        {error.message}
                      </AlertDescription>
                    </Alert>
                  ))}
                  {semanticErrors.map((error, idx) => (
                    <Alert key={`semantic-${idx}`} variant="destructive">
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>
                        <strong>
                          Error Semántico (Línea {error.line}, Columna {error.column}):
                        </strong>{" "}
                        {error.message}
                      </AlertDescription>
                    </Alert>
                  ))}
                </div>
              </Card>
            )}

            {/* Analysis Results */}
            <Card className="p-6">
              <Tabs defaultValue="tokens" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="tokens">Tokens</TabsTrigger>
                  <TabsTrigger value="ast">AST</TabsTrigger>
                  <TabsTrigger value="symbols">Tabla de Símbolos</TabsTrigger>
                </TabsList>

                <TabsContent value="tokens" className="mt-4">
                  <div className="space-y-2">
                    <h3 className="font-semibold text-lg">Análisis Léxico</h3>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b">
                            <th className="text-left p-2">Tipo</th>
                            <th className="text-left p-2">Valor</th>
                            <th className="text-left p-2">Línea</th>
                            <th className="text-left p-2">Columna</th>
                          </tr>
                        </thead>
                        <tbody>
                          {tokens
                            .filter((t) => t.type !== "EOF")
                            .map((token, idx) => (
                              <tr key={idx} className="border-b hover:bg-muted/50">
                                <td className="p-2 font-mono text-xs">
                                  <span className="px-2 py-1 bg-primary/10 text-primary rounded">{token.type}</span>
                                </td>
                                <td className="p-2 font-mono">{token.value || "(vacío)"}</td>
                                <td className="p-2">{token.line}</td>
                                <td className="p-2">{token.column}</td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="ast" className="mt-4">
                  <div className="space-y-2">
                    <h3 className="font-semibold text-lg">Árbol de Sintaxis Abstracta</h3>
                    <pre className="p-4 bg-slate-950 text-slate-50 rounded-lg overflow-x-auto text-xs">
                      {JSON.stringify(ast, null, 2)}
                    </pre>
                  </div>
                </TabsContent>

                <TabsContent value="symbols" className="mt-4">
                  <div className="space-y-2">
                    <h3 className="font-semibold text-lg">Tabla de Símbolos</h3>
                    {symbolTable.size > 0 ? (
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="border-b">
                              <th className="text-left p-2">Identificador</th>
                              <th className="text-left p-2">Tipo</th>
                              <th className="text-left p-2">Línea</th>
                              <th className="text-left p-2">Columna</th>
                            </tr>
                          </thead>
                          <tbody>
                            {Array.from(symbolTable.values()).map((symbol, idx) => (
                              <tr key={idx} className="border-b hover:bg-muted/50">
                                <td className="p-2 font-mono font-semibold">{symbol.name}</td>
                                <td className="p-2">
                                  <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded text-xs">
                                    {symbol.type}
                                  </span>
                                </td>
                                <td className="p-2">{symbol.line}</td>
                                <td className="p-2">{symbol.column}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <p className="text-muted-foreground">No se encontraron símbolos</p>
                    )}
                  </div>
                </TabsContent>
              </Tabs>
            </Card>
          </>
        )}

        {/* Documentation */}
        <Card className="p-6 bg-muted/50">
          <h2 className="text-xl font-semibold mb-4">Características del Lenguaje</h2>
          <div className="grid md:grid-cols-2 gap-4 text-sm">
            <div>
              <h3 className="font-semibold mb-2">Tipos de Datos</h3>
              <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                <li>
                  <code className="text-foreground">int</code> - Números enteros
                </li>
                <li>
                  <code className="text-foreground">float</code> - Números decimales
                </li>
                <li>
                  <code className="text-foreground">string</code> - Cadenas de texto
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-2">Operadores</h3>
              <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                <li>
                  Aritméticos: <code className="text-foreground">+ - * /</code>
                </li>
                <li>
                  Comparación: <code className="text-foreground">== != &lt; &gt;</code>
                </li>
                <li>
                  Asignación: <code className="text-foreground">=</code>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-2">Estructuras de Control</h3>
              <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                <li>
                  <code className="text-foreground">if (condición) {"{ ... }"}</code>
                </li>
                <li>
                  <code className="text-foreground">while (condición) {"{ ... }"}</code>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-2">Análisis Implementado</h3>
              <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                <li>Análisis Léxico (Tokenización)</li>
                <li>Análisis Sintáctico (Parser)</li>
                <li>Análisis Semántico (Tipos)</li>
              </ul>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}

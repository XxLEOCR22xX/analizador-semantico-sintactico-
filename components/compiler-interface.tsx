"use client"

import { useState } from "react"
import { Compiler } from "@/lib/compiler/compiler"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Play, AlertCircle, CheckCircle2, Code2, FileCode } from "lucide-react"

const EXAMPLE_CODE = `// Ejemplo de código
let x: number = 10;
let y: number = 20;
const sum: number = x + y;

function factorial(n: number): number {
  if (n == 0) {
    return 1;
  }
  return n * factorial(n - 1);
}

let result: number = factorial(5);`

const SEMANTIC_EXAMPLES = [
  {
    title: "1. Variable no declarada",
    code: `let x: number = 10;
let y: number = z + 5; // Error: z no está declarada`,
  },
  {
    title: "2. Incompatibilidad de tipos",
    code: `let x: number = 10;
let y: string = "hello";
let z: number = x + y; // Error: no se puede sumar number + string`,
  },
  {
    title: "3. Reasignación de constante",
    code: `const PI: number = 3.14;
PI = 3.1416; // Error: no se puede reasignar una constante`,
  },
  {
    title: "4. Constante sin inicializar",
    code: `const x: number; // Error: las constantes deben inicializarse`,
  },
  {
    title: "5. Variable duplicada",
    code: `let x: number = 10;
let x: string = "hello"; // Error: variable ya declarada`,
  },
  {
    title: "6. Operación con tipos incompatibles",
    code: `let x: boolean = true;
let y: number = 5;
let z: number = x * y; // Error: no se puede multiplicar boolean * number`,
  },
  {
    title: "7. Return fuera de función",
    code: `let x: number = 10;
return x; // Error: return solo puede usarse dentro de funciones`,
  },
  {
    title: "8. Tipo de retorno incorrecto",
    code: `function getName(): number {
  return "John"; // Error: se esperaba number pero se retorna string
}`,
  },
]

export function CompilerInterface() {
  const [sourceCode, setSourceCode] = useState(EXAMPLE_CODE)
  const [compilationResult, setCompilationResult] = useState<any>(null)
  const [isCompiling, setIsCompiling] = useState(false)

  const handleCompile = () => {
    setIsCompiling(true)

    // Simular delay de compilación
    setTimeout(() => {
      const compiler = new Compiler()
      const result = compiler.compile(sourceCode)
      setCompilationResult(result)
      setIsCompiling(false)
    }, 300)
  }

  const loadExample = (code: string) => {
    setSourceCode(code)
    setCompilationResult(null)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold text-slate-900 dark:text-slate-50 flex items-center justify-center gap-3">
            <Code2 className="w-10 h-10 text-blue-600 dark:text-blue-400" />
            Analizador de Compilador
          </h1>
          <p className="text-slate-600 dark:text-slate-400 text-lg">Analizador Sintáctico y Semántico</p>
        </div>

        {/* Editor */}
        <Card className="p-6 bg-white dark:bg-slate-900 shadow-lg">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-50 flex items-center gap-2">
                <FileCode className="w-5 h-5" />
                Editor de Código
              </h2>
              <Button onClick={handleCompile} disabled={isCompiling} className="gap-2">
                <Play className="w-4 h-4" />
                {isCompiling ? "Compilando..." : "Compilar"}
              </Button>
            </div>

            <textarea
              value={sourceCode}
              onChange={(e) => setSourceCode(e.target.value)}
              className="w-full h-64 p-4 font-mono text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 dark:text-slate-100"
              placeholder="Escribe tu código aquí..."
              spellCheck={false}
            />
          </div>
        </Card>

        <Card className="p-6 bg-white dark:bg-slate-900 shadow-lg">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-50 mb-4">
            Ejemplos de Errores Semánticos
          </h3>
          <div className="grid md:grid-cols-2 gap-3">
            {SEMANTIC_EXAMPLES.map((example, index) => (
              <Button
                key={index}
                variant="outline"
                className="justify-start text-left h-auto py-3 bg-transparent"
                onClick={() => loadExample(example.code)}
              >
                <div className="space-y-1">
                  <div className="font-medium text-sm">{example.title}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                    {example.code.split("\n")[0]}
                  </div>
                </div>
              </Button>
            ))}
          </div>
        </Card>

        {/* Results */}
        {compilationResult && (
          <Card className="p-6 bg-white dark:bg-slate-900 shadow-lg">
            <div className="space-y-4">
              {/* Status */}
              <Alert
                className={
                  compilationResult.success
                    ? "border-green-500 bg-green-50 dark:bg-green-950/20"
                    : "border-red-500 bg-red-50 dark:bg-red-950/20"
                }
              >
                {compilationResult.success ? (
                  <CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-400" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
                )}
                <AlertDescription
                  className={
                    compilationResult.success ? "text-green-800 dark:text-green-200" : "text-red-800 dark:text-red-200"
                  }
                >
                  {compilationResult.success
                    ? "Compilación exitosa - No se encontraron errores"
                    : `Compilación fallida - ${compilationResult.errors.length} error(es) encontrado(s)`}
                </AlertDescription>
              </Alert>

              {/* Errors */}
              {compilationResult.errors.length > 0 && (
                <div className="space-y-2">
                  <h3 className="font-semibold text-slate-900 dark:text-slate-50">Errores:</h3>
                  {compilationResult.errors.map((error: any, index: number) => (
                    <Alert key={index} className="border-red-300 bg-red-50 dark:bg-red-950/20">
                      <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400" />
                      <AlertDescription className="text-red-800 dark:text-red-200">
                        <Badge variant="destructive" className="mr-2">
                          {error.type}
                        </Badge>
                        <span className="font-mono text-sm">
                          Línea {error.line}, Columna {error.column}:
                        </span>{" "}
                        {error.message}
                      </AlertDescription>
                    </Alert>
                  ))}
                </div>
              )}

              {/* Warnings */}
              {compilationResult.semanticAnalysis?.warnings.length > 0 && (
                <div className="space-y-2">
                  <h3 className="font-semibold text-slate-900 dark:text-slate-50">Advertencias:</h3>
                  {compilationResult.semanticAnalysis.warnings.map((warning: string, index: number) => (
                    <Alert key={index} className="border-yellow-300 bg-yellow-50 dark:bg-yellow-950/20">
                      <AlertCircle className="w-4 h-4 text-yellow-600 dark:text-yellow-400" />
                      <AlertDescription className="text-yellow-800 dark:text-yellow-200">{warning}</AlertDescription>
                    </Alert>
                  ))}
                </div>
              )}

              <Tabs defaultValue="ast" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="ast">AST (Sintáctico)</TabsTrigger>
                  <TabsTrigger value="semantic">Análisis Semántico</TabsTrigger>
                </TabsList>

                <TabsContent value="ast" className="space-y-2">
                  <div className="flex items-center gap-2 mb-3">
                    <Code2 className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                    <h3 className="font-semibold text-slate-900 dark:text-slate-50">
                      Árbol de Sintaxis Abstracta (AST)
                    </h3>
                  </div>
                  <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-lg border border-slate-200 dark:border-slate-800 max-h-96 overflow-auto">
                    <pre className="font-mono text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                      {JSON.stringify(compilationResult.ast, null, 2)}
                    </pre>
                  </div>
                </TabsContent>

                <TabsContent value="semantic" className="space-y-2">
                  <div className="flex items-center gap-2 mb-3">
                    <CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-400" />
                    <h3 className="font-semibold text-slate-900 dark:text-slate-50">Análisis Semántico</h3>
                  </div>
                  <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-lg border border-slate-200 dark:border-slate-800">
                    <div className="space-y-4">
                      <div>
                        <h4 className="font-medium text-slate-900 dark:text-slate-50 mb-2">Estado:</h4>
                        <Badge variant={compilationResult.semanticAnalysis?.success ? "default" : "destructive"}>
                          {compilationResult.semanticAnalysis?.success ? "Válido" : "Inválido"}
                        </Badge>
                      </div>

                      <div>
                        <h4 className="font-medium text-slate-900 dark:text-slate-50 mb-2">Resumen:</h4>
                        <div className="space-y-1 text-sm text-slate-700 dark:text-slate-300">
                          <p>Errores semánticos: {compilationResult.semanticAnalysis?.errors.length || 0}</p>
                          <p>Advertencias: {compilationResult.semanticAnalysis?.warnings.length || 0}</p>
                        </div>
                      </div>

                      <div>
                        <h4 className="font-medium text-slate-900 dark:text-slate-50 mb-2">
                          Verificaciones realizadas:
                        </h4>
                        <ul className="space-y-1 text-sm text-slate-700 dark:text-slate-300 list-disc list-inside">
                          <li>Verificación de tipos de datos</li>
                          <li>Variables declaradas antes de uso</li>
                          <li>Constantes no reasignadas</li>
                          <li>Tipos compatibles en operaciones</li>
                          <li>Retornos de funciones correctos</li>
                          <li>Ámbito de variables (scope)</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          </Card>
        )}

        {/* Info Card */}
        <Card className="p-6 bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-900">
          <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-3">Características del Lenguaje:</h3>
          <div className="grid md:grid-cols-2 gap-4 text-sm text-blue-800 dark:text-blue-200">
            <div>
              <h4 className="font-medium mb-2">Tipos de datos:</h4>
              <ul className="list-disc list-inside space-y-1">
                <li>number (números)</li>
                <li>string (cadenas)</li>
                <li>boolean (booleanos)</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium mb-2">Estructuras:</h4>
              <ul className="list-disc list-inside space-y-1">
                <li>Variables (let, const)</li>
                <li>Funciones</li>
                <li>Condicionales (if/else)</li>
                <li>Bucles (while)</li>
              </ul>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}

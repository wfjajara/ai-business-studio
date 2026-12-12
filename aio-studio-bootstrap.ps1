
# =====================================================================
# QUARENTENA (2026-12-12): ARTEFATO HISTORICO - NAO EXECUTAR como esta.
# - $Root hardcoded para caminho antigo (C:\Users\WFJA\ai-business-studio),
#   diferente deste repo (orca\projects\ai-business-studio);
# - sobrescreve package.json (descarta deps atuais; backup local gitignored);
# - npm install sem pin (ignora package-lock);
# - templates embutidos sao v0 (health-only) e REGRIDEM o produto atual.
# Ver docs/operations/backlog.md. Reescrita = decisao propria (D6).
# =====================================================================
$ErrorActionPreference = "Stop"

$Root = "C:\Users\WFJA\ai-business-studio"
Set-Location $Root

Write-Host "`n=== AI BUSINESS STUDIO - BOOTSTRAP ===" -ForegroundColor Cyan

# 1. Verificar ferramentas
foreach ($tool in @("node", "npm", "git")) {
    if (!(Get-Command $tool -ErrorAction SilentlyContinue)) {
        throw "Ferramenta não encontrada: $tool"
    }
}

Write-Host "[OK] Node, npm e Git disponíveis."

# 2. Preservar manifesto anterior
if (Test-Path ".\package.json") {
    $backup = ".\package.backup-$(Get-Date -Format 'yyyyMMdd-HHmmss').json"
    Copy-Item ".\package.json" $backup
    Write-Host "[OK] Backup criado: $backup"
}

# 3. Configurar manifesto
$package = [ordered]@{
    name = "ai-business-studio"
    version = "0.1.0"
    private = $true
    type = "module"
    description = "AI Business Studio - MVP local"
    scripts = [ordered]@{
        dev = 'concurrently -k -n API,WEB "npm:dev:api" "npm:dev:web"'
        "dev:api" = "node src/server/index.js"
        "dev:web" = "vite"
        build = "tsc --noEmit && vite build"
        test = "vitest run"
    }
}

$json = $package | ConvertTo-Json -Depth 10
[System.IO.File]::WriteAllText(
    (Join-Path $Root "package.json"),
    $json,
    (New-Object System.Text.UTF8Encoding($false))
)

# 4. Criar diretórios sem apagar conteúdo
$folders = @(
    "src\client",
    "src\server",
    "src\shared",
    "tests",
    "docs",
    "data",
    "storage"
)

foreach ($folder in $folders) {
    New-Item -ItemType Directory -Force -Path $folder | Out-Null
}

# 5. Criar arquivos somente se não existirem
function Create-IfMissing($Path, $Content) {
    if (!(Test-Path $Path)) {
        $parent = Split-Path $Path
        if ($parent) {
            New-Item -ItemType Directory -Force -Path $parent | Out-Null
        }
        Set-Content -Path $Path -Value $Content -Encoding UTF8
        Write-Host "[CRIADO] $Path" -ForegroundColor Green
    }
    else {
        Write-Host "[PRESERVADO] $Path" -ForegroundColor Yellow
    }
}

Create-IfMissing "index.html" @'
<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>AI Business Studio</title>
</head>
<body>
  <div id="root"></div>
  <script type="module" src="/src/client/main.tsx"></script>
</body>
</html>
'@

Create-IfMissing "vite.config.ts" @'
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    host: "127.0.0.1",
    port: 5173,
    strictPort: true,
    proxy: {
      "/api": "http://127.0.0.1:3001"
    }
  }
});
'@

Create-IfMissing "tsconfig.json" @'
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "esModuleInterop": true
  },
  "include": ["src/client", "src/shared", "vite.config.ts"]
}
'@

Create-IfMissing "src\client\main.tsx" @'
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
'@

Create-IfMissing "src\client\App.tsx" @'
import { useEffect, useState } from "react";

export default function App() {
  const [status, setStatus] = useState("Verificando servidor local...");

  useEffect(() => {
    fetch("/api/health")
      .then(r => {
        if (!r.ok) throw new Error("API indisponível");
        return r.json();
      })
      .then(data => setStatus(`Servidor ${data.status}`))
      .catch(() => setStatus("Servidor aguardando inicialização"));
  }, []);

  return (
    <main style={{
      fontFamily: "Segoe UI, sans-serif",
      maxWidth: 900,
      margin: "80px auto",
      padding: 24,
      color: "#e8edf5",
      background: "#111c30",
      borderRadius: 18
    }}>
      <p>AI BUSINESS STUDIO</p>
      <h1>Seu ambiente de construção de negócios</h1>
      <h2>MVP local — primeiro marco</h2>
      <p>Estrutura inicial do produto em preparação.</p>
      <p>{status}</p>
      <small>Execução local no Windows.</small>
    </main>
  );
}
'@

Create-IfMissing "src\server\index.js" @'
import Fastify from "fastify";

const app = Fastify({ logger: true });

app.get("/api/health", async () => ({
  status: "online",
  application: "AI Business Studio",
  mode: "local"
}));

try {
  await app.listen({ host: "127.0.0.1", port: 3001 });
} catch (error) {
  app.log.error(error);
  process.exit(1);
}
'@

Create-IfMissing "tests\bootstrap.test.js" @'
import { describe, expect, it } from "vitest";

describe("AI Business Studio", () => {
  it("executa o ambiente de testes", () => {
    expect(true).toBe(true);
  });
});
'@

Create-IfMissing ".gitignore" @'
node_modules/
dist/
data/
storage/
*.log
'@

# 6. Instalar dependências
Write-Host "`n=== INSTALANDO DEPENDÊNCIAS ===" -ForegroundColor Cyan

npm install react react-dom fastify

if ($LASTEXITCODE -ne 0) {
    throw "Falha na instalação das dependências principais."
}

npm install -D vite typescript @vitejs/plugin-react @types/react @types/react-dom vitest concurrently

if ($LASTEXITCODE -ne 0) {
    throw "Falha na instalação das dependências de desenvolvimento."
}

# 7. Testar
Write-Host "`n=== EXECUTANDO TESTES ===" -ForegroundColor Cyan
npm test

if ($LASTEXITCODE -ne 0) {
    throw "Os testes falharam."
}

# 8. Validar build
Write-Host "`n=== VALIDANDO BUILD ===" -ForegroundColor Cyan
npm run build

if ($LASTEXITCODE -ne 0) {
    throw "O build falhou."
}

# 9. Relatório
$report = @"
AI BUSINESS STUDIO - BOOTSTRAP
Data: $(Get-Date)
Diretório: $Root
Node: $(node --version)
NPM: $(npm --version)
Git: $(git --version)
Testes: PASS
Build: PASS
Instalação: CONCLUÍDA
Git remoto: NÃO CRIADO
Deploy: NÃO REALIZADO
"@

Set-Content ".\bootstrap-report.txt" $report -Encoding UTF8

Write-Host "`n=== BOOTSTRAP CONCLUÍDO ===" -ForegroundColor Green
Write-Host $report

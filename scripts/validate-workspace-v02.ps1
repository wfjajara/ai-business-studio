
# NOTA (2026-12-12): o UUID abaixo e do DB local do autor original.
# Em clone fresco este script falha por construcao (checks 3-6).
# Nao e gate reproduzivel ate provisionar por nome - ver
# docs/operations/backlog.md (Fase 1). Exige API rodando em 127.0.0.1:3001.
$ErrorActionPreference = "Stop"

Set-Location (Split-Path -Parent $PSScriptRoot)

$results = @()
$workspaceId = "5bece2da-de5d-4d7f-8b99-27c4478559f7"

function Add-Result {
    param(
        [string]$Test,
        [bool]$Passed,
        [string]$Details
    )

    $script:results += [PSCustomObject]@{
        Test = $Test
        Result = if ($Passed) { "PASS" } else { "FAIL" }
        Details = $Details
    }
}

Write-Host "`n========================================"
Write-Host " AI BUSINESS STUDIO - VALIDACAO V0.2"
Write-Host "========================================`n"

# 1. Verificar API
try {
    $health = Invoke-RestMethod `
        -Uri "http://127.0.0.1:3001/api/health" `
        -TimeoutSec 5

    Add-Result "API Health" ($health.status -eq "online") `
        "Status: $($health.status)"
}
catch {
    Add-Result "API Health" $false $_.Exception.Message
}

# 2. Listar Workspaces
try {
    $list = Invoke-RestMethod `
        -Uri "http://127.0.0.1:3001/api/workspaces" `
        -TimeoutSec 5

    $workspaceCount = @($list.workspaces).Count

    Add-Result "Listagem" ($workspaceCount -ge 1) `
        "$workspaceCount Workspace(s) encontrado(s)"
}
catch {
    $list = $null
    Add-Result "Listagem" $false $_.Exception.Message
}

# 3. Consultar Workspace individual
try {
    $detail = Invoke-RestMethod `
        -Uri "http://127.0.0.1:3001/api/workspaces/$workspaceId" `
        -TimeoutSec 5

    $workspace = $detail.workspace

    Add-Result "Consulta individual" `
        ($workspace.id -eq $workspaceId) `
        "ID: $($workspace.id)"
}
catch {
    $workspace = $null
    Add-Result "Consulta individual" $false $_.Exception.Message
}

# 4. Conferir integridade do registro
if ($workspace) {
    $validData = (
        -not [string]::IsNullOrWhiteSpace($workspace.name) -and
        -not [string]::IsNullOrWhiteSpace($workspace.description) -and
        -not [string]::IsNullOrWhiteSpace($workspace.type)
    )

    Add-Result "Integridade dos dados" $validData `
        "Nome, descricao e tipo preenchidos"

    # 5. Conferir persistencia e atualizacao
    $created = [DateTimeOffset]::Parse($workspace.created_at)
    $updated = [DateTimeOffset]::Parse($workspace.updated_at)

    $persisted = ($updated -ge $created)

    Add-Result "Persistencia" $persisted `
        "Criacao: $created | Atualizacao: $updated"
}
else {
    Add-Result "Integridade dos dados" $false "Registro indisponivel"
    Add-Result "Persistencia" $false "Registro indisponivel"
}

# 6. Conferir presenca na listagem
if ($list) {
    $found = @(
        $list.workspaces | Where-Object {
            $_.id -eq $workspaceId
        }
    ).Count -eq 1

    Add-Result "Consistencia da listagem" $found `
        "Workspace presente na listagem"
}
else {
    Add-Result "Consistencia da listagem" $false "Listagem indisponivel"
}

# 7. Compilacao
Write-Host "`nExecutando compilacao..."
try {
    $buildOutput = & npm run build 2>&1
    $buildExitCode = $LASTEXITCODE

    $buildOutput | ForEach-Object { Write-Host $_ }

    Add-Result "Build TypeScript/Vite" `
        ($buildExitCode -eq 0) `
        "Codigo de saida: $buildExitCode"
}
catch {
    Add-Result "Build TypeScript/Vite" $false $_.Exception.Message
}

# Relatorio final
Write-Host "`n========================================"
Write-Host " RESULTADO DOS TESTES"
Write-Host "========================================"

$results | Format-Table -AutoSize

$passed = @($results | Where-Object Result -eq "PASS").Count
$failed = @($results | Where-Object Result -eq "FAIL").Count

Write-Host "PASS: $passed"
Write-Host "FAIL: $failed"

if ($failed -eq 0) {
    Write-Host "`nVALIDACAO CONCLUIDA COM SUCESSO" -ForegroundColor Green
    exit 0
}
else {
    Write-Host "`nVALIDACAO COM PENDENCIAS" -ForegroundColor Yellow
    exit 1
}

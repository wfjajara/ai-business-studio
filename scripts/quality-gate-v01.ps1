
# NOTA (2026-12-12): smoke MANUAL black-box. Exige API rodando em
# 127.0.0.1:3001 e CRIA um workspace no DB dev a cada execucao (sem limpeza:
# a API nao tem DELETE). Nao e gate de CI. Ver
# docs/operations/verification.md.
$ErrorActionPreference = "Stop"

Set-Location (Split-Path -Parent $PSScriptRoot)

$baseUrl = "http://127.0.0.1:3001"
$testName = "AIO Quality Gate - Workspace Automatizado"
$results = @()
$testWorkspace = $null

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

function Get-HttpStatus {
    param($ErrorRecord)

    if ($ErrorRecord.Exception.Response) {
        return [int]$ErrorRecord.Exception.Response.StatusCode
    }

    return 0
}

Write-Host "`n========================================"
Write-Host " AIO STUDIO QUALITY GATE V0.1"
Write-Host "========================================`n"

# 1. API Health
try {
    $health = Invoke-RestMethod "$baseUrl/api/health" -TimeoutSec 5
    Add-Result "API Health" ($health.status -eq "online") "Status: $($health.status)"
}
catch {
    Add-Result "API Health" $false $_.Exception.Message
}

if (@($results | Where-Object Result -eq "FAIL").Count -gt 0) {
    Write-Host "`nAPI indisponivel. Testes interrompidos."
    $results | Format-Table -AutoSize
    exit 1
}

# 2. Localizar ou criar Workspace exclusivo de teste
try {
    $list = Invoke-RestMethod "$baseUrl/api/workspaces" -TimeoutSec 5

    $matches = @(
        $list.workspaces | Where-Object { $_.name -eq $testName }
    )

    if ($matches.Count -gt 0) {
        $testWorkspace = $matches[0]
        $createdNow = $false
    }
    else {
        $body = @{
            name = $testName
            description = "Registro tecnico reservado para testes automatizados."
            type = "project"
        } | ConvertTo-Json

        $created = Invoke-RestMethod `
            -Uri "$baseUrl/api/workspaces" `
            -Method Post `
            -ContentType "application/json" `
            -Body $body `
            -TimeoutSec 5

        $testWorkspace = $created.workspace
        $createdNow = $true
    }

    $action = if ($createdNow) { "Criado" } else { "Reutilizado" }

    Add-Result "Workspace de teste" `
        (-not [string]::IsNullOrWhiteSpace($testWorkspace.id)) `
        "$action - ID: $($testWorkspace.id)"
}
catch {
    Add-Result "Workspace de teste" $false $_.Exception.Message
}

if (-not $testWorkspace) {
    $results | Format-Table -AutoSize
    exit 1
}

$workspaceId = $testWorkspace.id

# 3. Testar consulta individual
try {
    $detail = Invoke-RestMethod `
        "$baseUrl/api/workspaces/$workspaceId" `
        -TimeoutSec 5

    $detailOk = $detail.workspace.id -eq $workspaceId

    Add-Result "Consulta individual" $detailOk `
        "ID preservado: $($detail.workspace.id)"
}
catch {
    Add-Result "Consulta individual" $false $_.Exception.Message
}

# 4. Testar edicao
try {
    $updateBody = @{
        name = $testName
        description = "Quality Gate executado em $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')"
        type = "project"
    } | ConvertTo-Json

    $updated = Invoke-RestMethod `
        -Uri "$baseUrl/api/workspaces/$workspaceId" `
        -Method Put `
        -ContentType "application/json" `
        -Body $updateBody `
        -TimeoutSec 5

    $updateOk = (
        $updated.workspace.id -eq $workspaceId -and
        $updated.workspace.description -like "Quality Gate executado em*"
    )

    Add-Result "Edicao e preservacao do ID" $updateOk `
        "ID: $($updated.workspace.id)"
}
catch {
    Add-Result "Edicao e preservacao do ID" $false $_.Exception.Message
}

# 5. Testar validacao de nome vazio na criacao
try {
    $invalidBody = @{
        name = " "
        description = "Teste invalido"
        type = "project"
    } | ConvertTo-Json

    Invoke-RestMethod `
        -Uri "$baseUrl/api/workspaces" `
        -Method Post `
        -ContentType "application/json" `
        -Body $invalidBody `
        -TimeoutSec 5 | Out-Null

    Add-Result "POST nome vazio - HTTP 400" $false `
        "A API aceitou uma entrada invalida."
}
catch {
    $httpStatus = Get-HttpStatus $_
    Add-Result "POST nome vazio - HTTP 400" `
        ($httpStatus -eq 400) "HTTP: $httpStatus"
}

# 6. Testar validacao de nome vazio na edicao
try {
    $invalidBody = @{
        name = ""
        description = "Teste invalido"
        type = "project"
    } | ConvertTo-Json

    Invoke-RestMethod `
        -Uri "$baseUrl/api/workspaces/$workspaceId" `
        -Method Put `
        -ContentType "application/json" `
        -Body $invalidBody `
        -TimeoutSec 5 | Out-Null

    Add-Result "PUT nome vazio - HTTP 400" $false `
        "A API aceitou uma entrada invalida."
}
catch {
    $httpStatus = Get-HttpStatus $_
    Add-Result "PUT nome vazio - HTTP 400" `
        ($httpStatus -eq 400) "HTTP: $httpStatus"
}

# 7. Testar identificador inexistente
try {
    Invoke-RestMethod `
        "$baseUrl/api/workspaces/00000000-0000-0000-0000-000000000000" `
        -TimeoutSec 5 | Out-Null

    Add-Result "ID inexistente - HTTP 404" $false `
        "A API aceitou um identificador inexistente."
}
catch {
    $httpStatus = Get-HttpStatus $_
    Add-Result "ID inexistente - HTTP 404" `
        ($httpStatus -eq 404) "HTTP: $httpStatus"
}

# 8. Conferir persistencia e consistencia
try {
    $finalDetail = Invoke-RestMethod `
        "$baseUrl/api/workspaces/$workspaceId" `
        -TimeoutSec 5

    $finalList = Invoke-RestMethod `
        "$baseUrl/api/workspaces" `
        -TimeoutSec 5

    $inList = @(
        $finalList.workspaces | Where-Object { $_.id -eq $workspaceId }
    ).Count -eq 1

    $persistent = (
        $finalDetail.workspace.id -eq $workspaceId -and
        $finalDetail.workspace.description -like "Quality Gate executado em*"
    )

    Add-Result "Persistencia e listagem" `
        ($inList -and $persistent) `
        "Registro presente e atualizado."
}
catch {
    Add-Result "Persistencia e listagem" $false $_.Exception.Message
}

# 9. Compilacao
Write-Host "`nExecutando build..."

try {
    & npm run build
    $buildExitCode = $LASTEXITCODE

    Add-Result "Build TypeScript/Vite" `
        ($buildExitCode -eq 0) "Codigo de saida: $buildExitCode"
}
catch {
    Add-Result "Build TypeScript/Vite" $false $_.Exception.Message
}

# 10. Relatorio
Write-Host "`n========================================"
Write-Host " RELATORIO QUALITY GATE"
Write-Host "========================================"

$results | Format-Table -AutoSize

$passed = @($results | Where-Object Result -eq "PASS").Count
$failed = @($results | Where-Object Result -eq "FAIL").Count

Write-Host "PASS: $passed"
Write-Host "FAIL: $failed"

if ($failed -eq 0) {
    Write-Host "`nQUALITY GATE APROVADO" -ForegroundColor Green
    exit 0
}
else {
    Write-Host "`nQUALITY GATE REPROVADO - ANALISAR FALHAS" -ForegroundColor Red
    exit 1
}

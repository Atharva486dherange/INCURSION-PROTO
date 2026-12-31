$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $PSScriptRoot
$runtime = Join-Path $projectRoot '.local-runtime'
$backend = Join-Path $projectRoot 'backend'
$frontend = Join-Path $projectRoot 'frontend'
$python = Join-Path $backend '.venv/Scripts/python.exe'
$portableOllama = Join-Path $runtime 'ollama/ollama.exe'
[void](New-Item -ItemType Directory -Force -Path $runtime)

function Test-NagrikSetuPort([int]$Port) {
    return [bool](Get-NetTCPConnection -State Listen -LocalPort $Port -ErrorAction SilentlyContinue)
}

if (!(Test-Path -LiteralPath $python)) {
    throw 'Create the backend virtual environment and install requirements first. See README.md.'
}
if (!(Test-NagrikSetuPort 11434)) {
    $ollama = if (Test-Path -LiteralPath $portableOllama) { $portableOllama } else {
        (Get-Command ollama -ErrorAction Stop).Source
    }
    $env:OLLAMA_HOST = '127.0.0.1:11434'
    if (Test-Path -LiteralPath $portableOllama) {
        $env:OLLAMA_MODELS = Join-Path $runtime 'models'
    }
    Start-Process -FilePath $ollama -ArgumentList 'serve' -WorkingDirectory $projectRoot -WindowStyle Hidden `
        -RedirectStandardOutput (Join-Path $runtime 'ollama-output.log') `
        -RedirectStandardError (Join-Path $runtime 'ollama-error.log')
}
$env:AI_ENABLED = 'true'
$env:DATABASE_URL = 'sqlite:///' + ((Join-Path $runtime 'native.sqlite') -replace '\\', '/')
if (!(Test-NagrikSetuPort 8000)) {
    Push-Location $backend
    try {
        & $python -c 'from app.core.database import Base, engine; import app.models; Base.metadata.create_all(engine)'
        if ($LASTEXITCODE -ne 0) { throw 'Could not prepare the local database.' }
    } finally { Pop-Location }
    Start-Process -FilePath $python -ArgumentList '-m', 'uvicorn', 'app.main:app', '--host', '127.0.0.1', '--port', '8000' `
        -WorkingDirectory $backend -WindowStyle Hidden `
        -RedirectStandardOutput (Join-Path $runtime 'api-output.log') `
        -RedirectStandardError (Join-Path $runtime 'api-error.log')
}
if (!(Test-NagrikSetuPort 5173)) {
    Start-Process -FilePath (Get-Command npm.cmd).Source -ArgumentList 'run', 'dev', '--', '--host', '127.0.0.1', '--port', '5173' `
        -WorkingDirectory $frontend -WindowStyle Hidden `
        -RedirectStandardOutput (Join-Path $runtime 'web-output.log') `
        -RedirectStandardError (Join-Path $runtime 'web-error.log')
}
Write-Output 'NagrikSetu is starting at http://127.0.0.1:5173/ . Logs are in .local-runtime.'

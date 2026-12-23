param([Parameter(ValueFromRemainingArguments=$true)][string[]]$PainelArgs)
$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot 'tools/ambiente.ps1')
$PythonExe = Join-Path $PSScriptRoot '.venv-youtube/Scripts/python.exe'
if (-not (Test-Path -LiteralPath $PythonExe -PathType Leaf)) { $PythonExe = Resolve-EsePython -Root $PSScriptRoot }
if (-not $PythonExe) { exit 1 }
$env:PYTHONUTF8 = '1'
$env:PYTHONDONTWRITEBYTECODE = '1'
& $PythonExe -B (Join-Path $PSScriptRoot 'painel/servidor.py') @PainelArgs
exit $LASTEXITCODE

param([Parameter(ValueFromRemainingArguments=$true)][string[]]$YtArgs)
$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot 'tools/ambiente.ps1')
$PythonExe = Resolve-EsePython -Root $PSScriptRoot
if (-not $PythonExe) { exit 1 }
$env:PYTHONUTF8 = '1'
$env:PYTHONDONTWRITEBYTECODE = '1'
& $PythonExe -B (Join-Path $PSScriptRoot 'tools/youtube.py') @YtArgs
exit $LASTEXITCODE

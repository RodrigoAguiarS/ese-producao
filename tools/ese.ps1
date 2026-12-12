param(
    [Parameter(ValueFromRemainingArguments=$true)]
    [string[]]$PipelineArgs
)
$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent $PSScriptRoot
. (Join-Path $PSScriptRoot 'ambiente.ps1')
$PythonExe = Resolve-EsePython -Root $Root
if (-not $PythonExe) { exit 1 }
$env:PYTHONUTF8 = '1'
$env:PYTHONDONTWRITEBYTECODE = '1'
& $PythonExe -B (Join-Path $PSScriptRoot 'pipeline.py') @PipelineArgs
exit $LASTEXITCODE

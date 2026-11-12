param(
    [Parameter(ValueFromRemainingArguments=$true)]
    [string[]]$PipelineArgs
)
$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent $PSScriptRoot
$Config = Get-Content -Raw -Encoding UTF8 -LiteralPath (Join-Path $Root 'config/ambiente.local.json') | ConvertFrom-Json
$PythonExe = $Config.python
if (-not (Test-Path -LiteralPath $PythonExe)) {
    $PythonExe = (Get-Command python -ErrorAction Stop).Source
}
$env:PYTHONUTF8 = '1'
$env:PYTHONDONTWRITEBYTECODE = '1'
& $PythonExe -B (Join-Path $PSScriptRoot 'pipeline.py') @PipelineArgs
exit $LASTEXITCODE

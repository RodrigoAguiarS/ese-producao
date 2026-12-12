param([Parameter(ValueFromRemainingArguments=$true)][string[]]$YtArgs)
$ErrorActionPreference = 'Stop'
$Config = Get-Content -Raw -Encoding UTF8 -LiteralPath (Join-Path $PSScriptRoot 'config/ambiente.local.json') | ConvertFrom-Json
$PythonExe = $Config.python
if (-not (Test-Path -LiteralPath $PythonExe)) { $PythonExe = (Get-Command python -ErrorAction Stop).Source }
$env:PYTHONUTF8 = '1'
$env:PYTHONDONTWRITEBYTECODE = '1'
& $PythonExe -B (Join-Path $PSScriptRoot 'tools/youtube.py') @YtArgs
exit $LASTEXITCODE

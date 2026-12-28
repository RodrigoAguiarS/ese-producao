param(
    [Parameter(ValueFromRemainingArguments=$true)]
    [string[]]$PipelineArgs
)
$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent $PSScriptRoot
. (Join-Path $PSScriptRoot 'ambiente.ps1')
$Service = if ($PipelineArgs.Count -gt 0 -and $PipelineArgs[0] -in 'youtube', 'instagram') { $PipelineArgs[0].ToLower() }
$YoutubePython = Join-Path $Root '.venv-youtube/Scripts/python.exe'
if ($Service -and (Test-Path -LiteralPath $YoutubePython -PathType Leaf)) {
    $PythonExe = $YoutubePython
} else {
    $PythonExe = Resolve-EsePython -Root $Root
}
if (-not $PythonExe) { exit 1 }
$env:PYTHONUTF8 = '1'
$env:PYTHONDONTWRITEBYTECODE = '1'
if ($Service) {
    # Ambiente opcional próprio: nunca instalar pacotes no ambiente do Lemo.
    $ServiceArgs = @($PipelineArgs | Select-Object -Skip 1)
    & $PythonExe -B (Join-Path $PSScriptRoot "${Service}_api.py") @ServiceArgs
    exit $LASTEXITCODE
}
& $PythonExe -B (Join-Path $PSScriptRoot 'pipeline.py') @PipelineArgs
exit $LASTEXITCODE

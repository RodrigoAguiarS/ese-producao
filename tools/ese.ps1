param(
    [Parameter(ValueFromRemainingArguments=$true)]
    [string[]]$PipelineArgs
)
$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent $PSScriptRoot
. (Join-Path $PSScriptRoot 'ambiente.ps1')
$IsYoutube = $PipelineArgs.Count -gt 0 -and $PipelineArgs[0] -eq 'youtube'
$YoutubePython = Join-Path $Root '.venv-youtube/Scripts/python.exe'
if ($IsYoutube -and (Test-Path -LiteralPath $YoutubePython -PathType Leaf)) {
    $PythonExe = $YoutubePython
} else {
    $PythonExe = Resolve-EsePython -Root $Root
}
if (-not $PythonExe) { exit 1 }
$env:PYTHONUTF8 = '1'
$env:PYTHONDONTWRITEBYTECODE = '1'
if ($IsYoutube) {
    # Ambiente opcional próprio: nunca instalar pacotes no ambiente do Lemo.
    $YoutubeArgs = @($PipelineArgs | Select-Object -Skip 1)
    & $PythonExe -B (Join-Path $PSScriptRoot 'youtube_api.py') @YoutubeArgs
    exit $LASTEXITCODE
}
& $PythonExe -B (Join-Path $PSScriptRoot 'pipeline.py') @PipelineArgs
exit $LASTEXITCODE

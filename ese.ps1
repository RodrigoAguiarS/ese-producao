param([Parameter(ValueFromRemainingArguments=$true)][string[]]$PipelineArgs)
& (Join-Path $PSScriptRoot 'tools/ese.ps1') @PipelineArgs
exit $LASTEXITCODE

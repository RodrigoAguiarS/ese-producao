param([Parameter(ValueFromRemainingArguments=$true)][string[]]$PipelineArgs)
& (Join-Path $PSScriptRoot '../../ese.ps1') @PipelineArgs --canal e_se
exit $LASTEXITCODE

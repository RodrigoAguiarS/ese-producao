$ErrorActionPreference='Stop'
$producerRoot=Split-Path (Split-Path $PSScriptRoot -Parent) -Parent
& (Join-Path $producerRoot 'ese.ps1') run (Split-Path $PSScriptRoot -Leaf) validate
if ($LASTEXITCODE -ne 0) {exit $LASTEXITCODE}

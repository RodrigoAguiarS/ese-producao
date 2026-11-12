$ErrorActionPreference='Stop'
$root=Split-Path (Split-Path $PSScriptRoot -Parent) -Parent
& "$root\ese.ps1" run terra-temperatura-aumentasse-20-graus validate
exit $LASTEXITCODE

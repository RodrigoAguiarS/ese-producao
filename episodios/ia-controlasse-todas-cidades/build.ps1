$ErrorActionPreference='Stop'
$root=Split-Path (Split-Path $PSScriptRoot -Parent) -Parent
& "$root\ese.ps1" run ia-controlasse-todas-cidades validate
exit $LASTEXITCODE

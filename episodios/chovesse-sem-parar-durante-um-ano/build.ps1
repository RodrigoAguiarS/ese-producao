$ErrorActionPreference='Stop'
$root=Split-Path (Split-Path $PSScriptRoot -Parent) -Parent
& "$root\ese.ps1" run chovesse-sem-parar-durante-um-ano validate
exit $LASTEXITCODE

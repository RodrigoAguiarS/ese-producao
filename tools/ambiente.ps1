# Resolução do Python para os wrappers; a mesma regra de tools/ambiente.py:
#   python configurado em config/ambiente.local.json  >  python do PATH (somente se nada foi configurado).
# Valor configurado e inexistente é erro: nunca há fallback silencioso para outro Python.
# Compatível com Windows PowerShell 5.1. Não instala nada e não imprime outros campos do JSON.
function Resolve-EsePython {
    param([Parameter(Mandatory = $true)][string]$Root)
    $configPath = Join-Path $Root 'config/ambiente.local.json'
    $configured = $null
    if (Test-Path -LiteralPath $configPath -PathType Leaf) {
        try {
            $config = Get-Content -Raw -Encoding UTF8 -LiteralPath $configPath | ConvertFrom-Json
        } catch {
            [Console]::Error.WriteLine('ERRO: config/ambiente.local.json não é um JSON válido; corrija a sintaxe.')
            return $null
        }
        if ($null -ne $config -and $config.PSObject.Properties['python']) { $configured = [string]$config.python }
    }
    if ($configured -and $configured.Trim()) {
        $configured = $configured.Trim()
        if (Test-Path -LiteralPath $configured -PathType Leaf) { return $configured }
        $command = Get-Command $configured -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
        if ($command) { return $command.Source }
        [Console]::Error.WriteLine("ERRO: python configurado em config/ambiente.local.json não existe: $configured. Corrija o caminho ou remova a chave para usar o python do PATH.")
        return $null
    }
    $found = Get-Command python -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
    if (-not $found) {
        [Console]::Error.WriteLine('ERRO: python não configurado em config/ambiente.local.json e ausente do PATH. Veja config/ambiente.exemplo.json.')
        return $null
    }
    return $found.Source
}

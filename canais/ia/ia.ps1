param([Parameter(ValueFromRemainingArguments=$true)][string[]]$PipelineArgs)
$ErrorActionPreference = 'Stop'
$ChannelRoot = $PSScriptRoot
$SharedRoot = Split-Path -Parent (Split-Path -Parent $ChannelRoot)

function Read-ProfileJson([string]$RelativePath) {
    $Path = Join-Path $ChannelRoot $RelativePath
    if (-not (Test-Path -LiteralPath $Path -PathType Leaf)) { throw "Arquivo do perfil ausente: $RelativePath" }
    return Get-Content -LiteralPath $Path -Raw -Encoding UTF8 | ConvertFrom-Json
}

try {
    $Action = if ($PipelineArgs.Count) { $PipelineArgs[0] } else { 'check' }
    $Channel = Read-ProfileJson 'config/canal.json'
    $Editorial = Read-ProfileJson 'config/yt-script.json'
    $Visual = Read-ProfileJson 'config/visual.json'
    $Captions = Read-ProfileJson 'config/legendas.json'
    $Template = Read-ProfileJson 'config/pipeline-template.json'
    $ProfileChecks = [ordered]@{
        channel_id = $Channel.channel_id -eq 'ia'
        vertical = $Channel.perfis.'short-vertical'.width -eq 1080 -and $Channel.perfis.'short-vertical'.height -eq 1920
        duration = $Channel.perfis.'short-vertical'.preferred_duration -eq 60 -and ($Channel.perfis.'short-vertical'.duration_range -join ',') -eq '45,65'
        model = $Channel.elevenlabs.model_id -eq 'eleven_multilingual_v2'
        fixed_voice = $Channel.voice -match '^[A-Za-z0-9]{20,64}$'
        voice_settings = $Channel.elevenlabs.voice_settings.stability -eq 0.50 -and $Channel.elevenlabs.voice_settings.speed -eq 1.0 -and $Channel.hook_voice_settings.stability -eq 0.40 -and $Channel.elevenlabs.voice_settings.style -eq 0.15 -and $Channel.elevenlabs.voice_settings.use_speaker_boost -eq $true
        timestamps = $Channel.tts_endpoint -eq 'with-timestamps' -and $Captions.source -eq 'elevenlabs-with-timestamps'
        captions = $Captions.burn_in -eq $true -and $Captions.highlight_active_word -eq $true -and $Captions.words_per_block.min -eq 3 -and $Captions.words_per_block.max -eq 4
        branding = $Channel.official_outro -eq $false -and $Channel.branding.logo -eq $false -and $Channel.branding.opening_sting -eq $false -and $Visual.logo -eq $false -and $Visual.opening_sting -eq $false
        opening = $Editorial.hook_seconds -eq 3 -and $Editorial.title_first -eq $false -and $Visual.first_three_seconds.greeting -eq $false
        cta = $Editorial.closing_invite -match '(?i)salv' -and $Editorial.closing_invite -match '(?i)coment' -and $Editorial.closing_invite -notmatch '(?i)inscrev'
        spend_locked = $Channel.voice_max_new_characters -eq 0 -and $Channel.elevenlabs.max_new_characters -eq 0
        isolated_root = $ChannelRoot -ne $SharedRoot
        editorial_files = (Test-Path -LiteralPath (Join-Path $ChannelRoot 'config/voice.md') -PathType Leaf) -and (Test-Path -LiteralPath (Join-Path $ChannelRoot 'prompts/yt-script.md') -PathType Leaf)
    }
    $Failures = @($ProfileChecks.Keys | Where-Object { $ProfileChecks[$_] -ne $true })
    if ($Failures.Count) { throw ('Perfil inconsistente: ' + ($Failures -join ', ')) }
    . (Join-Path $SharedRoot 'tools/ambiente.ps1')
    $PythonExe = Resolve-EsePython -Root $SharedRoot
    if (-not $PythonExe) { exit 1 }
    $StageScript = Join-Path $ChannelRoot 'tools/stages.py'

    if ($Action -eq 'perfil') {
        if ($PipelineArgs.Count -gt 1) { throw 'Uso: ia.ps1 perfil' }
        $Channel | ConvertTo-Json -Depth 12
        exit 0
    }
    if ($Action -eq 'check') {
        if ($PipelineArgs.Count -gt 2 -or ($PipelineArgs.Count -eq 2 -and $PipelineArgs[1] -ne '--production')) { throw 'Uso: ia.ps1 check [--production]' }
        $Ready = $Channel.production_ready -eq $true -and $Template.production_ready -eq $true -and $Template.steps.Count -gt 0
        if ($Ready) {
            $StageCheck = & $PythonExe -B -X utf8 $StageScript check --root $ChannelRoot
            if ($LASTEXITCODE -ne 0) { throw ('Integracao inconsistente: ' + ($StageCheck -join ' ')) }
        }
        [ordered]@{ ok = $true; channel = $Channel.channel_id; root = $ChannelRoot; checks = $ProfileChecks; production_ready = $Ready; status = $Channel.integration_status } | ConvertTo-Json -Depth 8
        if ($PipelineArgs.Count -eq 2 -and -not $Ready) { throw 'Producao bloqueada: integracao compartilhada, TTS com timestamps e render deste perfil ainda pendentes. Consulte README.md.' }
        exit 0
    }
    if ($Action -eq 'pronuncia') {
        if ($PipelineArgs.Count -ne 1) { throw 'Uso: ia.ps1 pronuncia' }
        & $PythonExe -B -X utf8 $StageScript pronuncia --root $ChannelRoot
        exit $LASTEXITCODE
    }
    if ($Action -notin @('new', 'run', 'status', 'doctor', 'list', 'contexto', 'approve', 'init', 'plan')) { throw 'Comando desconhecido. Use check, perfil, pronuncia, new, run, status, doctor, list, contexto, approve, init ou plan.' }
    # Bloquear antes de criar episodio, checkpoint, log ou chamar qualquer servico pago.
    if ($Channel.production_ready -ne $true -or $Template.production_ready -ne $true -or $Template.steps.Count -eq 0) {
        throw 'Producao ainda indisponivel. O perfil esta configurado, mas o diff de integracao precisa ser aprovado e implementado. Nenhum episodio foi criado.'
    }
    if ($Action -in @('init', 'plan')) {
        if ($PipelineArgs.Count -ne 2) { throw ('Uso: ia.ps1 ' + $Action + ' SLUG') }
        if ($Action -eq 'init') {
            & $PythonExe -B -X utf8 $StageScript init --root $ChannelRoot --episode $PipelineArgs[1]
        } else {
            & $PythonExe -B -X utf8 $StageScript voice --root $ChannelRoot --episode $PipelineArgs[1] --plan
        }
        exit $LASTEXITCODE
    }
    & $PythonExe -B -X utf8 (Join-Path $SharedRoot 'tools/pipeline.py') --root $ChannelRoot @PipelineArgs
    $ResultCode = $LASTEXITCODE
    if ($ResultCode -eq 0 -and $Action -eq 'new') {
        & $PythonExe -B -X utf8 $StageScript init --root $ChannelRoot --episode $PipelineArgs[1]
        $ResultCode = $LASTEXITCODE
    }
    exit $ResultCode
} catch {
    [Console]::Error.WriteLine('ERRO: ' + $_.Exception.Message)
    exit 1
}

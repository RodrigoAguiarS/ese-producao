"""Adaptadores do canal de IA; motor, yt-script, ASR e render compartilhados."""
from __future__ import annotations

import argparse
import base64
import binascii
import difflib
import json
import math
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile
import urllib.error
import urllib.request
import wave

SHARED = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(SHARED / 'tools'))
import ambiente
import episodios
import tecnico
import voz
import yt_script
from cache import atomic_json, digest, digest_file, inside, read_json
from pipeline import Pipeline

CHANNEL = 'ia'
KINDS = {'animated_text', 'bar_chart', 'line_chart', 'comparison', 'simple_diagram'}
MAX_UNIT = 3  # palavras de `text` que um único trecho falado pode cobrir na legenda
PRONUNCIATION = 'config/pronuncia.json'
BLOCK_GAP = .45  # respiro entre blocos do roteiro, onde tocam os efeitos (nunca sobre o começo de uma palavra)
# Efeitos de interface: (instante dentro do respiro, tipo). Digitação, enter e a saída aparecendo.
SFX_PATTERN = ((.03, 'key'), (.09, 'key'), (.14, 'key'), (.21, 'key'), (.28, 'enter'), (.37, 'output'))
# Pico de cada efeito em dBFS na mix anterior à masterização.
SFX_PEAK_DB = {'key': -22., 'enter': -18., 'output': -20.}
LOOP_LIMITS = {'mean': 3., 'changed': .01}  # primeiro × último quadro, fora da faixa da legenda


def number(value):
    return type(value) in (int, float) and math.isfinite(value)


def alignment_words(alignment):
    """ElevenLabs character alignment -> words, without estimated timestamps."""
    if not isinstance(alignment, dict):
        raise ValueError('Alinhamento ausente; não estimar timestamps.')
    chars = alignment.get('characters')
    starts = alignment.get('character_start_times_seconds')
    ends = alignment.get('character_end_times_seconds')
    if (not isinstance(chars, list) or not chars or not isinstance(starts, list)
            or not isinstance(ends, list) or len(chars) != len(starts) or len(chars) != len(ends)):
        raise ValueError('Arrays de alinhamento inválidos.')
    words, token, a, b, previous = [], '', None, None, -1.
    for char, start, end in zip(chars, starts, ends):
        if (not isinstance(char, str) or len(char) != 1 or not number(start) or not number(end)
                or start < 0 or end < start or start + 1e-7 < previous):
            raise ValueError('Alinhamento não monotônico ou não finito.')
        previous = start
        if char.isspace():
            if token:
                words.append({'word': token, 'start': a, 'end': b})
                token, a, b = '', None, None
        else:
            token += char
            a = start if a is None else a
            b = end if b is None else max(b, end)
    if token:
        words.append({'word': token, 'start': a, 'end': b})
    if not words or any(w['end'] <= w['start'] for w in words):
        raise ValueError('Alinhamento não contém palavras com duração positiva.')
    if any(a['end'] > b['start'] + .05 for a, b in zip(words, words[1:])):
        raise ValueError('Palavras se sobrepõem no alinhamento.')
    return words


def caption_words(text, spoken):
    """Palavras da legenda: a grafia de `text` nos tempos reais do que foi dito (`say`).

    Palavra igual ou trocada uma por uma mantém o próprio tempo. Quando a contagem difere ("ChatGPT" dito
    "tchat gê pê tê"), o trecho vira um bloco só, do primeiro ao último som, sem tempo estimado.
    """
    shown = text.split()
    if shown == [w['word'] for w in spoken]:
        return spoken

    def bare(token):
        return ''.join(ch for ch in token.casefold() if ch.isalnum()) or token

    matcher = difflib.SequenceMatcher(None, [bare(t) for t in shown], [bare(w['word']) for w in spoken],
                                      autojunk=False)
    groups = []
    for tag, i1, i2, j1, j2 in matcher.get_opcodes():
        if tag == 'equal' or (tag == 'replace' and i2 - i1 == j2 - j1):
            groups.extend(([shown[i1 + k]], [spoken[j1 + k]]) for k in range(i2 - i1))
        else:
            groups.append((shown[i1:i2], spoken[j1:j2]))
    merged, loose_text, loose_sound = [], [], []
    for tokens, sounds in groups:
        if tokens and sounds:
            merged.append((loose_text + tokens, loose_sound + sounds))
            loose_text, loose_sound = [], []
        elif merged:  # sobra de um lado só: pertence à palavra anterior
            merged[-1][0].extend(tokens)
            merged[-1][1].extend(sounds)
        else:
            loose_text += tokens
            loose_sound += sounds
    if not merged or any(len(tokens) > MAX_UNIT for tokens, _ in merged):
        raise ValueError('`say` difere demais de `text` para legendar; mudar só o nome ou a sigla: ' + text)
    return [{'word': ' '.join(tokens), 'start': sounds[0]['start'], 'end': sounds[-1]['end']}
            for tokens, sounds in merged]


def group_words(words):
    """Partition the whole narration into 3/4 words; prefer sentence boundaries."""
    n = len(words)
    if not n:
        raise ValueError('Narração sem palavras.')
    if n < 3:
        return [words[:]]  # complete narration shorter than three words
    best = {n: (0., [])}
    for i in range(n - 1, -1, -1):
        options = []
        for size in (3, 4):
            j = i + size
            if j in best:
                punctuation = bool(re.search(r'[.!?;:]$', words[j - 1]['word']))
                cost, sizes = best[j]
                options.append((cost + (0 if punctuation else .2) + (.01 if size == 3 else 0), [size] + sizes))
        if options:
            best[i] = min(options, key=lambda entry: entry[0])
    if 0 not in best:
        raise ValueError('Não é possível dividir esta narração em blocos de 3–4 palavras.')
    result, cursor = [], 0
    for size in best[0][1]:
        result.append(words[cursor:cursor + size])
        cursor += size
    return result


def pronunciation(root):
    """Dicionário de pronúncia do canal: regras no repositório e o registro feito na ElevenLabs."""
    data = read_json(Path(root) / PRONUNCIATION)
    rules = data.get('regras')
    if (not isinstance(data.get('nome'), str) or not isinstance(rules, dict) or not rules
            or any(not str(k).strip() or not isinstance(v, str) or not v.strip() for k, v in rules.items())):
        raise ValueError('config/pronuncia.json exige "nome" e "regras" (palavra: pronúncia).')
    return data


def rules_digest(data):
    return digest(data['regras'])


def locators(data):
    """Referência que vai em cada pedido de voz. Recusa dicionário não cadastrado ou mudado depois do cadastro."""
    remote = data.get('elevenlabs') or {}
    if not remote.get('pronunciation_dictionary_id') or remote.get('regras_sha256') != rules_digest(data):
        raise ValueError('Dicionário de pronúncia não cadastrado ou desatualizado: executar ia.ps1 pronuncia.')
    return [{'pronunciation_dictionary_id': remote['pronunciation_dictionary_id'], 'version_id': remote['version_id']}]


def applied_rules(data, text):
    """Regras que mudam esta fala (palavra inteira, com a mesma caixa, como no dicionário de alias)."""
    return {word: spoken for word, spoken in data['regras'].items()
            if re.search(r'(?<!\w)' + re.escape(word) + r'(?!\w)', text)}


def register_pronunciation(root):
    """Cadastra as regras como dicionário de alias na ElevenLabs (sem gerar voz, sem custo de caracteres)."""
    data = pronunciation(root)
    if (data.get('elevenlabs') or {}).get('regras_sha256') == rules_digest(data):
        print('Dicionário já cadastrado com estas regras; nada a fazer.')
        return data
    body = {'name': data['nome'], 'rules': [{'type': 'alias', 'string_to_replace': word, 'alias': spoken}
                                            for word, spoken in data['regras'].items()]}
    request = urllib.request.Request(
        'https://api.elevenlabs.io/v1/pronunciation-dictionaries/add-from-rules',
        data=json.dumps(body, ensure_ascii=False).encode('utf-8'),
        headers={'xi-api-key': voz.elevenlabs_api_key(), 'Content-Type': 'application/json'}, method='POST')
    try:
        with urllib.request.urlopen(request, timeout=60) as response:
            result = json.loads(response.read().decode('utf-8'))
    except urllib.error.HTTPError as exc:
        detail = exc.read().decode('utf-8', 'replace')[:300]
        raise ValueError(f'ElevenLabs recusou o dicionário (HTTP {exc.code}): {detail}') from None
    data['elevenlabs'] = {'pronunciation_dictionary_id': result['id'], 'version_id': result['version_id'],
                          'regras_sha256': rules_digest(data)}
    atomic_json(Path(root) / PRONUNCIATION, data)
    print(f'Dicionário cadastrado: {result["id"]}, {len(data["regras"])} regras.')
    return data


def sfx_events(boundaries):
    """Instantes dos efeitos para cada respiro entre blocos; a página anima a digitação nos mesmos instantes."""
    return [{'t': round(start + offset, 4), 'kind': kind} for start in boundaries for offset, kind in SFX_PATTERN]


def sfx_sound(kind, sr):
    """Sons curtos e tonais, sem ruído: tecla, enter e a saída aparecendo. Determinísticos."""
    import numpy as np
    length, partials, decay = {'key': (.022, ((1850, 1.), (3100, .45)), .004),
                               'enter': (.06, ((190, 1.), (920, .5)), .014),
                               'output': (.07, ((880, 1.), (1320, .8)), .022)}[kind]
    at = np.arange(round(length * sr)) / sr
    wave_ = sum(gain * np.sin(2 * np.pi * freq * at) for freq, gain in partials) * np.exp(-at / decay)
    ramp = max(1, round(.0015 * sr))
    wave_[:ramp] *= np.linspace(0, 1, ramp)
    wave_[-ramp:] *= np.linspace(1, 0, ramp)
    return wave_ / np.max(np.abs(wave_)) * 10 ** (SFX_PEAK_DB[kind] / 20)


def loop_difference(first, last, safe_bottom):
    """Compara o primeiro e o último quadro, ignorando a faixa onde a legenda é desenhada."""
    import numpy as np
    from PIL import Image
    a, b = (np.asarray(Image.open(p).convert('RGB'), dtype=np.int16).copy() for p in (first, last))
    if a.shape != b.shape:
        raise ValueError('Quadros do loop com tamanhos diferentes.')
    bottom = a.shape[0] - safe_bottom
    for frame in (a, b):
        frame[max(0, bottom - 240):bottom + 10] = 0
    delta = np.abs(a - b)
    mean, changed = float(delta.mean()), float((delta.max(axis=2) > 32).mean())
    return {'mean': round(mean, 3), 'changed': round(changed, 4),
            'ok': mean <= LOOP_LIMITS['mean'] and changed <= LOOP_LIMITS['changed']}


def loop_check(c, target):
    """Extrai o primeiro e o último quadro do vídeo e confere se o fim emenda no começo."""
    with tempfile.TemporaryDirectory(prefix='loop-', dir=c.episode) as folder:
        first, last = Path(folder) / 'first.png', Path(folder) / 'last.png'
        c.call([c.env['ffmpeg'], '-y', '-v', 'error', '-i', target, '-frames:v', '1', first])
        # Sobrescreve a mesma imagem até o fim: sobra o último quadro.
        c.call([c.env['ffmpeg'], '-y', '-v', 'error', '-sseof', '-0.5', '-i', target, '-update', '1', last])
        return loop_difference(first, last, c.visual['safe_area']['bottom'])


def validate_visual(visual):
    if not isinstance(visual, dict) or visual.get('type') not in KINDS:
        raise ValueError('Cada beat exige visual.type suportado pelo perfil.')
    for key in ('title', 'caption'):
        value = visual.get(key, '')
        if not isinstance(value, str) or len(value) > 120:
            raise ValueError('Texto visual inválido: ' + key)
    data = visual.get('data', [])
    if not isinstance(data, list) or len(data) > 6:
        raise ValueError('Gráfico/diagrama deve ter até seis elementos.')
    for item in data:
        if (not isinstance(item, dict) or not isinstance(item.get('label'), str)
                or not item['label'].strip() or len(item['label']) > 28):
            raise ValueError('Rótulo visual inválido.')
        if visual['type'] in ('bar_chart', 'line_chart', 'comparison') and not number(item.get('value')):
            raise ValueError('Valor de gráfico inválido.')
    if visual['type'] in ('bar_chart', 'line_chart', 'comparison'):
        unit = visual.get('unit')
        if (len(data) < 2 or type(visual.get('illustrative')) is not bool
                or not isinstance(unit, str) or not unit.strip() or len(unit) > 16):
            raise ValueError('Gráfico exige dados, unidade e identificação de simulação.')
        if not visual['illustrative'] and not visual.get('source'):
            raise ValueError('Dados reais exigem fonte declarada.')
    return dict(visual, data=data)


class Context:
    def __init__(self, root, episode):
        self.root = Path(root).resolve()
        self.cfg = read_json(self.root / 'config/canal.json')
        if self.cfg.get('channel_id') != CHANNEL:
            raise ValueError('Adaptador exclusivo do canal ia; não executar sobre o E SE.')
        self.env, _ = ambiente.load(self.root)
        self.shared = Path(self.env.get('shared_root', SHARED)).resolve()
        self.lib = Path(self.env['lemo_root']).resolve()
        if self.root == self.shared or inside(self.root, self.lib):
            raise ValueError('A raiz do canal de IA não pode ser a pipeline original ou o Lemo.')
        self.episode = episodios.resolve(self.root, episode)
        self.manifest = read_json(self.episode / 'episode.json')
        if self.manifest.get('channel_id') != CHANNEL:
            raise ValueError('Manifesto não pertence ao canal de IA.')
        self.visual = read_json(self.root / 'config/visual.json')
        self.captions = read_json(self.root / 'config/legendas.json')
        self.editorial = read_json(self.root / 'config/yt-script.json')

    def path(self, name):
        candidate = self.episode / name
        if not inside(candidate, self.episode):
            raise ValueError('Saída fora do episódio: ' + str(name))
        return candidate

    def write(self, name, data):
        atomic_json(self.path(name), data)

    def text(self, name, content):
        path = self.path(name)
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(content, encoding='utf-8')

    def pipeline(self):
        return Pipeline(self.root, self.episode)

    def call(self, args):
        return tecnico.call(self.pipeline(), args)

    def current(self):
        yt_script.assert_current(self.root, self.episode, self.manifest)


def init(c):
    """Finish a new empty episode; never rewrite populated media or old episodes."""
    params = c.manifest['params']
    if (c.episode / 'audio/voice/dur.json').exists():
        raise ValueError('init aceita somente episódio ainda sem voz.')
    params.setdefault('voice_max_new_characters', 0)
    params.setdefault('asr_prompt', 'Português brasileiro. Inteligência artificial: ChatGPT, Claude, Gemini, chatbot, prompt, deepfake.')
    # O estilo é fixo no canal; o FPS continua sendo o do STYLE.md, citado na direção.
    c.manifest['style'] = c.cfg['estilo_fixo']
    c.write('episode.json', c.manifest)
    reports = {
        'audio-review.md': '# Revisão sonora\n\n## Evidências inspecionadas\n\nNenhuma ainda.\n\n'
                           '## Não inspecionado\n\nAudição em celular e fone pendente do usuário.\n',
        'visual-review.md': '# Revisão visual\n\n## Evidências inspecionadas\n\nNenhuma ainda.\n\n'
                            '## Não inspecionado\n\ncontact-sheet.jpg e stills/proof/ ainda não gerados.\n',
        'final-review.md': '# Revisão final\n\n## Estado da revisão final\nPENDENTE\nReprodução contínua: não\n\n'
                          '## Evidências inspecionadas\n\nNenhuma ainda.\n\n'
                          '## Não inspecionado\n\nMP4 final e materiais de publicação.\n',
    }
    for name, content in reports.items():
        if not c.path('validation/' + name).exists():
            c.text('validation/' + name, content)
    print(f'Episódio do canal de IA configurado no estilo {c.cfg["estilo_fixo"]}; preencher a direção e executar yt-script antes da voz.')


def check_profile(root):
    root = Path(root).resolve()
    cfg = read_json(root / 'config/canal.json')
    template = read_json(root / 'config/pipeline-template.json')
    if cfg.get('channel_id') != CHANNEL or template.get('channel_id') != CHANNEL:
        raise ValueError('Canal ou template incorreto.')
    expected = ['tools/stages.py', 'templates/legendas.mjs', 'config/catalogo-estilos.json',
                'config/visual.json', 'config/legendas.json', 'config/voice.md', 'prompts/yt-script.md', PRONUNCIATION]
    missing = [name for name in expected if not (root / name).is_file()]
    if missing or not template.get('steps'):
        raise ValueError('Integração incompleta: ' + ', '.join(missing))
    ids = {step['id'] for step in template['steps']}
    if not {'script-check', 'direction', 'voice', 'subtitles', 'render', 'audio-review', 'master', 'validate'} <= ids:
        raise ValueError('Grafo incompleto.')
    if not template['steps'][0]['inputs']:
        raise ValueError('Insumos não declarados.')
    if not cfg.get('estilo_fixo') or cfg.get('catalogo', {}).get('estilo_padrao') != cfg['estilo_fixo']:
        raise ValueError('Estilo fixo ausente ou diferente do estilo padrão do catálogo.')
    pronunciation(root)
    print(json.dumps({'ok': True, 'channel': CHANNEL, 'stages': len(ids)}, ensure_ascii=False))


def preflight(c):
    c.current()
    check_profile(c.root)
    if c.manifest.get('style') != c.cfg['estilo_fixo']:
        raise ValueError(f'O canal usa só o estilo {c.cfg["estilo_fixo"]}; corrigir "style" no episode.json.')
    locators(pronunciation(c.root))  # o cadastro precisa estar em dia antes de comprar voz
    params = c.manifest['params']
    prof = c.cfg['perfis'][c.manifest['perfil']]
    if (params['width'], params['height']) != (prof['width'], prof['height']):
        raise ValueError('Executar init: formato difere do perfil.')
    if params['voice_provider'] != 'elevenlabs' or params['voice'] != c.cfg['voice']:
        raise ValueError('O canal exige sua voz fixa ElevenLabs.')
    if params['elevenlabs'] != c.cfg['elevenlabs']:
        raise ValueError('Parâmetros TTS diferem do perfil. Autorizar lote apenas em voice_max_new_characters.')
    plan = read_json(c.path(yt_script.PLAN))
    for beat in plan['beats']:
        if beat.get('visual') is not None:
            validate_visual(beat['visual'])
    lines = read_json(c.path('lines.json'))
    first = ' '.join(line['text'] for line in lines[:2]).casefold()
    if any(term.casefold() in first for term in c.editorial.get('forbidden_opening', [])):
        raise ValueError('Saudação ou CTA proibido na abertura.')
    missing = ambiente.problems(ambiente.resolve(c.root))
    if missing:
        raise ValueError('Ambiente inválido: ' + '; '.join(missing))
    # Mesmas verificações do E SE: estilo do Lemo, catálogo, FPS citado do STYLE.md e tratamento (três estruturas,
    # estudo do demo, plano de planos). Grava validation/preflight.json; o bloco do canal é acrescentado abaixo.
    from preflight import preflight as shared_preflight
    shared_preflight(c.pipeline())
    report = read_json(c.path('validation/preflight.json'))
    report['canal'] = {'channel': CHANNEL, 'profile_sha256': digest_file(c.root / 'config/canal.json'),
                            'limits': 'Não comprova qualidade editorial, disponibilidade da API nem audição.'}
    c.write('validation/preflight.json', report)


def voice_jobs(c):
    c.current()
    lines = read_json(c.path('lines.json'))
    plan = read_json(c.path(yt_script.PLAN))
    hook_ids = {ident for beat in plan['beats'] if beat['phase'] == 'hook' for ident in beat['line_ids']}
    effective = []
    for line in lines:
        if line.get('voice', c.cfg['voice']) != c.cfg['voice']:
            raise ValueError('Não trocar a voz fixa na fala ' + line['id'])
        settings = c.cfg['elevenlabs']['voice_settings'].copy()
        if line['id'] in hook_ids:
            settings.update(c.cfg['hook_voice_settings'])
        if line.get('elevenlabs_voice_settings', settings) != settings:
            raise ValueError('Sobrescrita TTS diverge do perfil na fala ' + line['id'])
        effective.append(dict(line, elevenlabs_voice_settings=settings))
    params = dict(c.manifest['params'])
    if (params.get('voice') != c.cfg['voice'] or params.get('voice_provider') != 'elevenlabs'
            or params.get('elevenlabs') != c.cfg['elevenlabs']):
        raise ValueError('Voz/modelo do episódio divergem do perfil do canal de IA.')
    limit = params.get('voice_max_new_characters', 0)
    if type(limit) is not int or limit < 0:
        raise ValueError('voice_max_new_characters deve ser inteiro não negativo.')
    params['elevenlabs'] = dict(c.cfg['elevenlabs'], max_new_characters=limit)
    # Reuse validation/payload construction without touching the legacy download path.
    jobs, _ = voz._elevenlabs_jobs(c.root, params, effective)
    data = pronunciation(c.root)
    dictionary = locators(data)
    folder = c.root / 'cache/voice/with-timestamps'
    if not inside(folder, c.root):
        raise ValueError('Cache de voz aponta para fora do canal.')
    for n, job in enumerate(jobs):
        identity = {'endpoint': 'with-timestamps', 'request': job['key'], 'version': 1}
        rules = applied_rules(data, job['payload']['text'])
        if rules:
            # Só a fala que usa uma regra leva o dicionário: acrescentar palavra não recompra as outras tomadas.
            job['payload']['pronunciation_dictionary_locators'] = dictionary
            identity['pronunciation'] = rules
        # Falas vizinhas dão continuidade de entonação. Ficam fora da identidade da tomada: refazer uma
        # fala não recompra as duas ao lado.
        for field, near in (('previous_text', n - 1), ('next_text', n + 1)):
            if 0 <= near < len(lines):
                job['payload'][field] = lines[near].get('say', lines[near]['text'])
        job['key'] = digest(identity)
        for field, suffix in (('source', '.mp3'), ('meta', '.json'), ('pending', '.pending.json'),
                              ('alignment', '.alignment.json')):
            job[field] = folder / (job['key'] + suffix)
        job['cached'] = cached_job(job)
        if job['pending'].exists() and not job['cached']:
            raise ValueError('Cobrança incerta em ' + job['id'] + '; conferir histórico antes de repetir.')
        if not job['cached'] and any(job[name].exists() for name in ('source', 'meta', 'alignment')):
            raise ValueError('Cache incompleto/corrompido em ' + job['id'] +
                             '; recuperar áudio/alinhamento adquirido antes de autorizar nova cobrança.')
    unique = {job['key']: job for job in jobs if not job['cached']}
    return jobs, {'provider': 'elevenlabs', 'endpoint': 'with-timestamps', 'takes': len(jobs),
                  'cached_takes': sum(j['cached'] for j in jobs), 'new_requests': len(unique),
                  'new_characters': sum(len(j['payload']['text']) for j in unique.values()),
                  'max_new_characters': limit}


def cached_job(job):
    try:
        meta = read_json(job['meta'])
        alignment_words(read_json(job['alignment']))
        return (job['source'].is_file() and job['source'].stat().st_size > 0
                and meta['sha256'] == digest_file(job['source'])
                and meta['alignment_sha256'] == digest_file(job['alignment']))
    except (OSError, ValueError, KeyError):
        return False


def download_timestamps(job, key):
    folder = job['source'].parent
    folder.mkdir(parents=True, exist_ok=True)
    try:
        with job['pending'].open('x', encoding='utf-8') as pending:
            json.dump({'id': job['id'], 'request': job['key'], 'endpoint': 'with-timestamps'}, pending)
    except FileExistsError:
        raise ValueError('Requisição já pendente; conferir consumo antes de repetir.') from None
    request = urllib.request.Request(
        'https://api.elevenlabs.io/v1/text-to-speech/' + job['voice'] +
        '/with-timestamps?output_format=mp3_44100_128',
        data=json.dumps(job['payload'], ensure_ascii=False).encode('utf-8'),
        headers={'xi-api-key': key, 'Content-Type': 'application/json', 'Accept': 'application/json'},
        method='POST')
    try:
        with urllib.request.urlopen(request, timeout=120) as response:
            result = json.loads(response.read().decode('utf-8'))
            request_id = response.headers.get('request-id')
            cost = response.headers.get('character-cost')
        audio = base64.b64decode(result['audio_base64'], validate=True)
        if not audio:
            raise ValueError('Áudio vazio.')
        # Preserve purchased bytes even when the alignment/decoding needs diagnosis.
        fd, temp = tempfile.mkstemp(prefix='tts-', suffix='.mp3', dir=folder)
        with os.fdopen(fd, 'wb') as out:
            out.write(audio)
        os.replace(temp, job['source'])
        alignment = result.get('normalized_alignment') or result.get('alignment')
        alignment_words(alignment)
        atomic_json(job['alignment'], alignment)
        atomic_json(job['meta'], {'sha256': digest_file(job['source']),
                    'alignment_sha256': digest_file(job['alignment']),
                    'request_id': request_id, 'reported_credit_cost': cost,
                    'model_id': job['payload']['model_id'], 'voice': job['voice']})
        job['pending'].unlink(missing_ok=True)
    except urllib.error.HTTPError as exc:
        if 400 <= exc.code < 500:
            job['pending'].unlink(missing_ok=True)
        raise ValueError(f'ElevenLabs HTTP {exc.code}; fala {job["id"]}; sem repetição automática.') from None
    except (urllib.error.URLError, TimeoutError, OSError, ValueError, KeyError, binascii.Error):
        raise ValueError('TTS sem resultado confirmado na fala ' + job['id'] +
                         '; preservar cache e conferir histórico/consumo antes de repetir.') from None


def _voice(c, plan_only=False):
    jobs, plan = voice_jobs(c)
    print(json.dumps(plan, ensure_ascii=False), flush=True)
    if plan_only:
        return plan
    if plan['new_characters'] > plan['max_new_characters']:
        raise ValueError('Lote excede teto autorizado; executar voice --plan antes de autorizar caracteres.')
    key = voz.elevenlabs_api_key() if plan['new_requests'] else None
    version = c.call([c.env['ffmpeg'], '-version']).stdout.splitlines()[0]
    durations, words, usage = {}, {}, []
    for job in jobs:
        generated = not cached_job(job)
        if generated:
            download_timestamps(job, key)
        conversion = digest({'audio': digest_file(job['source']), 'ffmpeg': version,
                             'format': 'pcm16-mono24k-no-trim-v1'})
        decoded = job['source'].with_name(conversion + '.wav')
        meta = decoded.with_suffix('.wav.json')
        if not voz._cached_file(decoded, meta) or not voz.valid_wav(decoded):
            with tempfile.TemporaryDirectory(prefix='decode-', dir=job['source'].parent) as work:
                target = Path(work) / 'voice.wav'
                # No silenceremove: alignment and decoded audio retain the same origin.
                c.call([c.env['ffmpeg'], '-y', '-v', 'error', '-i', job['source'],
                        '-vn', '-ac', '1', '-ar', '24000', '-c:a', 'pcm_s16le', target])
                if not voz.valid_wav(target):
                    raise ValueError('WAV inválido: ' + job['id'])
                os.replace(target, decoded)
                atomic_json(meta, {'sha256': digest_file(decoded)})
        target = c.path('audio/voice/' + job['id'] + '.wav')
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(decoded, target)
        with wave.open(str(target), 'rb') as wav:
            durations[job['id']] = wav.getnframes() / wav.getframerate()
        alignment = read_json(job['alignment'])
        timed = alignment_words(alignment)
        if timed[-1]['end'] > durations[job['id']] + .05:
            raise ValueError('Alinhamento ultrapassa áudio: ' + job['id'])
        words[job['id']] = timed
        c.write('audio/voice/alignment/' + job['id'] + '.json', alignment)
        usage.append({'id': job['id'], 'generated': generated, 'voice': job['voice'],
                      'voice_settings': job['payload']['voice_settings'],
                      'source_sha256': digest_file(job['source']),
                      'alignment_sha256': digest_file(job['alignment'])})
    c.write('audio/voice/dur.json', durations)
    c.write('audio/voice/words-elevenlabs.json', words)
    c.write('validation/voice-usage.json', dict(plan, lines=usage))


def voice(c, plan_only=False):
    try:
        return _voice(c, plan_only)
    finally:
        # A failed or interrupted batch must not leave authorization for later content.
        limit = c.manifest['params'].get('voice_max_new_characters', 0)
        if not plan_only and type(limit) is int and limit > 0:
            c.manifest['params']['voice_max_new_characters'] = 0
            c.write('episode.json', c.manifest)


def timeline(c):
    import numpy as np
    import soundfile as sf
    from scipy.signal import resample_poly
    lines = read_json(c.path('lines.json'))
    plan = read_json(c.path(yt_script.PLAN))
    aligned = read_json(c.path('audio/voice/words-elevenlabs.json'))
    sr = 48000
    chunks, utterances, all_words, boundaries = [], [], [], []
    cursor = 0
    block_starts = {beat['line_ids'][0] for beat in plan['beats'][1:]}
    for index, line in enumerate(lines):
        samples, rate = sf.read(c.path('audio/voice/' + line['id'] + '.wav'),
                                dtype='float64', always_2d=True)
        samples = samples.mean(axis=1)
        if rate != sr:
            g = math.gcd(rate, sr)
            samples = resample_poly(samples, sr // g, rate // g)
        gap = round((BLOCK_GAP if line['id'] in block_starts else .08) * sr) if index else 0
        if line['id'] in block_starts and gap:
            boundaries.append(cursor / sr)
        if gap:
            chunks.append(np.zeros(gap))
            cursor += gap
        t0 = cursor / sr
        words = aligned[line['id']]
        if not words or words[-1]['end'] > len(samples) / sr + .05:
            raise ValueError('Palavras fora da tomada ' + line['id'])
        words = caption_words(line['text'], words)
        all_words.extend({'word': w['word'], 'start': t0 + w['start'], 'end': t0 + w['end'],
                          'line_id': line['id']} for w in words)
        utterances.append({'id': line['id'], 't0': t0, 'speech_end': t0 + words[-1]['end'],
                           't1': (cursor + len(samples)) / sr, 'text': line['text']})
        chunks.append(samples)
        cursor += len(samples)
    fps = c.manifest['params'].get('fps')
    if not number(fps) or fps <= 0:
        raise ValueError('params.fps ausente: definir o FPS do estilo e citá-lo em params.fps_evidence (preflight).')
    total = math.ceil((cursor / sr + .15) * fps) / fps
    low, high = c.cfg['perfis'][c.manifest['perfil']]['duration_range']
    if not low <= total <= high:
        raise ValueError(f'Voz real exige {total:.3f} s; perfil {low}–{high}. Rever roteiro, sem acelerar a voz.')
    audio = np.concatenate(chunks)
    audio = np.pad(audio, (0, round(total * sr) - len(audio)))
    c.path('audio').mkdir(exist_ok=True)
    sf.write(c.path('audio/narracao-raw.wav'), np.column_stack([audio, audio]), sr, subtype='PCM_24')
    by_id = {u['id']: u for u in utterances}
    scenes = []
    for index, beat in enumerate(plan['beats']):
        visual = validate_visual(beat['visual']) if beat.get('visual') is not None else None
        start = by_id[beat['line_ids'][0]]['t0'] if index else 0.
        end = by_id[plan['beats'][index + 1]['line_ids'][0]]['t0'] if index + 1 < len(plan['beats']) else total
        scenes.append({'id': 's' + str(index + 1), 'title': beat['phase'], 'phase': beat['phase'],
                       't0': start, 't1': end, 'visual': visual, 'on_screen': beat['on_screen']})
    cues = []
    for index, group in enumerate(group_words(all_words)):
        cues.append({'id': 'c' + str(index + 1), 't0': group[0]['start'],
                     'speech_end': group[-1]['end'], 't1': group[-1]['end'],
                     'text': ' '.join(w['word'] for w in group), 'words': group})
    hook_ids = plan['opening_line_ids']
    hook_start = min(by_id[ident]['t0'] for ident in hook_ids)
    hook_end = max(by_id[ident]['speech_end'] for ident in hook_ids)
    if hook_end > c.editorial['hook_seconds'] + .1:
        raise ValueError(f'Gancho real termina em {hook_end:.3f} s; ajustar roteiro antes do render.')
    c.write('timeline.json', {'duration': total, 'fps': fps, 'scenes': scenes, 'cues': cues,
            'utterances': utterances, 'width': c.manifest['params']['width'],
            'height': c.manifest['params']['height'], 'outro': {'enabled': False, 'duration': 0},
            'hook': {'t0': hook_start, 'speech_end': hook_end},
            'subtitle_source': 'elevenlabs-with-timestamps', 'channel_id': CHANNEL,
            'sfx': sfx_events(boundaries)})
    c.write('outro.json', {'enabled': False, 'duration': 0})
    print(f'Timeline real: {total:.3f} s, {len(cues)} blocos de legenda.')


def audio(c):
    import numpy as np
    import soundfile as sf
    samples, sr = sf.read(c.path('audio/narracao-raw.wav'), dtype='float64', always_2d=True)
    if not np.isfinite(samples).all() or float(np.max(np.abs(samples))) >= .999:
        raise ValueError('Narração inválida ou clipada.')
    # Voz e efeitos de interface nos respiros; trilha e ambiência ficam em silêncio, registradas como arquivos.
    events = read_json(c.path('timeline.json'))['sfx']
    effects = np.zeros_like(samples)
    for event in events:
        sound = sfx_sound(event['kind'], sr)
        first = round(event['t'] * sr)
        last = min(len(effects), first + len(sound))
        effects[first:last] += sound[:last - first, None]
    stems = {'narracao.wav': samples, 'efeitos.wav': effects, 'mix.wav': samples + effects,
             'musica.wav': np.zeros_like(samples), 'ambiencia.wav': np.zeros_like(samples)}
    if float(np.max(np.abs(stems['mix.wav']))) >= .999:
        raise ValueError('Mix com efeitos clipada.')
    for name, data in stems.items():
        sf.write(c.path('audio/' + name), data, sr, subtype='PCM_24')
    c.write('validation/audio-production.json', {'voice_only': not events, 'sample_rate': sr,
            'effects': len(events), 'effects_peak_dbfs': SFX_PEAK_DB,
            'note': 'Efeitos de interface só entre blocos; sem trilha ou ambiência. Revisão sonora humana pendente.'})


def subtitles(c):
    timeline = read_json(c.path('timeline.json'))
    previous = -1.
    blocks = []
    for index, cue in enumerate(timeline['cues'], 1):
        if not 0 <= cue['t0'] < cue['t1'] <= timeline['duration'] or cue['t0'] < previous - .001:
            raise ValueError('Blocos sobrepostos ou fora da duração.')
        if not 3 <= len(cue['words']) <= 4 and len(timeline['cues']) != 1:
            raise ValueError('Bloco fora do contrato de 3–4 palavras.')
        previous = cue['t1']
        def stamp(value):
            ms = round(value * 1000)
            return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}'
        blocks.append(f'{index}\n{stamp(cue["t0"])} --> {stamp(cue["t1"])}\n{cue["text"]}\n')
    c.text(c.episode.name + '.srt', '\n'.join(blocks))
    c.write('subtitles.json', {'source': 'elevenlabs-with-timestamps', 'cues': timeline['cues']})


def film_data(c):
    """Dados e ajuda de legendas para a página do episódio. A página (index.html e src/) é escrita para cada
    vídeo, no estilo escolhido do Lemo; esta etapa não cria nem altera esse visual."""
    c.path('src').mkdir(exist_ok=True)
    shutil.copyfile(c.root / 'templates/legendas.mjs', c.path('src/legendas.mjs'))
    c.write('film-data.json', {'title': c.manifest['title'], 'style': c.manifest.get('style'),
            'timeline': read_json(c.path('timeline.json')), 'visual': c.visual, 'captions': c.captions})


def proof(c):
    from PIL import Image, ImageDraw
    timeline = read_json(c.path('timeline.json'))
    times = sorted({round(s['t0'] + (s['t1'] - s['t0']) * f, 2)
                    for s in timeline['scenes'] for f in (.15, .5, .85)} | {0., 1., 2.5})
    c.call([c.env['node'], c.lib / 'core/render/still.mjs', c.episode, *map(str, times),
            '--size', f"{c.manifest['params']['width']}x{c.manifest['params']['height']}",
            '--out', c.path('stills/proof')])
    width, height, columns = 270, 480, 3
    sheet = Image.new('RGB', (columns * width, math.ceil(len(times) / columns) * (height + 28)), '#101116')
    draw = ImageDraw.Draw(sheet)
    for index, at in enumerate(times):
        image = Image.open(c.path(f'stills/proof/t_{at}.jpg')).convert('RGB')
        image.thumbnail((width, height))
        x, y = (index % columns) * width, (index // columns) * (height + 28)
        sheet.paste(image, (x, y))
        draw.text((x + 8, y + height + 4), f'{at:.2f} s', fill='#D6AD55')
    sheet.save(c.path('contact-sheet.jpg'), quality=94)
    poster = c.lib / 'styles' / c.manifest['style'] / 'poster.jpg'
    if poster.is_file():
        reference = Image.open(poster).convert('RGB')
        reference.thumbnail((sheet.width, 480))
        compare = Image.new('RGB', (sheet.width, sheet.height + reference.height + 28), '#101116')
        compare.paste(sheet, (0, 0))
        compare.paste(reference, (0, sheet.height + 28))
        ImageDraw.Draw(compare).text((8, sheet.height + 8), 'DEMO DO ESTILO (referência do Lemo)', fill='#D6AD55')
        compare.save(c.path('comparacao.jpg'), quality=94)
    sources = ['index.html', 'film-data.json', 'timeline.json'] + sorted(
        path.relative_to(c.episode).as_posix() for path in c.path('src').rglob('*') if path.is_file())
    c.write('validation/proof-index.json', {'times': times,
            'sources_sha256': {name: digest_file(c.path(name)) for name in sources},
            'proof_sha256': {str(path.relative_to(c.episode)): digest_file(path)
                             for path in c.path('stills/proof').glob('*.jpg')}})


def render(c):
    c.call([c.env['node'], c.lib / 'core/render/video.mjs', c.episode,
            '--fps', c.manifest['params']['fps'], '--workers', '3',
            '--size', f"{c.manifest['params']['width']}x{c.manifest['params']['height']}",
            '--out', c.path('video-silent.mp4')])


def preview(c):
    timeline = read_json(c.path('timeline.json'))
    target = c.path(c.episode.name + '-preview.mp4')
    with tempfile.TemporaryDirectory(prefix='preview-', dir=c.episode) as folder:
        temp = Path(folder) / 'preview.mp4'
        c.call([c.env['ffmpeg'], '-y', '-v', 'error', '-i', c.path('video-silent.mp4'),
                '-i', c.path('audio/mix.wav'), '-map', '0:v:0', '-map', '1:a:0',
                '-c:v', 'copy', '-af', 'loudnorm=I=-16:TP=-1.3:LRA=7',
                '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-t', timeline['duration'],
                '-movflags', '+faststart', temp])
        os.replace(temp, target)
    c.write('validation/preview.json', {'file': target.name, 'sha256': digest_file(target),
            'status': 'PENDENTE DE AUDIÇÃO HUMANA; NÃO É MASTER APROVADO'})


def validate_video(c, preview_mode=False):
    timeline = read_json(c.path('timeline.json'))
    target = c.path(c.episode.name + ('-preview.mp4' if preview_mode else '.mp4'))
    info = tecnico.ffprobe(c.pipeline(), target)
    video = next((s for s in info['streams'] if s['codec_type'] == 'video'), {})
    sound = next((s for s in info['streams'] if s['codec_type'] == 'audio'), {})
    rate = video.get('r_frame_rate', '0/1').split('/')
    duration = float(info['format']['duration'])
    low, high = c.cfg['perfis'][c.manifest['perfil']]['duration_range']
    checks = {
        'vertical_1080x1920': (video.get('width'), video.get('height')) == (1080, 1920),
        'h264': video.get('codec_name') == 'h264',
        'fps': abs(float(rate[0]) / float(rate[1]) - c.manifest['params']['fps']) < .001,
        'duration': low <= duration <= high and abs(duration - timeline['duration']) < .08,
        'audio': sound.get('codec_name') == 'aac' and int(sound.get('sample_rate', 0)) == 48000,
        'timestamps': timeline['subtitle_source'] == 'elevenlabs-with-timestamps',
        'subtitle_blocks': bool(timeline['cues']) and all(3 <= len(x['words']) <= 4 for x in timeline['cues']),
        'hook': timeline['hook']['speech_end'] <= c.editorial['hook_seconds'] + .1,
    }
    c.call([c.env['ffmpeg'], '-v', 'error', '-i', target, '-f', 'null', '-'])
    checks['full_decode'] = True
    loop = loop_check(c, target)
    checks['visual_loop'] = loop['ok']
    # This validates the deterministic source binding, not a claimed human visual inspection.
    proof = read_json(c.path('validation/proof-index.json'))
    checks['proof_sources_current'] = all(digest_file(c.path(name)) == sha
                                          for name, sha in proof['sources_sha256'].items())
    report = {'ok': all(checks.values()), 'checks': checks, 'mp4': str(target),
              'mp4_sha256': digest_file(target), 'duration': duration,
              'audio_stream': sound, 'loop': loop, 'burn_in_source': 'src/legendas.mjs draws subtitles in Canvas before encoding',
              'limits': 'Inspeção visual em movimento e audição humana são revisões separadas.'}
    c.write('validation/' + ('preview-checks.json' if preview_mode else 'technical-checks.json'), report)
    if not report['ok']:
        raise ValueError('Vídeo reprovado: ' + ', '.join(k for k, v in checks.items() if not v))
    print(json.dumps({'ok': True, 'mp4': str(target), 'duration': duration, 'audio': True}, ensure_ascii=False))


_UN = ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze',
       'treze', 'quatorze', 'quinze', 'dezesseis', 'dezessete', 'dezoito', 'dezenove']
_DEZ = ['', '', 'vinte', 'trinta', 'quarenta', 'cinquenta', 'sessenta', 'setenta', 'oitenta', 'noventa']
_CEM = ['', 'cento', 'duzentos', 'trezentos', 'quatrocentos', 'quinhentos', 'seiscentos', 'setecentos',
        'oitocentos', 'novecentos']


def inteiro_pt(n):
    """Inteiro (0 a 999.999) por extenso em português brasileiro."""
    if n < 20:
        return _UN[n]
    if n < 100:
        return _DEZ[n // 10] + ('' if n % 10 == 0 else ' e ' + _UN[n % 10])
    if n == 100:
        return 'cem'
    if n < 1000:
        return _CEM[n // 100] + ('' if n % 100 == 0 else ' e ' + inteiro_pt(n % 100))
    if n < 1_000_000:
        k, r = divmod(n, 1000)
        head = 'mil' if k == 1 else inteiro_pt(k) + ' mil'
        return head + ('' if r == 0 else (' e ' if r < 100 or r % 100 == 0 else ' ') + inteiro_pt(r))
    return str(n)


def numeros_por_extenso(text):
    """Grafia única para comparar transcrições: o Whisper alterna entre "8,5%" e "oito vírgula cinco por cento".
    Só a grafia muda; valores e palavras continuam os da transcrição."""
    def falar(m):
        whole, dec, pct = m.group(1).replace('.', ''), m.group(2), m.group(3)
        if whole == '0' and dec == '5' and pct:
            return 'meio por cento'
        out = inteiro_pt(int(whole))
        if dec:
            out += ' vírgula ' + (' '.join(_UN[int(d)] for d in dec) if dec.startswith('0') else inteiro_pt(int(dec)))
        return out + (' por cento' if pct else '')

    def versao(m):
        whole, dec, pct = m.groups()
        return inteiro_pt(int(whole)) + ' ponto ' + inteiro_pt(int(dec)) + (' por cento' if pct else '')
    # Versões ("5.2") vêm com ponto; milhar tem sempre três dígitos e não entra aqui.
    text = re.sub(r'(?<![\d,.])(\d{1,6})\.(\d{1,2})(?!\d)\s*(%)?', versao, text)
    return re.sub(r'(?<![\d,.])(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d+))?\s*(%)?', falar, text)


def final_asr(c):
    """ASR final do canal: os mesmos limiares do motor (0,85 contra o roteiro; 0,95 entre narração e master),
    comparando as transcrições com os números numa grafia única; as notas sem normalização ficam no relatório."""
    p = c.pipeline()
    timeline = read_json(c.path('timeline.json'))
    result = tecnico.transcribe(p, [('voice', c.path('audio/narracao.wav')),
                                    ('mix', c.path('audio/mix-final-aac.wav'))])
    expected = ' '.join(cue['text'] for cue in timeline['cues'])
    for value in result.values():
        value['similarity_raw'] = tecnico.similarity(expected, value['text'])
        value['similarity'] = tecnico.similarity(numeros_por_extenso(expected), numeros_por_extenso(value['text']))
    pair_raw = tecnico.similarity(result['voice']['text'], result['mix']['text'])
    pair = tecnico.similarity(numeros_por_extenso(result['voice']['text']), numeros_por_extenso(result['mix']['text']))
    result['comparison'] = {'voice_x_mix': pair, 'voice_x_mix_raw': pair_raw, 'thresholds': {'script': .85, 'voice_x_mix': .95},
                            'normalization': 'números por extenso em pt-BR (numeros_por_extenso), só na comparação'}
    c.write('validation/full-transcriptions.json', result)
    if min(result[k]['similarity'] for k in ('voice', 'mix')) < .85 or pair < .95:
        raise ValueError('ASR final divergente: diagnosticar validation/full-transcriptions.json.')
    print(f'ASR final concluído: roteiro {result["voice"]["similarity"]:.3f}/{result["mix"]["similarity"]:.3f}, '
          f'narração × master {pair:.3f} (sem normalização {pair_raw:.3f}).')


PUBLICATION_KEYS = {'capa', 'descricao', 'fontes', 'creditos', 'hashtags'}


def publication_options(manifest):
    """Chave opcional `publicacao` do episode.json: capa, descrição, fontes legíveis, créditos e hashtags."""
    opts = manifest.get('publicacao') or {}
    if not isinstance(opts, dict) or set(opts) - PUBLICATION_KEYS:
        raise ValueError('publicacao aceita só: ' + ', '.join(sorted(PUBLICATION_KEYS)))
    capa = opts.get('capa', {})
    if not isinstance(capa, dict) or set(capa) - {'t', 'titulo_pela_pagina'}:
        raise ValueError('publicacao.capa aceita só t e titulo_pela_pagina.')
    t = capa.get('t', 2.0)
    if not number(t) or t < 0:
        raise ValueError('publicacao.capa.t deve ser um instante em segundos.')
    fontes = opts.get('fontes', [])
    if (not isinstance(fontes, list) or any(not isinstance(f, dict) or not isinstance(f.get('nome'), str)
            or not f['nome'].strip() or not re.fullmatch(r'https?://\S+', str(f.get('url', ''))) for f in fontes)):
        raise ValueError('publicacao.fontes: lista de {nome, url http(s)}.')
    for key in ('creditos', 'hashtags'):
        value = opts.get(key, [])
        if not isinstance(value, list) or any(not isinstance(x, str) or not x.strip() for x in value):
            raise ValueError('publicacao.' + key + ' deve ser lista de textos.')
    if any(not h.startswith('#') or ' ' in h for h in opts.get('hashtags', [])):
        raise ValueError('publicacao.hashtags: cada item começa com # e não tem espaço.')
    descricao = opts.get('descricao', '')
    if not isinstance(descricao, str):
        raise ValueError('publicacao.descricao deve ser texto.')
    return {'t': float(t), 'titulo_pela_pagina': bool(capa.get('titulo_pela_pagina', False)),
            'descricao': descricao.strip(), 'fontes': fontes, 'creditos': opts.get('creditos', []),
            'hashtags': opts.get('hashtags', [])}


def publication_texts(manifest, cfg, facts, opts):
    """youtube.md e CREDITS: texto puro, sem rede; testável sem render."""
    title = manifest['title']
    descricao = opts['descricao'] or (title + '\nConteúdo educativo; ferramentas de IA mudam, conferir a data das fontes.')
    if opts['fontes']:
        fontes = '\n'.join(f"- {f['nome']}: {f['url']}" for f in opts['fontes'])
    else:
        fontes = '\n'.join(dict.fromkeys(re.findall(r'https?://[^\s)>\]|]+', facts)))
    tags = ' '.join(opts['hashtags'] or ['#InteligênciaArtificial', '#IA', '#Shorts'])
    # Seções em blocos ```text: formato lido pelo envio (tools/youtube_api.py) e pelo check_youtube.
    youtube = ('# Materiais de publicação — não publicado\n\n## Título\n\n```text\n' + title + '\n```\n\n'
               + '## Descrição\n\n```text\n' + descricao + '\n```\n\nFONTES\n' + fontes + '\n\n'
               + '## Tags\n\n```text\n' + tags + '\n```\n')
    credits = ['Narração: ElevenLabs, Multilingual v2. Voz: ' + cfg['voice'] + '.',
               'Render: ferramentas Lemo-Opuscar, somente leitura.',
               'Visual: estilo ' + str(manifest.get('style')) + ' do Lemo-Opuscar; código e recursos do episódio.']
    credits += opts['creditos'] or ['Recursos visuais de terceiros (fontes, texturas, imagens): não declarados em '
                                    'episode.json (publicacao.creditos); conferir antes de publicar.']
    return youtube, '\n'.join(credits) + '\n'


def publication(c):
    """Capa: quadro da página do episódio em modo capa (?capa=1: sem legendas queimadas), com o título
    uma única vez — desenhado pela página (publicacao.capa.titulo_pela_pagina) ou por esta etapa."""
    from PIL import Image, ImageDraw, ImageFont
    opts = publication_options(c.manifest)
    width, height = c.manifest['params']['width'], c.manifest['params']['height']
    with tempfile.TemporaryDirectory(prefix='capa-', dir=c.episode) as folder:
        c.call([c.env['node'], c.lib / 'core/render/still.mjs', c.episode, str(opts['t']),
                '--size', f'{width}x{height}', '--q', 'capa=1', '--prefix', 'capa_', '--out', folder])
        frames = sorted(Path(folder).glob('capa_*.jpg'))
        if len(frames) != 1:
            raise ValueError('Quadro da capa não gerado.')
        image = Image.open(frames[0]).convert('RGB').resize((width, height))
    if not opts['titulo_pela_pagina']:
        shade = Image.new('RGBA', image.size, (0, 0, 0, 0))
        band = ImageDraw.Draw(shade)
        for y in range(height // 2, height):
            band.line((0, y, width, y), fill=(5, 6, 9, int(215 * (y - height // 2) / (height / 2))))
        image = Image.alpha_composite(image.convert('RGBA'), shade).convert('RGB')
        draw = ImageDraw.Draw(image)
        font_path = Path(os.environ.get('WINDIR', 'C:/Windows')) / 'Fonts/arialbd.ttf'
        font = ImageFont.truetype(str(font_path), 88) if font_path.is_file() else ImageFont.load_default(size=88)
        words, rows, row = c.manifest['title'].split(), [], ''
        for word in words:
            candidate = (row + ' ' + word).strip()
            if draw.textbbox((0, 0), candidate, font=font)[2] > width - 260 and row:
                rows.append(row)
                row = word
            else:
                row = candidate
        if row:
            rows.append(row)
        if len(rows) > 5:
            raise ValueError('Título não cabe na capa; revisar composição.')
        y = height - c.visual['safe_area']['bottom'] - len(rows) * 110 - 40
        for row in rows:
            draw.text((100, y), row, font=font, fill=c.captions['text_color'], stroke_width=4,
                      stroke_fill=c.captions['outline_color'])
            y += 110
    image.save(c.path('thumbnail.jpg'), quality=94)
    c.call([c.env['ffmpeg'], '-y', '-v', 'error', '-ss', '1', '-i',
            c.path('video-silent.mp4'), '-frames:v', '1', c.path('poster.jpg')])
    youtube, credits = publication_texts(c.manifest, c.cfg, c.path('FACTS.md').read_text(encoding='utf-8'), opts)
    c.text('youtube.md', youtube)
    c.text('CREDITS', credits)
    c.text('REBUILD.md', '# Reconstrução\n\nExecutar pela pipeline com --canal ia.\n'
           'Fontes de conteúdo em FACTS.md; voz e alinhamento em audio/voice/.\n'
           'TTS remoto pode ser não determinístico; preservar o cache adquirido.\n')
    c.write('validation/publicacao.json', {'thumbnail': digest_file(c.path('thumbnail.jpg')),
            'capa': {'t': opts['t'], 'modo': 'pagina ?capa=1', 'titulo_pela_pagina': opts['titulo_pela_pagina']},
            'youtube': digest_file(c.path('youtube.md')), 'logo': False, 'published': False})


def publication_check(c):
    from PIL import Image
    with Image.open(c.path('thumbnail.jpg')) as image:
        if image.size != (1080, 1920):
            raise ValueError('Capa com formato incorreto.')
    text = c.path('youtube.md').read_text(encoding='utf-8')
    if c.manifest['title'] not in text or '#ESE' in text:
        raise ValueError('Materiais de publicação incoerentes com o novo canal.')
    c.write('validation/publicacao-checks.json', {'ok': True, 'logo': False, 'published': False})


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('action', choices=['check', 'init', 'preflight', 'voice', 'voice-check',
                        'timeline', 'audio', 'audio-check', 'subtitles', 'film-data', 'readcheck',
                        'proof', 'render', 'preview', 'preview-check', 'publicacao',
                        'publicacao-check', 'master', 'final-asr', 'validate', 'pronuncia'])
    parser.add_argument('--root', type=Path, required=True)
    parser.add_argument('--episode')
    parser.add_argument('--plan', action='store_true')
    args = parser.parse_args(argv)
    if args.action == 'check':
        check_profile(args.root)
        return 0
    if args.action == 'pronuncia':
        register_pronunciation(args.root)
        return 0
    if not args.episode:
        parser.error('--episode é obrigatório nesta ação.')
    if args.plan and args.action != 'voice':
        parser.error('--plan só se aplica à voz.')
    c = Context(args.root, args.episode)
    if args.action == 'voice':
        voice(c, args.plan)
    elif args.action == 'voice-check':
        tecnico.voice_check(c.pipeline())
    elif args.action == 'audio-check':
        from audio_check import audio_check
        audio_check(c.pipeline())
    elif args.action == 'final-asr':
        final_asr(c)
    elif args.action in ('readcheck', 'master'):
        getattr(tecnico, args.action.replace('-', '_'))(c.pipeline())
    elif args.action == 'preview-check':
        validate_video(c, True)
    elif args.action == 'validate':
        validate_video(c)
    elif args.action == 'publicacao':
        publication(c)
    elif args.action == 'publicacao-check':
        publication_check(c)
    else:
        globals()[args.action.replace('-', '_')](c)
    return 0


if __name__ == '__main__':
    try:
        sys.exit(main())
    except (ValueError, OSError, KeyError, subprocess.SubprocessError) as exc:
        sys.exit(str(exc))

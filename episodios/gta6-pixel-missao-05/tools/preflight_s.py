"""Cópia local do preflight compartilhado (Missão 05): contagem de cenas e duração vêm do manifesto, com exceção registrada."""
import contextlib
import io
import json
import math
import re

from cache import atomic_json
from pipeline import doctor


def preflight(p):
    checks = []

    def check(name, ok, evidence):
        checks.append({'name': name, 'ok': bool(ok), 'evidence': evidence})

    # Reuse the safe diagnostic: no installs, model loading, browser or TTS calls.
    captured = io.StringIO()
    with contextlib.redirect_stdout(captured):
        doctor(p.root)
    diagnostic = json.loads(captured.getvalue())
    for item in diagnostic['checks']:
        check(item['item'], item['ok'], item.get('version', item.get('detail', 'Presença verificada.')))

    params = p.manifest['params']
    style = p.manifest.get('style')
    valid_style = isinstance(style, str) and re.fullmatch(r'[a-z0-9][a-z0-9_-]*', style)
    check('estilo oficial definido', valid_style and (p.lib / 'styles' / style / 'STYLE.md').is_file(),
          str(style))
    check('FPS compatível com o validador oficial', params.get('fps') == 30,
          f"fps={params.get('fps')}; o validador atual exige 30 fps. Não alterar o STYLE.md para passar.")
    check('formato compatível com o validador oficial',
          (params.get('width'), params.get('height')) == (1080, 1920),
          f"{params.get('width')}x{params.get('height')}; exigência atual: 1080x1920.")
    duration = params.get('preferred_duration', 64)
    lo, hi = params.get('duration_range', [60, 70])
    has_exc = any(e.get('item') == 'cenas e duração' for e in p.manifest.get('exceptions', []))
    check('duração planejada compatível (faixa do manifesto; fora de 60–70 s só com exceção registrada)', isinstance(duration, (int, float)) and math.isfinite(duration) and lo <= duration <= hi and (60 <= duration <= 70 or has_exc), f'{duration} em [{lo}, {hi}]')
    check('contagem planejada compatível (8, ou outra só com exceção registrada)', params.get('scenes', 8) == 8 or (has_exc and isinstance(params.get('scenes'), int) and 8 < params['scenes'] <= 12), str(params.get('scenes', 8)))
    target = params.get('lufs', -16)
    check('alvo de loudness compatível com o validador oficial',
          isinstance(target, (int, float)) and math.isfinite(target) and -16.6 < target < -15.4,
          f'{target} LUFS; faixa atual do validador: -16,6 a -15,4. A medição final continua obrigatória.')
    # A recorded human exception cannot override a hard-coded official validator.
    for name in ('core/tts/tts_zh.py', 'core/branding/ese-outro/README.md',
                 'core/branding/ese-outro/ese-outro.js',
                 'core/branding/ese-outro/tools/validate_integration.py',
                 'core/branding/ese-outro/tools/check_layout.mjs'):
        check(name, (p.lib / name).is_file(), 'Arquivo oficial necessário à produção.')

    report = {'ok': all(c['ok'] for c in checks), 'checks': checks,
              'limits': ['Não verifica a ciência, licenças ou leitura do STYLE.md; exigem revisão de direção.',
                         'Não testa rede TTS, renderização, modelos ASR nem disponibilidade de recursos ainda não criados.']}
    atomic_json(p.episode / 'validation/preflight.json', report)
    bad = [c['name'] + ': ' + c['evidence'] for c in checks if not c['ok']]
    if bad:
        raise ValueError('Preflight reprovado: ' + ' | '.join(bad))
    print('Preflight aprovado; compatibilidade e ferramentas conferidas sem produção ou downloads.')

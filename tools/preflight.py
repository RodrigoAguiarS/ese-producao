"""Read-only production compatibility checks, before TTS and rendering."""
import contextlib
import io
import json
import re

from cache import atomic_json
import catalogo
import regras
from pipeline import doctor


def preflight(p):
    from yt_script import assert_current
    assert_current(p.root, p.episode, p.manifest)
    checks = []

    def check(name, ok, evidence):
        checks.append({'name': name, 'ok': bool(ok), 'evidence': evidence})

    # Reuse the safe diagnostic: no installs, model loading, browser or TTS calls.
    captured = io.StringIO()
    with contextlib.redirect_stdout(captured):
        provider = p.manifest.get('params', {}).get('voice_provider', 'edge')
        doctor(p.root, provider)
    diagnostic = json.loads(captured.getvalue())
    for item in diagnostic['checks']:
        check(item['item'], item['ok'], item.get('version', item.get('detail', 'Presença verificada.')))

    style = p.manifest.get('style')
    valid_style = isinstance(style, str) and re.fullmatch(r'[a-z0-9][a-z0-9_-]*', style)
    check('estilo oficial definido', valid_style and (p.lib / 'styles' / style / 'STYLE.md').is_file(), str(style))
    check('catálogo local de estilos atual', *catalogo.check(p.root, p.lib))
    try:
        for name, ok, evidence in regras.check_params(p.root, p.manifest, p.episode):
            check(name, ok, evidence)
    except ValueError as exc:
        check('perfil e exceções', False, str(exc))
    check('FPS do estilo confirmado por citação', *regras.fps_check(p.root, p.manifest, p.lib))
    try:
        for name, ok, evidence in regras.treatment_checks(p.root, p.manifest, p.episode):
            check(name, ok, evidence)
    except (OSError, ValueError) as exc:
        check('TREATMENT.md legível', False, str(exc))
    # Arquivos oficiais da vinheta e do TTS; os checks de formato dela são reavaliados por regras.reclassify_official.
    voice_files = ('core/tts/tts_zh.py',) if provider == 'edge' else ()
    for name in voice_files + ('core/branding/ese-outro/README.md',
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

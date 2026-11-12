"""Adaptador deste episódio: 90 s por pedido expresso do usuário.

Os verificadores oficiais fixam 60-70 s. Eles rodam INALTERADOS e o item de duração continua
reprovado nos relatórios. Este adaptador só deixa a produção seguir se a ÚNICA falha for o check
de duração nomeado abaixo e se a duração real estiver perto de 90 s. Qualquer outra falha bloqueia.
Não edita tools/ globais nem a biblioteca Lemo.
"""
import argparse, hashlib, json, subprocess, sys
from pathlib import Path

P = Path(__file__).resolve().parents[1]
ROOT = next(p for p in P.parents if (p / 'config/ambiente.local.json').is_file())
ENV = json.loads((ROOT / 'config/ambiente.local.json').read_text(encoding='utf-8-sig'))
LIB = Path(ENV['lemo_root'])
PY, NODE = ENV['python'], ENV['node']
MIN_S, MAX_S = 89.5, 90.5
ALLOWED = {
    'preflight': 'duração planejada compatível',
    'audio-check': 'duração real dentro de 60–70 s',
    'validate': 'duração dentro do padrão do canal (60–70 s)',
}


def run(args):
    return subprocess.run([str(a) for a in args], cwd=P, capture_output=True, text=True,
                          encoding='utf-8', errors='replace')


def load(name):
    return json.loads((P / name).read_text(encoding='utf-8-sig'))


def sha(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()


def record(action, official_rc, failed, evidence):
    out = {
        'action': action, 'official_exit_code': official_rc, 'official_failed_checks': failed,
        'authorized_failure': ALLOWED[action], 'evidence': evidence,
        'authority': 'Pedido expresso do usuário: episódio especial de 90 segundos, sem alterar padrões globais.',
        'note': 'Verificador oficial executado sem modificação. O check de duração permanece reprovado no relatório oficial.',
    }
    (P / f'validation/excecao-{action}.json').write_text(json.dumps(out, ensure_ascii=False, indent=2), encoding='utf-8')


def stop(msg):
    sys.exit('EXCEÇÃO 90 s RECUSADA: ' + msg)


def shared(action, report):
    res = run([PY, '-B', ROOT / 'tools/tecnico.py', action, '--root', ROOT, '--episode', P])
    print(res.stdout[-1500:])
    if res.returncode == 0:
        record(action, 0, [], 'Sem reprovação.')
        return
    print(res.stderr[-1500:], file=sys.stderr)
    data = load(report)
    failed = [c['name'] for c in data['checks'] if not c['ok']]
    if failed != [ALLOWED[action]]:
        stop(f'falhas {failed}; só é aceita a falha exata {ALLOWED[action]!r}.')
    evidence = next(c['evidence'] for c in data['checks'] if not c['ok'])
    value = float(load('episode.json')['params']['preferred_duration']) if action == 'preflight' else float(load('timeline.json')['duration'])
    if not MIN_S <= value <= MAX_S:
        stop(f'duração {value} fora de {MIN_S}-{MAX_S} s.')
    record(action, res.returncode, failed, evidence)
    print(f'{action}: reprovação oficial única de duração registrada ({value} s). Demais checks aprovados.')


def validate():
    params = load('episode.json')['params']
    full = load('validation/full-transcriptions.json')
    for key, name in [('voice', 'audio/narracao.wav'), ('mix', 'audio/mix-final-aac.wav')]:
        if full[key]['audio_sha256'] != sha(P / name):
            stop('Transcrição desatualizada: ' + key)
    res = run([PY, '-B', LIB / 'core/branding/ese-outro/tools/validate_integration.py', P])
    print(res.stdout[-2500:])
    data = load('validation/integration-checks.json')
    failed = [c['check'] for c in data['checks'] if not c['ok']]
    if res.returncode and failed != [ALLOWED['validate']]:
        stop(f'falhas {failed}; só é aceita a falha exata {ALLOWED["validate"]!r}.')
    if not MIN_S <= float(data['duration']) <= MAX_S:
        stop(f'duração {data["duration"]} fora de {MIN_S}-{MAX_S} s.')
    layout = run([NODE, LIB / 'core/branding/ese-outro/tools/check_layout.mjs', P, '--size', f'{params["width"]}x{params["height"]}'])
    print(layout.stdout[-800:])
    if layout.returncode:
        print(layout.stderr[-1500:], file=sys.stderr)
        stop('check_layout.mjs oficial reprovou.')
    extra_run = run([PY, '-B', P / 'tools/validate_extra.py'])
    print(extra_run.stdout[-1200:])
    if extra_run.returncode:
        print(extra_run.stderr[-2000:], file=sys.stderr)
        stop('validate_extra reprovou.')
    extra = load('validation/extra-checks.json')
    mp4 = sha(P / (P.name + '.mp4'))
    if not extra.get('checks') or not all(c.get('ok') is True for c in extra['checks']) or extra.get('mp4_sha256') != mp4:
        stop('Checks complementares incompletos ou sem hash atual.')
    record('validate', res.returncode, failed, f'{data["duration"]:.3f} s')
    report = {'official_all_passed': not failed, 'ok_with_authorized_exception': True,
              'official_failed_checks': failed, 'official': data, 'extra': extra, 'mp4_sha256': mp4,
              'note': ('Aprovação com exceção autorizada de duração. ' if failed else 'Todos os checks oficiais aprovados. ') + 'Checks técnicos não substituem a revisão cinematográfica e auditiva.'}
    (P / 'validation/technical-checks.json').write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf-8')
    print('Oficiais:', sum(c['ok'] for c in data['checks']), '/', len(data['checks']), '; reprovado autorizado:', failed)


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('action', choices=list(ALLOWED))
    ap.add_argument('--root', default=None)
    ap.add_argument('--episode', default=None)
    a = ap.parse_args()
    if a.action == 'preflight':
        shared('preflight', 'validation/preflight.json')
    elif a.action == 'audio-check':
        shared('audio-check', 'validation/audio-checks.json')
    else:
        validate()

"""Execução editorial do yt-script e contrato obrigatório dos novos roteiros."""
import argparse
import json
import os
from pathlib import Path
import re
import sys

import canais
import ambiente
from cache import atomic_json, digest, digest_file, inside, read_json
from hookscore_pt import engine_files, normalize, score_hooks, words

PLAN = 'editorial/yt-script.json'
REPORT = 'validation/yt-script.json'
MARKDOWN = 'validation/yt-script.md'
PHASES = ('hook', 'turn', 'body', 'payoff', 'close')


def required(manifest):
    return manifest.get('pipeline_revision', 0) >= 9


def blank_plan():
    return {'schema_version': 1, 'hooks': [{'id': letter, 'formula': '', 'text': '', 'on_screen': '', 'reason': ''}
                                         for letter in 'ABCDE'],
            'selected_hook': '', 'selection_reason': '', 'opening_line_ids': [], 'beats': [],
            'opening_review': {key: {'line_ids': [], 'note': ''} for key in
                               ('confirms_title', 'opens_question', 'proves_payoff')},
            'payoff_review': {'line_ids': [], 'note': ''}, 'facts_review': '', 'selection_approval': None}


def concrete_note(value):
    return (isinstance(value, str) and len(value.strip()) >= 12
            and not re.search(r'\b(TODO|PREENCHER|A DEFINIR|PENDENTE)\b', value, re.I))


def paths(root, episode):
    root, episode = Path(root).resolve(), Path(episode).resolve()
    if not inside(episode, root / 'episodios'):
        raise ValueError('Episódio fora da pasta de produção.')
    lib = ambiente.read_config(root).get('lemo_root') or os.environ.get('LEMO_OPUSCAR_HOME')
    if lib and inside(episode, Path(lib)):
        raise ValueError('Não escrever relatórios dentro do Lemo.')
    for name in (PLAN, REPORT, MARKDOWN):
        if not inside(episode / name, episode):
            raise ValueError('Arquivo editorial aponta para fora do episódio: ' + name)
    return root, episode


def build_report(root, episode):
    root, episode = paths(root, episode)
    manifest = read_json(episode / 'episode.json')
    plan, lines = read_json(episode / PLAN), read_json(episode / 'lines.json')
    cfg = read_json(root / 'config/yt-script.json')
    if not isinstance(plan, dict) or plan.get('schema_version') != 1:
        raise ValueError(PLAN + ': schema_version deve ser 1.')
    scored = score_hooks(manifest.get('title', ''), plan.get('hooks'), cfg)
    checks = []

    def check(name, ok, evidence):
        checks.append({'name': name, 'ok': bool(ok), 'evidence': evidence})

    if (not isinstance(lines, list) or not lines or any(not isinstance(l, dict)
            or not isinstance(l.get('id'), str) or not re.fullmatch(r'[A-Za-z0-9_-]+', l['id'])
            or not isinstance(l.get('text'), str) or not l['text'].strip()
            or not isinstance(l.get('say', l['text']), str) or not l.get('say', l['text']).strip() for l in lines)):
        raise ValueError('lines.json precisa conter falas válidas com id/text e say opcional.')
    order = [l['id'] for l in lines]
    if len(set(order)) != len(order):
        raise ValueError('IDs duplicados em lines.json.')
    by_id = {l['id']: l for l in lines}
    title = manifest.get('title', '')
    check('cinco alternativas diferentes pontuadas', len(scored['hooks']) == 5, str(len(scored['hooks'])))
    title_first = cfg.get('title_first', True)
    if title_first:
        check('título E se como primeira fala', title.startswith('E se') and title.endswith('?')
              and normalize(lines[0]['text']) == normalize(title), lines[0]['text'])
    selected = next((h for h in scored['hooks'] if h['id'] == plan.get('selected_hook')), None)
    check('gancho escolhido existe', selected is not None, str(plan.get('selected_hook')))
    check('escolha justificada', concrete_note(plan.get('selection_reason')), str(plan.get('selection_reason', '')))
    opening = plan.get('opening_line_ids')
    valid_opening = (isinstance(opening, list) and len(opening) >= (2 if title_first else 1) and all(isinstance(i, str) for i in opening)
                     and opening == order[:len(opening)])
    check('abertura vincula as primeiras falas contíguas', valid_opening, str(opening))
    opening = opening if valid_opening else []
    continuation = ' '.join(by_id[i]['text'] for i in (opening[1:] if title_first else opening))
    check('continuação escolhida corresponde às falas', selected and normalize(continuation) == normalize(selected['text']), continuation)
    opening_seconds = sum(len(by_id[i].get('say', by_id[i]['text'])) for i in opening) / cfg['chars_per_second']
    opening_label = 'abertura cabe nos 15 s estimados' if cfg['hook_seconds'] == 15 else f"abertura cabe nos {cfg['hook_seconds']} s estimados"
    check(opening_label, bool(opening) and opening_seconds <= cfg['hook_seconds'], f'{opening_seconds:.2f} s; estimativa, não voz medida')
    beats = plan.get('beats')
    if not isinstance(beats, list) or any(not isinstance(b, dict) for b in beats):
        raise ValueError('beats deve ser uma lista de unidades narrativas.')
    covered, phases = [], []
    for n, beat in enumerate(beats, 1):
        refs = beat.get('line_ids')
        valid = isinstance(refs, list) and bool(refs) and all(isinstance(i, str) and i in by_id for i in refs)
        check(f'unidade {n}: falas identificadas', valid, str(refs))
        if valid:
            covered.extend(refs)
        phase = beat.get('phase')
        phases.append(phase)
        screen = beat.get('on_screen')
        check(f'unidade {n}: indicação visual', isinstance(screen, str)
              and bool(re.fullmatch(r'\[ON SCREEN:\s*[^\[\]]{5,}\]', screen, re.S)), str(screen))
        check(f'unidade {n}: uma função narrativa declarada', concrete_note(beat.get('purpose')), str(beat.get('purpose', '')))
    compressed = [p for n, p in enumerate(phases) if n == 0 or p != phases[n - 1]]
    check('progressão gancho → virada → corpo → entrega → fechamento', compressed == list(PHASES), str(phases))
    check('todas as falas cobertas uma vez, em ordem', covered == order, str(covered))
    hook_beats = [b for b in beats if b.get('phase') == 'hook']
    check('gancho visual corresponde à abertura', len(hook_beats) == 1
          and hook_beats[0].get('line_ids') == opening and selected
          and normalize(hook_beats[0].get('on_screen', '')) == normalize(selected['on_screen']), 'A indicação visual do candidato deve ser usada na unidade inicial.')
    reviews = plan.get('opening_review') or {}
    for key in ('confirms_title', 'opens_question', 'proves_payoff'):
        item = reviews.get(key, {}) if isinstance(reviews, dict) else {}
        item = item if isinstance(item, dict) else {}
        refs = item.get('line_ids')
        check('revisão dos 15 s: ' + key, concrete_note(item.get('note')) and isinstance(refs, list)
              and bool(refs) and all(i in opening for i in refs), str(item))
    payoff_ids = [i for b in beats if b.get('phase') == 'payoff' and isinstance(b.get('line_ids'), list) for i in b['line_ids']]
    payoff = plan.get('payoff_review') or {}
    check('entrega da promessa identificada', isinstance(payoff, dict) and concrete_note(payoff.get('note'))
          and isinstance(payoff.get('line_ids'), list) and bool(payoff['line_ids'])
          and all(i in payoff_ids for i in payoff['line_ids']), str(payoff))
    check('revisão factual documentada', concrete_note(plan.get('facts_review')), str(plan.get('facts_review', '')))
    if cfg.get('require_final_question', True):
        check('pergunta final e convite oficial', len(lines) >= 3 and lines[-2]['text'].rstrip().endswith('?')
              and lines[-1]['text'] == cfg['closing_invite'], 'Pergunta penúltima; convite exato na última fala.')
    else:
        check('convite do canal no fechamento', lines[-1]['text'] == cfg['closing_invite'], 'Convite exato na última fala.')
    mid = ' '.join(l['text'] for l in lines[1:-2])
    early = ' '.join(l['text'] for l in lines[:-1])
    if not cfg.get('allow_second_person', False):
        check('voz documental sem você no desenvolvimento', not re.search(r'\bvoc[eê]\b', mid, re.I), 'Você fica no título e na pergunta final.')
    check('uma chamada à ação, apenas no fechamento', not re.search(r'\b(inscreva|inscrever|curta|compartilhe)\b|deixe (?:o |um )?like|antes de começar', early, re.I), 'Não antecipar convite nem inserir apresentação do canal.')
    check('indicações visuais fora da narração', all('[ON SCREEN:' not in l['text'] and '[ON SCREEN:' not in l.get('say', '') for l in lines), 'As marcações ficam no plano editorial, sem serem narradas.')
    for name in ('FACTS.md', 'TREATMENT.md'):
        check(name + ' preenchido', (episode / name).is_file() and bool((episode / name).read_text(encoding='utf-8').strip()), name)
    shared_root = Path(ambiente.read_config(root).get('shared_root') or canais.engine_root(root))
    source_paths = [episode / PLAN, episode / 'lines.json', episode / 'FACTS.md', episode / 'TREATMENT.md',
                    root / 'config/voice.md', root / 'config/yt-script.json', shared_root / 'tools/hookscore_pt.py', shared_root / 'tools/yt_script.py']
    sources = {str(p.resolve()): digest_file(p) for p in source_paths if p.is_file()}
    for p in source_paths[-4:]:
        if not p.is_file():
            raise ValueError('Insumo obrigatório ausente: ' + str(p))
    sources.update(scored['skill_files_sha256'])
    binding = digest({'plan': {k: v for k, v in plan.items() if k != 'selection_approval'},
                      'sources': {k: v for k, v in sources.items() if k != str((episode / PLAN).resolve())},
                      'manifest': {k: manifest.get(k) for k in ('title', 'style', 'perfil', 'serie', 'pipeline_revision')}})
    approval = plan.get('selection_approval')
    exception = (isinstance(approval, dict) and approval.get('by') == 'human'
                 and approval.get('binding_sha256') == binding and concrete_note(approval.get('note')))
    check('escolha entre os dois melhores ou exceção humana vigente', selected
          and (selected['id'] in scored['top_two'] or exception), 'Top 2: ' + ', '.join(scored['top_two']))
    low, high = cfg['planning_words_per_second']
    word_count = len(words(' '.join(l.get('say', l['text']) for l in lines)))
    return {'schema_version': 1, 'ok': all(c['ok'] for c in checks), 'checks': checks, 'scores': scored,
            'selected_hook': plan.get('selected_hook'), 'selection_reason': plan.get('selection_reason'),
            'selection_exception': bool(exception), 'selection_binding_sha256': binding,
            'opening_estimated_seconds': round(opening_seconds, 2), 'runtime_estimate_seconds': [round(word_count / high, 1), round(word_count / low, 1)],
            'sources_sha256': sources, 'manifest_sha256': digest({k: manifest.get(k) for k in ('title', 'style', 'perfil', 'serie', 'pipeline_revision')}),
            'beats': beats, 'lines': lines, 'editorial_review': {'opening': reviews, 'payoff': payoff, 'facts': plan.get('facts_review')},
            'limits': scored['limits'] + ['Checks automáticos verificam estrutura e vínculos; a direção julga os motivos, fatos, promessa e adequação visual.',
                                         'Os dois melhores precisam ser apresentados ao usuário na próxima parada já prevista; arquivo gerado não comprova apresentação.',
                                         'Estimativas não incluem pausas dirigidas/vinheta instrumental. Conferir tempos reais após a voz com yt.ps1 gancho.']}


def render_markdown(report):
    lines = ['# yt-script — roteiro e ganchos em português', '', 'Estado: ' + ('APTO PARA REVISÃO DE DIREÇÃO' if report['ok'] else 'BLOQUEADO'),
             '', '## Dois melhores ganchos', '']
    for hook in report['scores']['hooks'][:2]:
        lines += [f'### {hook["id"]} — {hook["score"]}/100', '', hook['opening'], '', hook['on_screen'],
                  '', f'Fórmula: {hook["formula_id"]}. {hook["formula_reason"]}', '']
        lines += [f'- {key}: {value}/100. {hook["explanations"][key]}' for key, value in hook['properties'].items()]
        lines.append('')
    lines += ['## Comparação das cinco alternativas', '']
    for h in report['scores']['hooks']:
        lines.append(f'- {h["id"]}: {h["score"]}/100; {h["estimated_seconds"]:.2f} s estimados; {h["formula_id"]}; {h["text"]}')
    lines += ['', f'Escolha: {report["selected_hook"]}. {report["selection_reason"]}', '', '## Roteiro por unidade', '']
    by_id = {l['id']: l for l in report['lines']}
    for beat in report['beats']:
        lines += [f'### {beat.get("phase", "?")}', '', str(beat.get('purpose', '')), '', str(beat.get('on_screen', '')), '']
        refs = beat.get('line_ids') if isinstance(beat.get('line_ids'), list) else []
        lines += [f'- {i}: {by_id[i]["text"]}' for i in refs if isinstance(i, str) and i in by_id]
        lines.append('')
    lines += ['## Critérios verificados', ''] + [f'- {"OK" if c["ok"] else "FALHA"}: {c["name"]}. {c["evidence"]}' for c in report['checks']]
    lines += ['', f'Estimativa de fala: {report["runtime_estimate_seconds"]} s, pelo ritmo do canal.', '', '## Limites', '']
    lines += ['- ' + s for s in report['limits']]
    return '\n'.join(lines) + '\n'


def execute(root, episode):
    root, episode = paths(root, episode)
    report = build_report(root, episode)
    atomic_json(episode / REPORT, report)
    (episode / MARKDOWN).write_text(render_markdown(report), encoding='utf-8')
    return report


def assert_current(root, episode, manifest=None):
    manifest = manifest or read_json(Path(episode) / 'episode.json')
    if not required(manifest):
        return
    expected = build_report(root, episode)
    path = Path(episode) / REPORT
    if not expected['ok']:
        raise ValueError('yt-script obrigatório: ' + ' | '.join(c['name'] for c in expected['checks'] if not c['ok']))
    if not path.is_file() or read_json(path) != expected:
        raise ValueError('Relatório yt-script ausente/desatualizado. Execute yt.ps1 roteiro <slug> ou run <slug> script-check.')
    md = Path(episode) / MARKDOWN
    if not md.is_file() or md.read_text(encoding='utf-8') != render_markdown(expected):
        raise ValueError('Relatório legível do yt-script ausente/desatualizado.')


def approve_choice(root, episode, note):
    if not concrete_note(note):
        raise ValueError('A aprovação humana exige uma justificativa concreta.')
    report = build_report(root, episode)
    other = [c['name'] for c in report['checks'] if not c['ok'] and not c['name'].startswith('escolha entre')]
    if other:
        raise ValueError('Corrigir antes da exceção: ' + ' | '.join(other))
    if report['selected_hook'] in report['scores']['top_two']:
        raise ValueError('A escolha já está entre os dois melhores; nenhuma exceção necessária.')
    plan = read_json(Path(episode) / PLAN)
    plan['selection_approval'] = {'by': 'human', 'binding_sha256': report['selection_binding_sha256'], 'note': note}
    atomic_json(Path(episode) / PLAN, plan)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--root', type=Path, required=True)
    parser.add_argument('--episode', type=Path, required=True)
    args = parser.parse_args()
    try:
        report = execute(args.root, args.episode)
        if not report['ok']:
            raise ValueError('yt-script reprovado: ' + ' | '.join(c['name'] for c in report['checks'] if not c['ok']))
        print('yt-script executado: cinco ganchos pontuados em pt-BR, top 2 e roteiro vinculados. Revisão editorial continua na direção.')
    except (ValueError, OSError) as exc:
        sys.exit(str(exc))

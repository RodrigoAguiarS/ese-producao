"""Adaptador pt-BR do yt-script. Executa score() original com critérios locais.

Sem alterar os arquivos da skill, sem traduzir o roteiro para inglês e sem rede.
"""
from pathlib import Path
import io
import math
import os
import re
import unicodedata

from cache import digest_file, read_json

STOP = set('e se voce estivesse fosse um uma o a os as de da do dos das no na em para com por que ao sua seu'.split())
VAGUE = re.compile(r'\b(chocante|inacreditavel|impressionante|assombroso|revolucionario|imperdivel)\b|voce nao vai acreditar')
CURIOSITY = re.compile(r'\b(como|por que|o que|qual|mas|ainda|quase|faltava|restava|ate|sem|porem)\b')
ACTION = re.compile(r'\b(mostra|mostrar|abre|abrir|revela|revelar|aproxima|aproximar|desce|subir|sobe|corta|cortar|compara|comparar|destaca|destacar|surge|exibe|exibir)\b')
NUMBER = re.compile(r'\b\d+(?:[.,]\d+)*\b|\b(dois|duas|tres|quatro|cinco|seis|sete|oito|nove|dez|onze|doze|treze|vinte|trinta|cem|mil|milhao|milhoes)\b')


def normalize(text):
    return ' '.join(unicodedata.normalize('NFC', text).split()).casefold()


def fold(text):
    return ''.join(c for c in unicodedata.normalize('NFKD', text.lower()) if not unicodedata.combining(c))


def words(text):
    # Letras Unicode: "você", "ação" e "São" continuam palavras inteiras.
    return re.findall(r'[^\W_]+(?:[-’\'][^\W_]+)*', text, re.UNICODE)


def skills_root():
    explicit = os.environ.get('YT_SKILLS_DIR')
    if explicit:
        return Path(explicit).expanduser().resolve()
    for base in (Path.home() / '.agents/skills', Path.home() / '.claude/skills'):
        if (base / 'yt-script/SKILL.md').is_file():
            return base.resolve()
    return (Path.home() / '.agents/skills').resolve()


def engine_files(base=None):
    base = base or skills_root()
    files = {name: base / 'yt-script' / name for name in ('SKILL.md', 'hookscore.py', 'hooks.json')}
    for name, path in files.items():
        if not path.is_file():
            raise ValueError('yt-script incompleta: ' + name + '. Confira YT_SKILLS_DIR ou a instalação da skill.')
    return files


def load_engine(base=None):
    files = engine_files(base)
    # compile/exec não grava __pycache__ na skill, inclusive sem python -B.
    # O original abre hooks.json sem fechar explicitamente e sem declarar UTF-8.
    # Fornecer a mesma leitura em memória preserva o código e evita handles/encodings do Windows.
    def read_skill_json(name):
        if Path(name).resolve() != files['hooks.json'].resolve():
            raise ValueError('Motor da skill passou a consumir arquivo não declarado; revisar o adaptador.')
        return io.StringIO(files['hooks.json'].read_text(encoding='utf-8'))
    namespace = {'__file__': str(files['hookscore.py']), '__name__': 'ese_hookscore_engine', 'open': read_skill_json}
    exec(compile(files['hookscore.py'].read_text(encoding='utf-8'), str(files['hookscore.py']), 'exec'), namespace)
    formulas = read_json(files['hooks.json'])['hooks']
    if not callable(namespace.get('score')) or not formulas:
        raise ValueError('Motor do yt-script incompatível; revisar o adaptador antes de pontuar.')
    return namespace, {f['id']: f for f in formulas}, {str(p): digest_file(p) for p in files.values()}


def score_hooks(title, hooks, config, base=None):
    if (not isinstance(config, dict) or config.get('schema_version') != 1
            or any(type(config.get(k)) not in (int, float) or not math.isfinite(config[k]) or config[k] <= 0
                   for k in ('chars_per_second', 'hook_seconds'))):
        raise ValueError('Configuração pt-BR inválida: schema_version, chars_per_second e hook_seconds.')
    if not isinstance(title, str) or not title.strip():
        raise ValueError('Informe um título para avaliar a promessa dos ganchos.')
    if not isinstance(hooks, list) or not hooks:
        raise ValueError('Informe hooks como uma lista de candidatos.')
    engine, formulas, hashes = load_engine(base)
    results, ids, texts = [], set(), set()
    for hook in hooks:
        if not isinstance(hook, dict):
            raise ValueError('Cada gancho deve ser um objeto.')
        for key in ('id', 'text', 'formula', 'on_screen', 'reason'):
            if not isinstance(hook.get(key), str) or not hook[key].strip():
                raise ValueError('Gancho sem ' + key + '.')
        if not re.fullmatch(r'[A-Za-z0-9_-]+', hook['id']) or hook['id'] in ids:
            raise ValueError('ID de gancho inválido ou duplicado: ' + hook['id'])
        if normalize(hook['text']) in texts:
            raise ValueError('Os ganchos precisam ter continuações diferentes.')
        if hook['formula'] not in formulas:
            raise ValueError('Fórmula inexistente nas 21 do yt-script: ' + hook['formula'])
        if normalize(hook['text']).startswith(normalize(title)):
            raise ValueError('text deve conter só a continuação; o título já é acrescentado pelo pontuador.')
        ids.add(hook['id']); texts.add(normalize(hook['text']))
        full = (title.strip() + ' ' if config.get('title_first', True) else '') + hook['text'].strip()
        body = fold(hook['text'])
        visual = fold(hook['on_screen'])
        salient = {w for w in words(fold(title)) if w not in STOP and len(w) > 2}
        have = set(words(body + ' ' + visual))
        overlap = len(salient & have) / len(salient) if salient else 0
        promise = round(35 + 65 * overlap)
        curiosity = min(100, 30 + 14 * len(set(CURIOSITY.findall(body))) + (25 if '?' in hook['text'] else 0))
        proper = {w for w in words(hook['text']) if w[:1].isupper() and fold(w) not in {'o', 'a', 'em', 'era', 'esta', 'este', 'como', 'mas', 'agora', 'depois'}}
        concrete = min(100, 35 + 18 * min(2, len(set(NUMBER.findall(body)))) + 12 * min(2, len(proper)))
        seconds = len(full) / config['chars_per_second']
        longest = max((len(words(s)) for s in re.split(r'[.!?;]', full) if s.strip()), default=0)
        clarity = max(0, 100 - round(max(0, seconds - config['hook_seconds']) * 12) - max(0, longest - 24) * 3)
        visual_score = min(100, 45 + min(30, len(words(visual)) * 3) + (25 if ACTION.search(visual) else 0))
        penalty = min(40, 10 * len(VAGUE.findall(body)))
        properties = {'PROMESSA': promise, 'CURIOSIDADE': curiosity, 'CONCRETUDE': concrete,
                      'CLAREZA_TEMPO': max(0, clarity - penalty), 'VISUAL': visual_score}
        # A função original calcula a nota: 60% média + 40% critério mais fraco.
        engine['PROPS'] = [(key, lambda _text, value=value: value) for key, value in properties.items()]
        engine['classify'] = lambda _text: (formulas[hook['formula']]['name'], 0)
        parts, verdict, formula, _ = engine['score'](full)
        results.append({'id': hook['id'], 'text': hook['text'], 'opening': full, 'on_screen': hook['on_screen'],
                        'formula_id': hook['formula'], 'formula': formula, 'formula_reason': hook['reason'],
                        'properties': parts, 'score': verdict, 'estimated_seconds': round(seconds, 2),
                        'words': len(words(full)), 'explanations': {
                            'PROMESSA': f'{len(salient & have)}/{len(salient)} termos do título na continuação/imagem; correspondência lexical, não entendimento semântico.',
                            'CURIOSIDADE': 'Marcas portuguesas de pergunta/contraste/lacuna, sem premiar a mera presença de “você” ou palavras de morte.',
                            'CONCRETUDE': 'Números e nomes identificáveis; existência de fonte não é verificada pelo pontuador.',
                            'CLAREZA_TEMPO': f'{seconds:.1f} s estimados pelo ritmo do canal; frases longas e adjetivos vagos reduzem a nota.',
                            'VISUAL': 'Indicação visual concreta e verbos de ação; adequação da imagem exige revisão editorial.'}})
    results.sort(key=lambda r: (-r['score'], r['id']))
    return {'schema_version': 1, 'language': 'pt-BR', 'engine': 'yt-script/hookscore.py:score + critérios pt-BR locais',
            'skill_files_sha256': hashes, 'hooks': results, 'top_two': [r['id'] for r in results[:2]],
            'limits': ['Nota heurística de critérios explícitos; não mede nem prevê retenção, cliques ou viralização.',
                       'Não verifica fatos, fontes, precisão histórica, originalidade ou interpretação semântica.',
                       'A classificação de fórmula é declarada pelo autor e validada contra hooks.json, não inferida por padrões ingleses.']}

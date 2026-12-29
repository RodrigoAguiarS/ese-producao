"""CTA do canal E SE...?: como o roteiro fecha.

Cada canal tem o seu arquivo. O motor (tools/yt_script.py) só chama `checks`; o texto do convite
continua em config/yt-script.json.
"""
import re


def checks(lines, plan, cfg):
    """(nome, passou, evidência) de cada regra de CTA."""
    early = ' '.join(line['text'] for line in lines[:-1])
    return [
        ('pergunta final e convite oficial',
         len(lines) >= 3 and lines[-2]['text'].rstrip().endswith('?') and lines[-1]['text'] == cfg['closing_invite'],
         'Pergunta penúltima; convite exato na última fala.'),
        ('uma chamada à ação, apenas no fechamento',
         not re.search(r'\b(inscreva|inscrever|curta|compartilhe)\b|deixe (?:o |um )?like|antes de começar', early, re.I),
         'Não antecipar convite nem inserir apresentação do canal.'),
    ]

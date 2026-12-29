"""CTA do canal de IA: como o roteiro fecha.

Cada canal tem o seu arquivo. O motor (tools/yt_script.py) só chama `checks`; o texto padrão do
convite fica em config/yt-script.json. A pergunta final é opcional e não se pede inscrição.

Outro texto só neste episódio: em editorial/yt-script.json,
`"closing_invite": {"text": "...", "reason": "pedido do usuário"}`.
"""
import re


def checks(lines, plan, cfg):
    """(nome, passou, evidência) de cada regra de CTA."""
    result = []
    invite = cfg['closing_invite']
    own = plan.get('closing_invite')
    if own is not None:
        data = own if isinstance(own, dict) else {}
        text, reason = data.get('text'), data.get('reason')
        result.append(('convite próprio do episódio justificado',
                       isinstance(text, str) and bool(text.strip()) and not re.search(r'\b(?:se )?inscrev', text, re.I)
                       and isinstance(reason, str) and len(reason.strip()) >= 12
                       and not re.search(r'\b(TODO|PREENCHER|A DEFINIR|PENDENTE)\b', reason, re.I), str(own)))
        invite = text
    early = ' '.join(line['text'] for line in lines[:-1])
    result.append(('convite do canal no fechamento', lines[-1]['text'] == invite, 'Convite exato na última fala.'))
    result.append(('uma chamada à ação, apenas no fechamento',
                   not re.search(r'\b(inscreva|inscrever|curta|compartilhe)\b|deixe (?:o |um )?like|antes de começar', early, re.I),
                   'Não antecipar convite nem inserir apresentação do canal.'))
    return result

"""Trava das ferramentas históricas ou especializadas de tools/ (native_*, prepare_part*, thumbnail_stage, publish_thumbnail).

Elas atendem episódios ou reconstruções específicos, executam ao serem chamadas (sem --help nem ensaio) e gravam em pastas de
episódio. Não são comandos genéricos do produtor. A trava impede a execução acidental:

- executadas pelo runner (`ese.ps1 run`, que define ESE_PIPELINE=1): liberadas, como nos manifestos que já as declaram;
- executadas diretamente: exigem ESE_HISTORICO=1, uma decisão consciente do operador.
"""
import os
import sys


def exigir(nome, via_runner=False):
    """Encerra com código 2 e mensagem objetiva se a chamada não for autorizada."""
    if os.environ.get('ESE_HISTORICO') == '1':
        return
    if via_runner and os.environ.get('ESE_PIPELINE') == '1':
        return
    print(f'ERRO: {nome} é uma ferramenta histórica/especializada, não um comando genérico do produtor. '
          'Ela escreve em pastas de episódio e não tem ensaio (--dry-run). Para usá-la de propósito em um episódio já '
          'preparado para ela, defina ESE_HISTORICO=1 (veja o README, seção de ferramentas históricas).', file=sys.stderr)
    sys.exit(2)

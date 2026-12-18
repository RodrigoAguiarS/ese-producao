"""Hook de contexto: reimprime decisões, pendências e inegociáveis do episódio ativo.

Usado por .claude/settings.json em PreCompact (entra nas instruções do resumo) e SessionStart (após compactação,
retomada ou sessão nova). Somente leitura; não depende de memória do modelo.
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import canais  # noqa: E402
import episodios  # noqa: E402
from pipeline import ROOT, context  # noqa: E402


def active_root():
    """Canal com o registro de episódio mais recente; sem registros, o canal padrão."""
    best = (0, canais.default_root(ROOT))
    for root in [ROOT, *sorted((ROOT / 'canais').glob('*'))]:
        for folder in episodios.discover(root):
            for name in ('DECISOES.md', 'PENDENCIAS.md', 'production-state.json'):
                if (folder / 'DECISOES.md').is_file() and (folder / name).is_file():
                    best = max(best, ((folder / name).stat().st_mtime, root), key=lambda item: item[0])
    return best[1]

if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    channel, rest = canais.pop_channel(sys.argv[1:])
    print(context(canais.select(ROOT, channel) if channel else active_root(), rest[0] if rest else None))

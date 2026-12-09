"""Hook de contexto: reimprime decisões, pendências e inegociáveis do episódio ativo.

Usado por .claude/settings.json em PreCompact (entra nas instruções do resumo) e SessionStart (após compactação,
retomada ou sessão nova). Somente leitura; não depende de memória do modelo.
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from pipeline import ROOT, context  # noqa: E402

if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    print(context(ROOT, sys.argv[1] if len(sys.argv) > 1 else None))

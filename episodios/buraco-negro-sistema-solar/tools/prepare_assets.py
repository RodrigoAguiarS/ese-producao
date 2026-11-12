"""Copia as fontes OFL do estilo (cópias já presentes na biblioteca, somente leitura) para fonts/ e registra dependências.
Nenhum download. Fontes: Architects Daughter (letras à mão) e B612 (campos técnicos do bloco de título)."""
import shutil
from common import *

SRC = LIB / 'output/lua-desaparecesse-de-repente/fonts'
items = {
    'ArchitectsDaughter.ttf': SRC / 'ArchitectsDaughter.ttf',
    'B612-Regular.ttf': SRC / 'B612-Regular.ttf',
    'B612-Bold.ttf': SRC / 'B612-Bold.ttf',
    'OFL-B612.txt': SRC / 'OFL-B612.txt',
    'OFL-architectsdaughter.txt': LIB / 'styles/microgame/demo/fonts/OFL-architectsdaughter.txt',
}
(P / 'fonts').mkdir(exist_ok=True)
for name, src in items.items():
    if not src.exists():
        raise FileNotFoundError(src)
    shutil.copyfile(src, P / 'fonts' / name)
write('sources/dependencies.json', {
    'fonts': {n: {'sha256': sha(P / 'fonts' / n), 'copied_from': str(s).replace(chr(92), '/')} for n, s in items.items()},
    'licence': 'Architects Daughter e B612: SIL Open Font License 1.1 (arquivos OFL-*.txt)',
    'note': 'Cópias de arquivos que já existiam na biblioteca (somente leitura); nada foi baixado.'})
print('Fontes copiadas:', ', '.join(items))

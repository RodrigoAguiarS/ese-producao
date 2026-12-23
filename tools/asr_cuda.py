"""Registra DLLs NVIDIA dos wheels no próprio venv Windows, sem alterar PATH global."""
import os
from pathlib import Path
import sys
import sysconfig


_handles = []


def load_libraries():
    if os.name != 'nt':
        return
    folder = Path(sysconfig.get_path('purelib')) / 'nvidia'
    bins = sorted(folder.glob('*/bin'))
    for path in bins:
        _handles.append(os.add_dll_directory(str(path)))
    if bins:
        os.environ['PATH'] = os.pathsep.join(map(str, bins)) + os.pathsep + os.environ.get('PATH', '')


def register():
    if os.name != 'nt' or sys.prefix == sys.base_prefix:
        raise SystemExit('Execute com o Python de um venv Windows do produtor.')
    folder = Path(sysconfig.get_path('purelib'))
    for library in ('cublas', 'cudnn'):
        if not (folder / 'nvidia' / library / 'bin').is_dir():
            raise SystemExit('Instale requirements/asr-cuda.txt antes de registrar as DLLs.')
    (folder / '_ese_cuda.py').write_text(Path(__file__).read_text(encoding='utf-8'), encoding='utf-8')
    (folder / 'ese_cuda.pth').write_text('import _ese_cuda\n', encoding='utf-8')
    print('DLLs NVIDIA registradas para novos processos de ' + sys.executable)


if __name__ == '__main__':
    register()
else:
    load_libraries()

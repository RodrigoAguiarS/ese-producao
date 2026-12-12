"""Stage read-only library licence texts for a producer episode."""
from pathlib import Path
import json,sys,shutil
sys.path.insert(0,str(Path(__file__).resolve().parent))
import ambiente
R=Path(sys.argv[1]).resolve();E=Path(sys.argv[2]).resolve();C,_=ambiente.load(R);L=Path(C['lemo_root'])
(E/'sources').mkdir(exist_ok=True)
for src,n in [(L/'LICENSE','LICENSE-lemo.txt'),(L/'core/branding/ese-outro/fonts/OFL-Barlow.txt','OFL-Barlow.txt')]:
    shutil.copyfile(src,E/'sources'/n)
print('LicençasMIT/OFL preservadas em sources; biblioteca somente leitura.')

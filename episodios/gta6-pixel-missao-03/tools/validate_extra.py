"""Mede o MP4 atual e insumos atuais. Observação e escuta são registradas pelo agente, não inventadas por este script."""
import re
import numpy as np, soundfile as sf
from sheets import *
T=read('timeline.json');MP4=P/(P.name+'.mp4');hashmp4=sha(MP4);checks=[]
def check(name,ok,evidence):checks.append(dict(name=name,ok=bool(ok),evidence=evidence))
probe=Path(ENV['ffmpeg']).with_name('ffprobe.exe')
info=json.loads(run([probe,'-v','error','-count_frames','-show_entries','stream=codec_name,width,height,display_aspect_ratio,sample_aspect_ratio,r_frame_rate,avg_frame_rate,nb_read_frames,duration:format=duration','-of','json',MP4]).stdout)
write('validation/ffprobe-final.json',info)
reference=json.loads(run([probe,'-v','error','-show_entries','stream=codec_name,width,height,display_aspect_ratio,sample_aspect_ratio,r_frame_rate,duration:format=duration','-of','json',P.parent/'gta6-pixel-missao-02/gta6-pixel-missao-02.mp4']).stdout)
write('validation/ffprobe-missao-02.json',reference)
check('Configuração compatível com o MP4 real da Missão 02',any(s.get('width')==1080 and s.get('height')==1920 and s.get('r_frame_rate')=='30/1' and s.get('display_aspect_ratio')=='9:16' for s in reference['streams']),reference)
video=next(s for s in info['streams'] if s['codec_name']=='h264')
check('MP4 vertical 1080×1920, SAR 1:1 e DAR 9:16',(video['width'],video['height'],video['display_aspect_ratio'],video['sample_aspect_ratio'])==(1080,1920,'9:16','1:1'),video)
check('30 fps; 1920 quadros decodificados',video['r_frame_rate']=='30/1' and int(video['nb_read_frames'])==1920,video)
check('Duração real 64 s',abs(float(info['format']['duration'])-64)<.05,info['format'])
check('Oito cenas contíguas incluindo vinheta na oitava',len(T['scenes'])==8 and T['scenes'][0]['t0']==0 and T['scenes'][-1]['t1']==64 and all(a['t1']==b['t0'] for a,b in zip(T['scenes'],T['scenes'][1:])),T['scenes'])
page=read('validation/page-checks.json');proof=read('validation/proof-index.json');sound=read('validation/sound-metrics.json')
check('Escala ×6 inteira e paleta indexada nas provas',all(not p['non_uniform_blocks'] and not p['off_palette_blocks'] and p['colors_used']<=36 for p in page['scale_and_palette']),page['scale_and_palette'])
check('Render determinístico fora de ordem',all(d['ok'] for d in page['determinism']),page['determinism'])
check('Provas correspondem às fontes atuais',all(sha(P/n)==h for n,h in proof['source_hashes'].items()) and all(sha(P/n)==h for n,h in proof['output_hashes'].items()),'Hashes de todas as fontes e folhas de inspeção conferidos')
sub=page['info']['subtitles']
check('Caixas de legenda na zona segura do Shorts',all(c['lines']<=5 and c['x0']>=58 and c['x1']<=960 and c['y1']<=1440 for c in sub),sub)
check('Legendas ≥1,8 s, cauda ≥0,6 s, sem sobreposição',all(c['t1']-c['t0']>=1.799 and c['t1']-c['speech_end']>=.599 for c in T['cues']) and all(a['t1']<=b['t0'] for a,b in zip(T['cues'],T['cues'][1:])),[(c['id'],c['t0'],c['speech_end'],c['t1']) for c in T['cues']])
check('Palavras das legendas vinculadas a tempos reais ASR',all(c.get('words') and all(w['start']<=w['end'] for w in c['words']) for c in T['cues']),'timeline.json cues.words; asr de 11 tomadas em takes-asr.json')
o=page['info']['outro'];q=next(c for c in T['cues'] if c['display']=='question')
check('Vinheta oficial 61–64 s, pergunta e fala alinhadas',o['t0']==61 and o['end']==64 and not o['warnings'] and abs(o['questionStart']-q['t0'])<1/30 and max(c['speech_end'] for c in T['cues'])<61.25,o)
stems={n:sf.read(P/'audio'/f'{n}.wav',always_2d=True)[0] for n in ['narracao','musica','efeitos','ambiencia','mix']}
err=float(np.max(np.abs(stems['mix']-sum(stems[n] for n in ['narracao','musica','efeitos','ambiencia']))))
check('Mix corresponde aos quatro stems separados',err<1e-6,{'max_absolute_error':err})
check('Stems medidos correspondem aos arquivos atuais',all(sha(P/'audio'/f'{n}.wav')==h for n,h in sound['audio_sha256'].items()),sound['audio_sha256'])
check('Dois silêncios reais sem corte de voz',len(sound['silences'])>=2 and all(s['peak']==0 and s['t1']-s['t0']>=.4 for s in sound['silences']),sound['silences'])
check('Níveis relativos à voz medidos em janelas coincidentes',-23<sound['stems_during_speech_db']['music']<-17 and -18<sound['stems_during_speech_db']['effects']<-12 and -24<sound['stems_during_speech_db']['ambience']<-20,sound['stems_during_speech_db'])
orig=read('sources/preservation.json');changed=[n for n,h in orig.items() if not Path(n).is_file() or sha(n)!=h]
check('Episódios anteriores preservados byte a byte',not changed,{'files_checked':len(orig),'changed':changed})
for n in ['px','font','sprites','extra']:
 check('Reuso sem regeneração: '+n,sha(P/'src/shared'/f'{n}.js')==sha(P.parent/'gta6-pixel-missao-02/src/shared'/f'{n}.js'),str(P/'src/shared'/f'{n}.js'))
# Decodificação integral com detecção de preto; o log permanece em disco.
r=run([ENV['ffmpeg'],'-hide_banner','-v','info','-i',MP4,'-vf','blackdetect=d=0.08:pix_th=0.01','-f','null','-'])
(P/'validation/full-decode.log').write_text(r.stderr,encoding='utf-8')
blacks=re.findall(r'black_start:([\d.]+) black_end:([\d.]+)',r.stderr)
check('Decodificação integral sem erro e sem intervalos pretos',not blacks,{'black_intervals':blacks,'log':'validation/full-decode.log'})
# Movimento do arquivo comprimido: não confundir presença de ruído com atuação; as tiras têm revisão separada.
import subprocess
raw=subprocess.run([ENV['ffmpeg'],'-v','error','-i',str(MP4),'-vf','fps=10,scale=180:320:flags=neighbor,format=gray','-f','rawvideo','-'],stdout=subprocess.PIPE,stderr=subprocess.PIPE,check=True).stdout
frames=np.frombuffer(raw,dtype=np.uint8).reshape(-1,320,180)
diff=np.abs(frames[1:].astype(np.float32)-frames[:-1].astype(np.float32)).mean((1,2))
frozen=[i/10 for i in range(0,600,10) if float(diff[i:i+10].max())<.01]
check('Movimento temporal no MP4 em todas as janelas de um segundo de gameplay',not frozen,{'frozen_windows':frozen,'sample_frames':len(frames),'note':'Não substitui inspeção das manobras em strips.'})
write('validation/motion.json',dict(fps=10,mean_absolute_diff=diff.tolist(),frozen_windows=frozen))
(P/'stills/final').mkdir(parents=True,exist_ok=True)
run([ENV['ffmpeg'],'-v','error','-y','-i',MP4,'-vf','fps=1,scale=270:480','-q:v','2',P/'stills/final/%03d.jpg'])
fs=sorted((P/'stills/final').glob('*.jpg'));sheet(fs,'validation/final-sheet.jpg',8,270,[f'{i+.5:.1f} s' for i in range(len(fs))])
run([ENV['ffmpeg'],'-v','error','-y','-ss','23.7','-i',MP4,'-frames:v','1','-q:v','2',P/'poster.jpg'])
# Quadros finais dos movimentos críticos, retirados do MP4 efetivo, não do browser.
critical=proof['critical_strips'];finalstrips={}
for name in ['moto','aproximacao','embarque','servidores','registro','ameaca','observador','vinheta']:
 ts=critical[name];files=[]
 for t in ts:
  dest=P/'stills/final'/f'{name}_{t:.3f}.jpg';run([ENV['ffmpeg'],'-v','error','-y','-ss',str(min(t,63.95)),'-i',MP4,'-frames:v','1','-vf','scale=270:480','-q:v','2',dest]);files.append(dest)
 sheet(files,f'validation/final-{name}.jpg',min(8,len(files)),216,[f'{t:.2f}s' for t in ts]);finalstrips[name]=ts
write('validation/final-proof-index.json',dict(mp4_sha256=hashmp4,scene_samples=len(fs),critical=finalstrips))
write('validation/extra-checks.json',dict(mp4_sha256=hashmp4,checks=checks))
official=read('validation/integration-checks.json')['checks']
lines=['# Validação real — Missão 03: O Trem Fantasma','',f'MP4: `{MP4.name}` — SHA-256 `{hashmp4}`.','',f'**1080 × 1920 · 9:16 · 30 fps · {info["format"]["duration"]} s · 8 cenas · vinheta 61–64 s.**','',f'Integração oficial: {sum(c["ok"] for c in official)}/{len(official)}. Complementares: {sum(c["ok"] for c in checks)}/{len(checks)}.','', '## Resultados medidos','']
for c in checks:lines.append(f'- {"PASS" if c["ok"] else "FAIL"} — {c["name"]}: `{str(c["evidence"])[:2400]}`')
lines+=['','## Inspeção e limites','','Quadros de duas posições por cena, model sheet e tiras de 0,2 s: `validation/visual-review.md`. Revisão de quadros do MP4 e movimento final: `validation/final-review.md`. Comparação real: `comparacao.jpg` (demo, Missão 02, Missão 01).','', 'Áudio: `validation/audio-checks.json`, `validation/sound-metrics.json`, `validation/full-transcriptions.json`. ASR não é audição. Não houve audição subjetiva em dispositivo físico nem observação audiovisual integral em velocidade normal; esta limitação permanece explícita e impede alegar aprovação perceptiva integral do som.','', '## Continuidade e reconstrução','','Acontece23:37–23:39, após Farol23:10 e antes da Parte2 às23:40. O prazo00:00 passa a ser decodificado do dispositivo; faltam23min no início. Beto embarca no Trem07, descobre milhares de perfis, seu nome e os registros das missões; PREVISÃO003 anuncia sua eliminação na Missão04, AMANHÃ00:04. Observador sem identidade; autoria do Oráculo desconhecida. Explosão e morte não se consumam. Gancho: Missão04 — Traição na Cidade. HUD0120 e semSEGREDOS/ATENÇÃO preservados. Adições compartilhadas em `../gta6-pixel-trilogia/`.','', 'Exceções: 30 fps (STYLE 24), framebuffer retrato 180×320 ×6, legendas na zona segura e −16 LUFS (STYLE −14), seguindo pedido e compatibilidade da Missão 01; biblioteca não alterada.','', 'Créditos e licenças: `CREDITS`. Rebuild pelo runner: `REBUILD.md`.']
(P/'VALIDATION.md').write_text('\n'.join(lines)+'\n',encoding='utf-8')
print('Complementares:',sum(c['ok'] for c in checks),'/',len(checks))
if not all(c['ok'] for c in checks):
 print([c for c in checks if not c['ok']]);raise SystemExit(1)

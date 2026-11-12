from pathlib import Path
import json
E=Path(__file__).resolve().parents[1];T=json.loads((E/'timeline.json').read_text());V=json.loads((E/'events.json').read_text())['ev']
rows=['# Mapa de cues medidos — Parte3','',f"Duração{T['duration']:.3f}s;120bpm/0,5s. Tempo de imagem/foley vem do mesmo evento; ações em frações de cena ajustadas à voz real, não acelerada. A assinatura oficial ocupa os últimos3s.",'','| Tempo | Cena | Tipo | Estado / função |','|---|---|---|---|']
for e in V:
    if e['type']=='text-blip':continue
    s=next((i+1 for i,s in enumerate(T['scenes']) if s['t0']<=e['t']<s['t1']),8)
    d={k:v for k,v in e.items() if k not in ['t','type']}
    rows.append(f"| {e['t']:.6f}s | {s} | {e['type']} | {json.dumps(d,ensure_ascii=False)} |")
rows+=['','## Falas','']+[f"- {c['id']}: {c['t0']:.6f}–{c['speech_end']:.6f}s de voz; legenda até{c['t1']:.6f}s. {c['text']}" for c in T['cues']]
(E/'CUE-MAP.md').write_text('\n'.join(rows)+'\n',encoding='utf-8');print('Mapa de cues da timeline e eventos reais gerado.')

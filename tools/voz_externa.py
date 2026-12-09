"""Narração por arquivos externos (ex.: ElevenLabs), alternativa ao voz.py (Edge TTS).

Nunca gera voz. Cada fala de lines.json precisa de um arquivo próprio <id>.<ext> na pasta
declarada em params.voice_source.dir (dentro do episódio). O original não é alterado:
a tomada técnica decodificada, com silêncio de borda aparado, vai para audio/voice/<id>.wav.

Uso:
  python voz_externa.py --root R --episode E                  # etapa voice (pipeline)
  python voz_externa.py --root R --episode E --ingest PASTA   # copia originais para o episódio (uma vez)

Contrato de saída igual ao voz.py: audio/voice/<id>.wav e audio/voice/dur.json, mais
validation/voice-import.json com a associação arquivo → fala e as medições de integridade.
Problemas (arquivo ausente, decodificação com erro, silêncio, clipping, duração anômala)
falham a etapa nomeando a fala; não há substituição automática por outra voz.
"""
import argparse
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
import soundfile as sf

from cache import atomic_json, digest_file, inside, read_json

EXTS = ('.mp3', '.wav', '.flac', '.m4a', '.ogg')
DEFAULTS = {
    'dir': 'audio/voice-source',
    'onset_db': -55.0,       # limiar (RMS 5 ms, dBFS) para achar o 1º/último som; baixo para não cortar consoantes suaves
    'pre_s': 0.03,           # silêncio mantido antes do 1º som (legenda/onset ≤ 0,08 s no validador oficial)
    'post_s': 0.10,          # silêncio mantido depois do último som (decay); arquivos ElevenLabs têm ~0,1–0,15 s de cauda
    'fade_s': 0.005,         # rampa só dentro da margem de silêncio, contra cliques
    'min_s': 0.8, 'max_s': 30.0,
}


def ffmpeg_paths(env):
    ff = Path(env['ffmpeg'])
    return ff, ff.with_name('ffprobe.exe' if os.name == 'nt' else 'ffprobe')


def probe(ffprobe, path):
    r = subprocess.run([str(ffprobe), '-v', 'error', '-show_streams', '-show_format', '-of', 'json', str(path)],
                       capture_output=True, text=True, encoding='utf-8', errors='replace')
    if r.returncode:
        raise ValueError(r.stderr.strip()[:300] or 'ffprobe falhou')
    data = json.loads(r.stdout)
    audio = [s for s in data.get('streams', []) if s.get('codec_type') == 'audio']
    if not audio:
        raise ValueError('sem trilha de áudio')
    s = audio[0]
    return {'codec': s.get('codec_name'), 'sample_rate': int(s.get('sample_rate', 0)),
            'channels': int(s.get('channels', 0)), 'bit_rate': int(s.get('bit_rate') or data['format'].get('bit_rate') or 0),
            'duration': float(data['format'].get('duration') or s.get('duration') or 0)}


def decode(ffmpeg, path, sr):
    """Decodifica na taxa nativa (sem reamostrar), float32 mono; stderr não vazio = arquivo danificado."""
    r = subprocess.run([str(ffmpeg), '-v', 'error', '-i', str(path), '-vn', '-ac', '1', '-ar', str(sr),
                        '-f', 'f32le', '-'], capture_output=True)
    errors = r.stderr.decode('utf-8', 'replace').strip()
    if r.returncode:
        raise ValueError('decodificação falhou: ' + errors[:300])
    return np.frombuffer(r.stdout, dtype=np.float32).copy(), errors


def frame_db(y, sr, ms=5):
    n = max(1, int(sr * ms / 1000)); k = len(y) // n
    if k == 0:
        return np.array([-120.0]), n
    rms = np.sqrt(np.mean(y[:k * n].reshape(k, n) ** 2, axis=1) + 1e-12)
    return 20 * np.log10(rms), n


def find_source(folder, line_id):
    hits = [folder / (line_id + e) for e in EXTS if (folder / (line_id + e)).is_file()]
    return hits


def ingest(root, episode, source_dir, cfg):
    """Copia os originais para o episódio, sem sobrescrever arquivo diferente e sem tocar na origem."""
    source_dir = Path(source_dir).resolve(); dest = episode / cfg['dir']
    dest.mkdir(parents=True, exist_ok=True)
    copied, same = [], []
    for f in sorted(source_dir.iterdir()):
        if not f.is_file() or f.suffix.lower() not in EXTS:
            continue
        target = dest / f.name
        if target.exists():
            if digest_file(target) == digest_file(f):
                same.append(f.name); continue
            raise ValueError(f'{target} já existe com conteúdo diferente; não sobrescrevo. Remova ou renomeie manualmente.')
        fd, tmp = tempfile.mkstemp(prefix=f.stem + '-', suffix='.tmp', dir=dest); os.close(fd)
        try:
            shutil.copyfile(f, tmp)
            if digest_file(tmp) != digest_file(f):
                raise ValueError('cópia divergente: ' + f.name)
            os.replace(tmp, target)
        finally:
            if os.path.exists(tmp):
                os.unlink(tmp)
        copied.append(f.name)
    print(json.dumps({'origem': str(source_dir), 'destino': str(dest), 'copiados': copied, 'iguais': same},
                     ensure_ascii=False))


def generate(root, episode):
    env = read_json(root / 'config/ambiente.local.json')
    if inside(episode, Path(env['lemo_root']).resolve()):
        raise ValueError('Não gerar dentro do Lemo.')
    manifest = read_json(episode / 'episode.json')
    cfg = dict(DEFAULTS, **(manifest['params'].get('voice_source') or {}))
    if cfg.get('kind') != 'external':
        raise ValueError('params.voice_source.kind precisa ser "external" para usar voz_externa.py.')
    folder = (episode / cfg['dir']).resolve()
    if not inside(folder, episode):
        raise ValueError('params.voice_source.dir precisa ficar dentro do episódio.')
    lines = read_json(episode / 'lines.json')
    if not isinstance(lines, list) or not lines:
        raise ValueError('lines.json precisa conter falas, com id e text.')
    ffmpeg, ffprobe = ffmpeg_paths(env)
    out_dir = episode / 'audio/voice'; out_dir.mkdir(parents=True, exist_ok=True)
    report, problems, durations, used = [], [], {}, set()
    for line in lines:
        lid = str(line.get('id', ''))
        if not re.fullmatch(r'[a-zA-Z0-9_-]+', lid):
            raise ValueError('ID inválido em lines.json: ' + lid)
        item = {'id': lid, 'text': line.get('text'), 'problems': []}
        hits = find_source(folder, lid)
        if not hits:
            item['problems'].append(f'arquivo ausente: esperado {lid}.mp3 (ou {"/".join(EXTS)}) em {cfg["dir"]}')
        elif len(hits) > 1:
            item['problems'].append('mais de um arquivo para a mesma fala: ' + ', '.join(h.name for h in hits))
        if item['problems']:
            report.append(item); problems.append(lid); continue
        src = hits[0]; used.add(src.name)
        item.update(source=src.name, source_sha256=digest_file(src), source_bytes=src.stat().st_size)
        try:
            info = probe(ffprobe, src); item['source_info'] = info
            y, warn = decode(ffmpeg, src, info['sample_rate'])
            if warn:
                item['problems'].append('avisos de decodificação (arquivo possivelmente danificado): ' + warn[:200])
        except ValueError as e:
            item['problems'].append(str(e)); report.append(item); problems.append(lid); continue
        sr = info['sample_rate']; total = len(y) / sr
        peak = float(np.max(np.abs(y))) if len(y) else 0.0
        clipped = int(np.sum(np.abs(y) >= 0.999))
        db, n = frame_db(y, sr)
        voiced = edge_runs(db > cfg['onset_db'], n / sr)
        item.update(decoded_s=round(total, 4), peak_dbfs=round(20 * np.log10(peak + 1e-12), 2), clipped_samples=clipped)
        if not len(voiced):
            item['problems'].append('sem voz audível (arquivo silencioso)')
            report.append(item); problems.append(lid); continue
        on = voiced[0] * n; off = (voiced[-1] + 1) * n
        a = max(0, on - int(cfg['pre_s'] * sr)); b = min(len(y), off + int(cfg['post_s'] * sr))
        take = y[a:b].astype(np.float32).copy()
        f = int(cfg['fade_s'] * sr)
        # Rampa curta só nas bordas da margem de silêncio: não alcança a fala (pre_s/post_s > fade_s).
        if f and len(take) > 2 * f:
            take[:f] *= np.linspace(0, 1, f, dtype=np.float32); take[-f:] *= np.linspace(1, 0, f, dtype=np.float32)
        speech = db[voiced[0]:voiced[-1] + 1]
        item.update(trim_head_s=round(a / sr, 4), trim_tail_s=round((len(y) - b) / sr, 4),
                    speech_s=round((off - on) / sr, 4), take_s=round(len(take) / sr, 4),
                    speech_rms_p50_dbfs=round(float(np.percentile(speech[speech > -60], 50)), 2) if np.any(speech > -60) else None,
                    longest_internal_pause_s=round(float(_longest_gap(db[voiced[0]:voiced[-1] + 1] > -45) * n / sr), 3))
        if clipped > 8:
            item['problems'].append(f'clipping: {clipped} amostras em ±1,0')
        if not cfg['min_s'] <= item['take_s'] <= cfg['max_s']:
            item['problems'].append(f'duração anômala da fala: {item["take_s"]} s')
        if item['speech_rms_p50_dbfs'] is not None and item['speech_rms_p50_dbfs'] < -40:
            item['problems'].append(f'nível de fala muito baixo: {item["speech_rms_p50_dbfs"]} dBFS')
        if item['problems']:
            report.append(item); problems.append(lid); continue
        dest = out_dir / (lid + '.wav')
        fd, tmp = tempfile.mkstemp(prefix=lid + '-', suffix='.wav', dir=out_dir); os.close(fd)
        try:
            sf.write(tmp, take, sr, subtype='PCM_24')
            if not dest.exists() or digest_file(dest) != digest_file(tmp):
                os.replace(tmp, dest)
        finally:
            if os.path.exists(tmp):
                os.unlink(tmp)
        item.update(output='audio/voice/' + lid + '.wav', output_sha256=digest_file(dest), output_sample_rate=sr,
                    output_format='WAV PCM 24 bit mono, taxa nativa do original (sem reamostragem)')
        durations[lid] = round(sf.info(str(dest)).frames / sr, 6)
        report.append(item)
    extra = sorted(f.name for f in folder.iterdir() if f.is_file() and f.suffix.lower() in EXTS and f.name not in used) \
        if folder.is_dir() else []
    atomic_json(episode / 'validation/voice-import.json', {
        'generator': 'tools/voz_externa.py (importação; nenhuma voz sintetizada)',
        'voice': manifest['params'].get('voice'), 'source_dir': cfg['dir'], 'settings': cfg,
        'lines': report, 'unassociated_files': extra, 'problems': problems})
    if problems:
        detail = '; '.join(f"{i['id']}: {' | '.join(i['problems'])}" for i in report if i['problems'])
        raise ValueError('Falas que precisam de correção no arquivo de origem: ' + detail)
    atomic_json(out_dir / 'dur.json', durations)
    print(json.dumps({'takes': len(lines), 'importadas': len(durations), 'sem_fala_associada': extra,
                      'total_s': round(sum(durations.values()), 3)}, ensure_ascii=False))


def edge_runs(mask, frame_s, min_run_s=0.03, min_gap_s=0.1):
    """Índices sonoros, descartando nas bordas estalos isolados (trecho < 30 ms separado da fala por > 100 ms).
    Só as pontas são filtradas; pausas e sons internos da fala ficam intactos."""
    idx = np.flatnonzero(mask)
    if not len(idx):
        return idx
    runs = np.split(idx, np.flatnonzero(np.diff(idx) > 1) + 1)
    while len(runs) > 1 and len(runs[0]) * frame_s < min_run_s and (runs[1][0] - runs[0][-1]) * frame_s > min_gap_s:
        runs.pop(0)
    while len(runs) > 1 and len(runs[-1]) * frame_s < min_run_s and (runs[-1][0] - runs[-2][-1]) * frame_s > min_gap_s:
        runs.pop()
    return np.concatenate(runs)


def _longest_gap(mask):
    best = cur = 0
    for v in mask:
        cur = 0 if v else cur + 1; best = max(best, cur)
    return best


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--root', required=True); parser.add_argument('--episode', required=True)
    parser.add_argument('--ingest')
    a = parser.parse_args()
    root = Path(a.root).resolve(); episode = Path(a.episode).resolve()
    if not inside(episode, root / 'episodios'):
        sys.exit('Episódio fora da pasta de produção.')
    try:
        if a.ingest:
            m = read_json(episode / 'episode.json')
            ingest(root, episode, a.ingest, dict(DEFAULTS, **(m['params'].get('voice_source') or {})))
        else:
            generate(root, episode)
    except ValueError as e:
        sys.exit(str(e))

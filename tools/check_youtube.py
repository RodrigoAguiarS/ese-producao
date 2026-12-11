"""Confere youtube.md do episódio (título, descrição e tags para publicar) e grava validation/youtube-checks.json.

Uso: python tools/check_youtube.py <pasta-do-episódio>
Limites do YouTube: título ≤ 100 caracteres, descrição ≤ 5000, tags ≤ 500 no total, sem "<" nem ">".
"""
import json, math, re, sys
from pathlib import Path


def blocks(md):
    """Seções '## Nome' seguidas de um bloco ```text ... ```."""
    out = {}
    for m in re.finditer(r'^## (.+?)\s*\n+```text\n(.*?)\n```', md, re.S | re.M):
        out[m.group(1).strip().lower()] = m.group(2)
    return out


def main(ep):
    P = Path(ep)
    checks = []
    check = lambda name, ok, ev: checks.append({'name': name, 'ok': bool(ok), 'evidence': ev})
    f = P / 'youtube.md'
    if not f.exists():
        check('youtube.md existe', False, str(f))
    else:
        M = json.loads((P / 'episode.json').read_text(encoding='utf-8'))
        b = blocks(f.read_text(encoding='utf-8'))
        title, desc, tags = b.get('título', ''), b.get('descrição', ''), b.get('tags', '')
        check('seções Título, Descrição e Tags presentes em blocos de texto', title and desc and tags, sorted(b))
        check('título = title do episode.json', title.strip() == M['title'].strip(), title)
        check('título ≤ 100 caracteres', 0 < len(title) <= 100, len(title))
        check('descrição ≤ 5000 caracteres', 0 < len(desc) <= 5000, len(desc))
        check('sem "<" nem ">" no título e na descrição (o YouTube recusa)', not re.search('[<>]', title + desc), 'ok')
        tag_list = [t.strip() for t in tags.split(',') if t.strip()]
        check('tags ≤ 500 caracteres no total', len(','.join(tag_list)) <= 500, f'{len(tag_list)} tags, {len(",".join(tag_list))} caracteres')
        hashtags = re.findall(r'#\w+', desc)
        check('hashtags entre 1 e 15', 1 <= len(hashtags) <= 15, hashtags)
        if M.get('pipeline_revision', 0) >= 7:
            check('Ao publicar e campos TikTok presentes', all(b.get(k, '').strip() for k in
                  ('ao publicar', 'tiktok — legenda', 'tiktok — ao publicar')), sorted(b))
            check('hashtags YouTube entre 3 e 6 com #ESE', 3 <= len(hashtags) <= 6 and '#ESE' in hashtags, hashtags)
            # Usar a duração da timeline, incluindo vinheta, não o intervalo permitido pelo perfil.
            timeline = P / 'timeline.json'
            duration = None
            try:
                duration = json.loads(timeline.read_text(encoding='utf-8')).get('duration')
            except (OSError, ValueError, AttributeError):
                pass
            valid_duration = type(duration) in (int, float) and math.isfinite(duration) and duration > 0
            check('duração válida em timeline.json para classificar publicação', valid_duration, duration)
            if valid_duration and M['params']['height'] > M['params']['width'] and duration <= 180:
                check('#Shorts presente no YouTube vertical de até 3 minutos', '#Shorts' in hashtags, hashtags)
            tk = re.findall(r'#\w+', b.get('tiktok — legenda', ''))
            check('hashtags TikTok entre 3 e 6 com #ESE', 3 <= len(tk) <= 6 and '#ESE' in tk, tk)
        refs = ''.join((P / n).read_text(encoding='utf-8') for n in ('FACTS.md', 'CREDITS') if (P / n).exists())
        urls = re.findall(r'https?://\S+', desc)
        doi = lambda u: (re.search(r'10\.\d{4,}/\S+', u) or [None])[0]
        loose = [u for u in urls if u.rstrip('.,);') not in refs and not (doi(u) and doi(u).rstrip('.,);') in refs)]
        check('links de fontes da descrição constam em FACTS.md ou CREDITS', urls and not loose, loose or f'{len(urls)} links')
        question = (json.loads((P / 'outro.json').read_text(encoding='utf-8')).get('question') or {}).get('text') if (P / 'outro.json').exists() else None
        if question:
            check('pergunta final do vídeo repetida na descrição', question.strip() in desc, question)
    (P / 'validation').mkdir(exist_ok=True)
    (P / 'validation/youtube-checks.json').write_text(json.dumps({'checks': checks}, ensure_ascii=False, indent=2), encoding='utf-8')
    bad = [c['name'] for c in checks if not c['ok']]
    print(json.dumps({'checks': len(checks), 'failed': bad}, ensure_ascii=False))
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1]))

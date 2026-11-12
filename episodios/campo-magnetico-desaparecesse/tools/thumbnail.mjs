import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const [episodeDir, sourcePath, outputPath, layoutPath, timeValue, sizeValue, title, titleRest, ...titleLines] = process.argv.slice(2);
if (![episodeDir, sourcePath, outputPath, layoutPath, timeValue, sizeValue, title, titleRest].every(Boolean) || titleLines.length === 0) {
  throw new Error('Uso: thumbnail.mjs episódio origem saída layout tempo WxH título complemento linhas...');
}

const [w, h] = sizeValue.split('x').map(Number);
const time = Number(timeValue);
if (![w, h, time].every(Number.isFinite) || w < 1 || h < 1 || time < 0) {
  throw new Error('Dimensões ou instante inválidos para a thumbnail.');
}
if (titleLines.join(' ') !== titleRest) {
  throw new Error('As linhas de composição não correspondem exatamente ao complemento do título.');
}

const localEnv = JSON.parse(fs.readFileSync(path.resolve(episodeDir, '..', '..', 'config', 'ambiente.local.json'), 'utf8').replace(/^\uFEFF/, ''));
const lib = path.resolve(localEnv.lemo_root);
const { openDemo, closeServer } = await import(pathToFileURL(path.join(lib, 'core', 'render', 'page.mjs')).href);
const { browser, page } = await openDemo(episodeDir, { w, h, q: 'nosub=1' });

try {
  await page.evaluate(async t => {
    await document.fonts.ready;
    window.render(t);
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  }, time);
  await page.screenshot({ path: sourcePath, type: 'jpeg', quality: 95 });

  const logoPath = path.join(lib, 'assets', 'branding', 'logo-ese.png');
  const logo = `data:image/png;base64,${fs.readFileSync(logoPath).toString('base64')}`;
  const layout = await page.evaluate(async options => {
    document.documentElement.style.background = '#050a22';
    document.body.style.background = [
      'radial-gradient(circle at 12% 24%, rgba(255,184,98,.25), transparent 22%)',
      'radial-gradient(circle at 78% 12%, rgba(77,240,196,.10), transparent 20%)',
      'linear-gradient(180deg, #050a22, #101a52 62%, #050a22)',
    ].join(',');
    const canvas = document.querySelector('#c');
    canvas.style.transform = 'translate(-150px, 500px) scale(1.1)';
    canvas.style.transformOrigin = '0 0';

    const overlay = document.createElement('div');
    overlay.id = 'thumbnail-composition';
    Object.assign(overlay.style, {
      position: 'fixed', inset: '0', zIndex: '30', pointerEvents: 'none', overflow: 'hidden',
      background: 'linear-gradient(180deg, rgba(5,10,34,.10), transparent 28%, transparent 76%, rgba(5,10,34,.12))',
    });

    const card = document.createElement('div');
    Object.assign(card.style, {
      position: 'absolute', left: '58px', top: '400px', width: '964px', height: '520px',
      boxSizing: 'border-box', padding: '32px 32px 28px', textAlign: 'center',
      background: '#050a22',
      borderTop: '4px solid rgba(255,184,98,.92)',
      boxShadow: '0 18px 48px rgba(0,0,0,.50), inset 0 2px 0 rgba(255,236,200,.22)',
      color: '#f3e6c8',
    });

    const kicker = document.createElement('div');
    kicker.textContent = 'E SE';
    Object.assign(kicker.style, {
      font: "400 112px/1 'IM Fell English', Georgia, serif", letterSpacing: '.08em',
      color: '#4df0c4', textShadow: '0 2px 10px rgba(0,0,0,.8)',
    });
    card.append(kicker);

    const body = document.createElement('div');
    body.setAttribute('aria-label', options.titleRest);
    Object.assign(body.style, {
      marginTop: '24px', font: "400 62px/1.16 'IM Fell English', Georgia, serif",
      letterSpacing: '.005em', textShadow: '0 2px 8px rgba(0,0,0,.95)',
    });
    for (const line of options.titleLines) {
      const row = document.createElement('div');
      row.textContent = line;
      body.append(row);
    }
    card.append(body);
    overlay.append(card);

    const mark = document.createElement('img');
    mark.id = 'thumbnail-logo';
    mark.alt = '';
    mark.src = options.logo;
    Object.assign(mark.style, {
      position: 'absolute', left: '788px', top: '1229px', width: '162px', height: '162px',
      objectFit: 'contain', filter: 'drop-shadow(0 5px 12px rgba(0,0,0,.72))',
    });
    overlay.append(mark);
    document.body.append(overlay);
    await mark.decode();

    const rect = element => {
      const r = element.getBoundingClientRect();
      return { x: r.x, y: r.y, width: r.width, height: r.height, right: r.right, bottom: r.bottom };
    };
    return {
      title: options.title,
      displayedText: `${kicker.textContent} ${options.titleLines.join(' ')}`,
      titleLines: options.titleLines,
      font: "IM Fell English",
      fontLoaded: document.fonts.check("62px 'IM Fell English'"),
      canvasTransform: canvas.style.transform,
      cardBounds: rect(card),
      logoBounds: rect(mark),
      logoSource: options.logoPath,
      logoSourcePx: { width: mark.naturalWidth, height: mark.naturalHeight },
      subjectBoundsEstimate: { x: 250, y: 940, right: 715, bottom: 1410 },
      time: options.time,
      viewport: { width: innerWidth, height: innerHeight },
    };
  }, {
    title,
    titleRest,
    titleLines,
    logo,
    logoPath,
    time,
  });

  if (!layout.fontLoaded) throw new Error('A fonte IM Fell English não carregou para a composição.');
  if (layout.logoSourcePx.width !== layout.logoSourcePx.height || layout.logoSourcePx.width !== 1254) {
    throw new Error(`O logo oficial tem dimensões inesperadas: ${layout.logoSourcePx.width}x${layout.logoSourcePx.height}.`);
  }
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(layoutPath, JSON.stringify(layout, null, 2) + '\n', 'utf8');
  await page.screenshot({ path: outputPath, type: 'jpeg', quality: 95 });
  console.log(`Thumbnail renderizada em ${w}x${h}, quadro ${time.toFixed(2)} s.`);
} finally {
  await browser.close();
  closeServer();
}

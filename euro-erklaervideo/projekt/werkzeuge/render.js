// Rendert film.html Bild für Bild und kodiert direkt mit ffmpeg (H.264).
// Aufruf: node werkzeuge/render.js [ausgabe.mp4] [--von s] [--bis s] [--worker 4]
// Schreibt außerdem daten/geraeusche.json (Zeitpunkte der Geräusche).
const { chromium } = require('playwright');
const { spawn, execFileSync } = require('child_process');
const path = require('path'), fs = require('fs');

const ROOT = path.resolve(__dirname, '..');
const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
const OUT = path.resolve(args[0] && !args[0].startsWith('--') ? args[0] : path.join(ROOT, 'render', 'video_ohne_ton.mp4'));
const WORKER = +opt('--worker', 4);
const TMP = path.join(ROOT, 'render', 'teile'); fs.mkdirSync(TMP, { recursive: true });

async function seite(browser) {
  const p = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  p.on('pageerror', (e) => { console.error('FEHLER', e.message); process.exit(1); });
  await p.addInitScript(() => { window.__RENDER__ = true; });
  await p.goto('file://' + path.join(ROOT, 'film.html'));
  await p.evaluate(() => { document.body.classList.add('render'); return Promise.all([...document.fonts].map((f) => f.load())); });
  await p.evaluate(() => document.fonts.ready);
  return p;
}

(async () => {
  const browser = await chromium.launch({ args: ['--disable-gpu-vsync'] });
  const p0 = await seite(browser);
  const info = await p0.evaluate(() => ({ TOTAL: T.TOTAL, fps: T.fps, sfx: sammleGeraeusche() }));
  fs.writeFileSync(path.join(ROOT, 'daten', 'geraeusche.json'), JSON.stringify(info.sfx, null, 1));
  await p0.close();
  const fps = info.fps, von = Math.round(+opt('--von', 0) * fps), bis = Math.round(+opt('--bis', info.TOTAL) * fps);
  const n = bis - von, per = Math.ceil(n / WORKER);
  console.log(`Rendere ${n} Bilder (${(n / fps).toFixed(1)} s) mit ${WORKER} Workern …`);
  const t0 = Date.now(); let fertig = 0;
  const teile = [];
  await Promise.all([...Array(WORKER).keys()].map(async (w) => {
    const a = von + w * per, b = Math.min(bis, a + per); if (a >= b) return;
    const datei = path.join(TMP, `teil${w}.mp4`); teile[w] = datei;
    const page = await seite(browser);
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'png', '-i', '-',
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-g', String(fps * 2), '-r', String(fps), datei]);
    ff.stderr.on('data', (d) => process.stderr.write(d));
    const done = new Promise((r) => ff.on('close', r));
    const canvas = page.locator('canvas');
    for (let f = a; f < b; f++) {
      await page.evaluate((t) => render(t), f / fps);
      const buf = await page.screenshot({ type: 'png', clip: { x: 0, y: 0, width: 1920, height: 1080 } });
      if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
      fertig++;
      if (fertig % 300 === 0) { const s = (Date.now() - t0) / 1000; console.log(`  ${fertig}/${n}  ${(fertig / s).toFixed(1)} Bilder/s`); }
    }
    ff.stdin.end(); await done; await page.close();
  }));
  await browser.close();
  const liste = path.join(TMP, 'liste.txt');
  fs.writeFileSync(liste, teile.filter(Boolean).map((f) => `file '${f}'`).join('\n'));
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', liste, '-c', 'copy', '-movflags', '+faststart', OUT]);
  console.log('fertig:', OUT, ((Date.now() - t0) / 1000).toFixed(0), 's');
})();

// Rendert einzelne Standbilder zur Kontrolle: node werkzeuge/standbilder.js ausgabeordner t1 t2 ...
// Zeiten in Sekunden oder als Beat-Name (z. B. p2/jahr2002+1.5)
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => {
  const [out, ...zeiten] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  p.on('pageerror', (e) => console.error('FEHLER', e.message)); p.on('console', (m) => { if (m.type() === 'error') console.error('KONSOLE', m.text()); });
  await p.addInitScript(() => { window.__RENDER__ = true; });
  await p.goto('file://' + path.resolve(__dirname, '..', 'film.html'));
  await p.evaluate(() => { document.body.classList.add('render'); return document.fonts.ready; });
  await p.evaluate(() => Promise.all([...document.fonts].map((f) => f.load())));
  for (const z of zeiten) {
    const t = await p.evaluate((z) => {
      const m = z.match(/^(p\d|intro|schluss|quellen)(?:\/(\w+))?([+-][\d.]+)?$/);
      if (!m) return +z;
      const base = m[2] ? beat(m[1], m[2]).start : SEG[m[1]].start; return base + (m[3] ? +m[3] : 0);
    }, z);
    await p.evaluate((t) => render(t), t);
    const f = path.join(out, z.replace(/[\/+]/g, '_') + '.png');
    await p.locator('canvas').screenshot({ path: f }); console.log(f, t.toFixed(2));
  }
  await b.close();
})();

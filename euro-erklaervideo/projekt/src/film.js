// Ablaufsteuerung: wählt die Szene zur Zeit t, blendet zwischen Blöcken über,
// stellt render(t) für den Export bereit und eine einfache Vorschau im Browser.

const cv = document.getElementById('c');
const ctx = cv.getContext('2d');
const T = { TOTAL: TIMELINE.TOTAL, fps: TIMELINE.fps };

// Überblendung (Sekunden) beim Eintritt in ein Segment
const UEBER = { intro: 0, p1: 0, p2: 0.7, p3: 0.7, p4: 0.7, p5: 0.7, schluss: 0, quellen: 0.9 };

const buf = document.createElement('canvas'); buf.width = W; buf.height = H;
const bctx = buf.getContext('2d');

function segAt(t) {
  const s = TIMELINE.segmente;
  for (let i = s.length - 1; i >= 0; i--) if (t >= s[i].start) return i;
  return 0;
}

function drawSeg(c, i, t) {
  const s = TIMELINE.segmente[i];
  c.save();
  SZENEN[s.id](c, t);
  c.restore();
}

function render(t) {
  t = clamp(t, 0, T.TOTAL - 1e-4);
  const i = segAt(t), s = TIMELINE.segmente[i];
  const u = UEBER[s.id] || 0;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
  drawSeg(ctx, i, t);
  if (u > 0 && i > 0 && t - s.start < u) {
    // vorheriges Segment im letzten Zustand darüberlegen und ausblenden
    bctx.setTransform(1, 0, 0, 1, 0, 0); bctx.globalAlpha = 1;
    drawSeg(bctx, i - 1, s.start - 0.001);
    ctx.globalAlpha = 1 - eio((t - s.start) / u);
    ctx.drawImage(buf, 0, 0); ctx.globalAlpha = 1;
  }
}
window.render = render; window.T = T;

// Geräusch-Ereignisse (siehe GERAEUSCHE() in szenen.js)
window.sammleGeraeusche = () => GERAEUSCHE();

// ---------------- Vorschau ----------------
if (!window.__RENDER__) {
  document.fonts.ready.then(() => {
    const pos = document.getElementById('pos'), zeit = document.getElementById('zeit');
    pos.max = T.TOTAL;
    let t = 0, playing = false, last = 0;
    const audio = new Audio('audio/vorschau_mix.flac'); audio.preload = 'auto';
    const fmt = (x) => `${Math.floor(x / 60)}:${(x % 60).toFixed(1).padStart(4, '0')}`;
    const show = () => { render(t); pos.value = t; zeit.textContent = fmt(t) + ' / ' + fmt(T.TOTAL); };
    const loop = (now) => {
      if (playing) { t += (now - last) / 1000; if (t >= T.TOTAL) { t = T.TOTAL; playing = false; audio.pause(); } }
      last = now; show(); requestAnimationFrame(loop);
    };
    const toggle = () => {
      playing = !playing;
      if (playing && document.getElementById('ton').checked) { audio.currentTime = t; audio.play().catch(() => {}); } else audio.pause();
    };
    document.getElementById('play').onclick = toggle;
    document.addEventListener('keydown', (e) => { if (e.code === 'Space') { e.preventDefault(); toggle(); } });
    pos.oninput = () => { t = +pos.value; audio.currentTime = t; };
    const h = location.hash.slice(1); if (h) t = +h;
    requestAnimationFrame((n) => { last = n; loop(n); });
  });
}

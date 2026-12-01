// Grundlagen: Farben, Zeitfunktionen, Zeichenhelfer.
// Alle Szenen zeichnen auf eine 1920 × 1080 Leinwand.

const W = 1920, H = 1080;

const C = {
  ink: '#14213D',       // Tintenblau (Grund)
  ink2: '#0C1530',      // dunkler
  ink3: '#25365E',      // heller, für Flächen auf Tintenblau
  ink4: '#3A4D7A',
  paper: '#F5EFE2',     // Papierweiß
  paper2: '#E8DFCB',
  paper3: '#D8CCB2',
  silver: '#CDD2D9', silverD: '#8E96A3', silverL: '#EEF1F4',
  brass: '#D6AE52', brassD: '#9E7A2A', brassL: '#F0D58C',
  accent: '#FF6A3D',    // Akzent: das, worauf man gerade schauen soll
  accentD: '#D9481E',
  skin: '#E9BC93', skinD: '#C9946B',
  wood: '#B98A5A', woodD: '#8C6138',
  // 1998: Sepia-Welt
  s_bg: '#E9DAB9', s_bg2: '#DCC9A2', s_ink: '#4E3B28', s_ink2: '#7A6247', s_paper: '#F6ECD4',
  green: '#4F8A5B'
};

// ---------- Zeit ----------
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, p) => a + (b - a) * p;
const prog = (t, a, b) => clamp((t - a) / (b - a));
const eio = (p) => p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
const eo = (p) => 1 - Math.pow(1 - p, 3);
const ei = (p) => p * p * p;
const eback = (p) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2); };
const ein = (t, a, d = 0.6, e = eo) => e(prog(t, a, a + d)); // Einblende-Fortschritt

// Segment- und Beat-Zugriff aus der Zeitleiste
const SEG = {};
for (const s of TIMELINE.segmente) SEG[s.id] = s;
function beat(blockId, cue) {
  const b = SEG[blockId].beats.find((x) => x.cue === cue);
  if (!b) throw new Error('Beat fehlt: ' + blockId + '/' + cue);
  return b;
}
// lokale Zeit seit Beat-Beginn
const bt = (t, blockId, cue) => t - beat(blockId, cue).start;
const bEnd = (blockId, cue) => { const b = beat(blockId, cue); return b.start + b.dauer; };

// ---------- Geräusch-Ereignisse (für die separate Geräuschspur) ----------
const SFX = [];
function sfx(name, t, gain = 1) { SFX.push({ name, t: Math.round(t * 1000) / 1000, gain }); }

// ---------- Zeichnen ----------
const FONTS = { sans: 'Inter', serif: 'Source Serif 4', mono: 'DejaVu Sans Mono' };

function txt(ctx, s, x, y, o = {}) {
  const size = o.size || 48, weight = o.weight || 600, fam = FONTS[o.font || 'sans'];
  ctx.save();
  ctx.globalAlpha *= (o.alpha == null ? 1 : o.alpha);
  ctx.font = `${o.italic ? 'italic ' : ''}${weight} ${size}px "${fam}"`;
  ctx.fillStyle = o.color || C.paper;
  ctx.textAlign = o.align || 'left';
  ctx.textBaseline = o.base || 'alphabetic';
  if (o.spacing) ctx.letterSpacing = o.spacing + 'px';
  if (o.shadow) { ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 3; }
  ctx.fillText(s, x, y);
  ctx.restore();
}
function txtW(ctx, s, o = {}) {
  ctx.save();
  ctx.font = `${o.weight || 600} ${o.size || 48}px "${FONTS[o.font || 'sans']}"`;
  if (o.spacing) ctx.letterSpacing = o.spacing + 'px';
  const w = ctx.measureText(s).width; ctx.restore(); return w;
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function fillRR(ctx, x, y, w, h, r, fill, stroke, lw = 3) {
  rr(ctx, x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}
function shadow(ctx, blur = 30, oy = 10, a = 0.3) {
  ctx.shadowColor = `rgba(0,0,0,${a})`; ctx.shadowBlur = blur; ctx.shadowOffsetY = oy;
}
function noShadow(ctx) { ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0; ctx.shadowOffsetX = 0; }

function circle(ctx, x, y, r, fill, stroke, lw = 3) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}
function star(ctx, x, y, r, fill) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, rr2 = i % 2 ? r * 0.42 : r;
    ctx.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2);
  }
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}
function bg(ctx, color) { ctx.fillStyle = color; ctx.fillRect(0, 0, W, H); }

// Leichte Papierstruktur (deterministisch, ohne Zufall pro Frame)
let _grain = null;
function grain(ctx, alpha = 0.06) {
  if (!_grain) {
    _grain = document.createElement('canvas'); _grain.width = 512; _grain.height = 512;
    const g = _grain.getContext('2d'); const im = g.createImageData(512, 512);
    let s = 12345; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < im.data.length; i += 4) { const v = 110 + rnd() * 120; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
    g.putImageData(im, 0, 0);
  }
  ctx.save(); ctx.globalAlpha = alpha; ctx.globalCompositeOperation = 'overlay';
  for (let x = 0; x < W; x += 512) for (let y = 0; y < H; y += 512) ctx.drawImage(_grain, x, y);
  ctx.restore();
}
function vignette(ctx, a = 0.35) {
  const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.95);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(40,25,10,${a})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}

// Beschriftungs-Plakette (große, gut lesbare Kurzbeschriftung)
function label(ctx, s, x, y, o = {}) {
  const size = o.size || 46, pad = o.pad || 22, a = o.alpha == null ? 1 : o.alpha;
  if (a <= 0) return;
  const w = txtW(ctx, s, { size, weight: o.weight || 700 }) + pad * 2, h = size * 1.55;
  let x0 = x; if (o.align === 'center') x0 = x - w / 2; if (o.align === 'right') x0 = x - w;
  ctx.save(); ctx.globalAlpha *= a;
  fillRR(ctx, x0, y - h / 2, w, h, h / 2, o.bg || C.paper, o.stroke || null, 3);
  txt(ctx, s, x0 + w / 2, y + size * 0.36, { size, weight: o.weight || 700, color: o.color || C.ink, align: 'center' });
  ctx.restore();
  return w;
}

// Kapitelmarke oben links (nur kurz zu Beginn eines Blocks)
function kapitel(ctx, t, blockId, nummer, titel, dunkel = true) {
  const s = SEG[blockId].start, a = ein(t, s + 0.2, 0.6) * (1 - ein(t, s + 5.0, 0.8, eio));
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a;
  const fg = dunkel ? C.paper : C.ink;
  circle(ctx, 112, 92, 30, C.accent);
  txt(ctx, String(nummer), 112, 104, { size: 34, weight: 800, color: '#fff', align: 'center' });
  txt(ctx, titel, 160, 104, { size: 34, weight: 600, color: fg });
  ctx.restore();
}

function pathFill(ctx, d, fill, stroke, lw) {
  const p = new Path2D(d);
  if (fill) { ctx.fillStyle = fill; ctx.fill(p); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 1; ctx.lineJoin = 'round'; ctx.stroke(p); }
  return p;
}
const _p2d = new Map();
function P(d) { let p = _p2d.get(d); if (!p) { p = new Path2D(d); _p2d.set(d, p); } return p; }

// Pfeil
function arrow(ctx, x1, y1, x2, y2, color, lw = 6, head = 22, p = 1) {
  const x = lerp(x1, x2, p), y = lerp(y1, y2, p);
  ctx.save(); ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = lw; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x, y); ctx.stroke();
  if (p > 0.05) {
    const a = Math.atan2(y2 - y1, x2 - x1);
    ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * 4, y + Math.sin(a) * 4);
    ctx.lineTo(x - Math.cos(a - 0.45) * head, y - Math.sin(a - 0.45) * head);
    ctx.lineTo(x - Math.cos(a + 0.45) * head, y - Math.sin(a + 0.45) * head); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

function check(ctx, x, y, s, color, p = 1) {
  ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = s * 0.18; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath();
  const pts = [[x - s * 0.4, y], [x - s * 0.1, y + s * 0.3], [x + s * 0.45, y - s * 0.35]];
  const L1 = 0.4, q = clamp(p);
  ctx.moveTo(...pts[0]);
  if (q < L1) ctx.lineTo(lerp(pts[0][0], pts[1][0], q / L1), lerp(pts[0][1], pts[1][1], q / L1));
  else { ctx.lineTo(...pts[1]); const r = (q - L1) / (1 - L1); ctx.lineTo(lerp(pts[1][0], pts[2][0], r), lerp(pts[1][1], pts[2][1], r)); }
  ctx.stroke(); ctx.restore();
}

// Grauwert-/Sepia-Filter über die gesamte Leinwand (für Standbild und 1998)
function tintAll(ctx, color, alpha, mode = 'color') {
  if (alpha <= 0) return;
  ctx.save(); ctx.globalCompositeOperation = mode; ctx.globalAlpha = alpha;
  ctx.fillStyle = color; ctx.fillRect(0, 0, W, H); ctx.restore();
}

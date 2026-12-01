// Wiederkehrende Gegenstände: Münze, Hand, Portemonnaie, Geldscheine, Schauplätze.

// ======================= ZWEI-EURO-MÜNZE =======================
// Aufbau wie das Original: Kern silberfarben, Ring goldfarben (Messing).
// opts.side: 'eu' (gemeinsame europäische Seite) | 'de' (deutsche nationale Seite)
// opts.flip: Drehung um die senkrechte Achse in halben Umdrehungen (0 = Vorderseite, 1 = Rückseite)
// opts.tilt: 1 = von vorn, < 1 = liegt flach (perspektivisch gestaucht)
function coin(ctx, x, y, r, o = {}) {
  const flip = o.flip || 0, tilt = o.tilt == null ? 1 : o.tilt, rot = o.rot || 0;
  const a = flip * Math.PI, sx = Math.cos(a);
  const side = (Math.floor(flip + 0.5) % 2 === 0) ? (o.side || 'eu') : ((o.side || 'eu') === 'eu' ? 'de' : 'eu');
  const thick = r * 0.085;
  ctx.save(); ctx.translate(x, y);
  if (o.alpha != null) ctx.globalAlpha *= o.alpha;
  if (o.shadow !== false) {
    ctx.save(); ctx.scale(Math.max(Math.abs(sx), 0.06), tilt);
    ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = r * 0.25; ctx.shadowOffsetY = r * 0.08 / Math.max(tilt, 0.3);
    circle(ctx, 0, 0, r, C.brassD); ctx.restore();
  }
  // Rand (Kante) – sichtbar beim Drehen und wenn die Münze liegt
  const ex = Math.sin(a) * thick * (sx < 0 ? -1 : 1), ey = (1 - tilt) * thick * 1.6;
  if (Math.abs(ex) > 0.5 || ey > 0.5) {
    const n = 8;
    for (let i = n; i >= 1; i--) {
      ctx.save(); ctx.translate(ex * i / n, ey * i / n); ctx.scale(Math.max(Math.abs(sx), 0.03), tilt);
      circle(ctx, 0, 0, r, i % 2 ? '#8A6A24' : '#A07C30'); ctx.restore();
    }
  }
  ctx.save(); ctx.scale(Math.max(Math.abs(sx), 0.03), tilt); ctx.rotate(rot);
  coinFace(ctx, r, side);
  // Glanz
  const sh = o.shine == null ? 0.25 : o.shine;
  if (sh > 0) {
    const g = ctx.createLinearGradient(-r, -r, r, r);
    const k = clamp(0.5 + 0.5 * Math.sin(a * 2 + (o.glint || 0)));
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(clamp(k - 0.12), 'rgba(255,255,255,0)');
    g.addColorStop(k, `rgba(255,255,255,${sh})`); g.addColorStop(clamp(k + 0.12), 'rgba(255,255,255,0)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    circle(ctx, 0, 0, r, g);
  }
  ctx.restore(); ctx.restore();
}

function coinFace(ctx, r, side) {
  const ri = r * 0.728; // Kern: 18,75 mm von 25,75 mm Durchmesser
  // Ring (Messing)
  let g = ctx.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r);
  g.addColorStop(0, C.brassL); g.addColorStop(0.55, C.brass); g.addColorStop(1, C.brassD);
  circle(ctx, 0, 0, r, g);
  circle(ctx, 0, 0, r * 0.965, null, 'rgba(110,80,20,0.55)', r * 0.012);
  // Kern (Kupfernickel, silberfarben)
  g = ctx.createRadialGradient(-ri * 0.35, -ri * 0.4, ri * 0.05, 0, 0, ri);
  g.addColorStop(0, C.silverL); g.addColorStop(0.6, C.silver); g.addColorStop(1, C.silverD);
  circle(ctx, 0, 0, ri, g);
  circle(ctx, 0, 0, ri, null, 'rgba(80,70,50,0.6)', r * 0.012);
  if (side === 'eu') coinEU(ctx, r, ri); else coinDE(ctx, r, ri);
}

// Relief: dunkle Kante unten rechts, helle oben links
function relief(ctx, draw, base, dk = 'rgba(60,60,70,0.55)', lt = 'rgba(255,255,255,0.7)', o = 1.6) {
  ctx.save(); ctx.translate(o, o); draw(dk); ctx.restore();
  ctx.save(); ctx.translate(-o * 0.7, -o * 0.7); draw(lt); ctx.restore();
  draw(base);
}

function coinEU(ctx, r, ri) {
  // Gemeinsame Seite (seit 2007): große „2“, Europakarte, „EURO“, sechs Linien mit zwölf Sternen.
  // Vereinfachte Zeichnung, kein Abbild der Prägung.
  const k = r / 300;
  ctx.save();
  ctx.beginPath(); ctx.arc(0, 0, r * 0.99, 0, Math.PI * 2); ctx.clip();
  // Linien (laufen über Kern und Ring)
  const ang = -0.38;
  for (let i = 0; i < 6; i++) {
    const off = (i - 2.5) * r * 0.105 + r * 0.12;
    const cx = Math.cos(ang), cy = Math.sin(ang), nx = -cy, ny = cx;
    const x1 = nx * off - cx * r * 0.05, y1 = ny * off - cy * r * 0.05;
    const x2 = nx * off + cx * r * 0.95, y2 = ny * off + cy * r * 0.95;
    ctx.strokeStyle = 'rgba(70,70,80,0.55)'; ctx.lineWidth = 2.2 * k;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    star(ctx, x2 - cx * r * 0.06, y2 - cy * r * 0.06, 13 * k, 'rgba(120,90,30,0.85)');
    star(ctx, x1 + cx * r * 0.03, y1 + cy * r * 0.03, 11 * k, 'rgba(90,90,100,0.75)');
  }
  // Europakarte im Kern rechts oben
  const m = KARTEN.muenze, s = (ri * 1.05) / m.w;  // Karte rechts oben im Kern
  ctx.save();
  ctx.beginPath(); ctx.arc(0, 0, ri * 0.985, 0, Math.PI * 2); ctx.clip();
  ctx.translate(-ri * 0.02, -ri * 0.86); ctx.scale(s * 0.86, s * 0.86);
  const p = P(m.land);
  ctx.save(); ctx.translate(3 / s, 3 / s); ctx.fillStyle = 'rgba(70,72,85,0.45)'; ctx.fill(p); ctx.restore();
  ctx.fillStyle = '#DDE1E6'; ctx.fill(p);
  ctx.strokeStyle = 'rgba(90,95,110,0.7)'; ctx.lineWidth = 1.2 / s; ctx.stroke(p);
  ctx.restore();
  // große 2
  relief(ctx, (col) => txt(ctx, '2', -ri * 0.42, ri * 0.48, { size: 300 * k, weight: 800, color: col, align: 'center' }), '#B9BFC8');
  // EURO
  relief(ctx, (col) => txt(ctx, 'EURO', ri * 0.4, ri * 0.6, { size: 54 * k, weight: 700, color: col, align: 'center', spacing: 4 * k }), '#AEB4BD', undefined, undefined, 1.1);
  txt(ctx, 'LL', ri * 0.72, ri * 0.2, { size: 16 * k, weight: 600, color: 'rgba(80,80,90,0.7)', align: 'center' });
  ctx.restore();
}

function coinDE(ctx, r, ri) {
  // Deutsche nationale Seite: Bundesadler, Kranz aus zwölf Sternen auf dem Ring, Jahr, Prägezeichen.
  const k = r / 300;
  for (let i = 0; i < 12; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 6, rr2 = (r + ri) / 2;
    const x = Math.cos(a) * rr2, y = Math.sin(a) * rr2;
    star(ctx, x + 1.5 * k, y + 1.5 * k, 22 * k, 'rgba(100,70,15,0.7)');
    star(ctx, x - 1 * k, y - 1 * k, 22 * k, 'rgba(255,240,190,0.8)');
    star(ctx, x, y, 22 * k, '#C49A3E');
  }
  relief(ctx, (col) => eagle(ctx, 0, -ri * 0.06, ri * 1.08, col), '#959DA9', 'rgba(50,50,60,0.7)', 'rgba(255,255,255,0.85)', 2.4 * k);
  relief(ctx, (col) => txt(ctx, '2002', 0, ri * 0.84, { size: 40 * k, weight: 700, color: col, align: 'center' }), '#A9AFB8', undefined, undefined, 1);
  relief(ctx, (col) => txt(ctx, 'A', ri * 0.62, ri * 0.5, { size: 34 * k, weight: 700, color: col, align: 'center' }), '#A9AFB8', undefined, undefined, 1);
}

// Stilisierter Bundesadler (Kopf zur Betrachterseite links), s = Bezugsbreite
function eagle(ctx, x, y, s, col) {
  const u = s / 200;
  ctx.save(); ctx.translate(x, y); ctx.scale(u, u); ctx.fillStyle = col;
  // Flügel: oben ausgebreitet, Schwungfedern als Bögen nach außen unten
  for (const sgn of [1, -1]) {
    ctx.save(); ctx.scale(sgn, 1);
    ctx.beginPath(); ctx.moveTo(16, -36);
    ctx.quadraticCurveTo(52, -86, 104, -70);
    const A = [106, -58], Bp = [58, 54], N = 6;
    ctx.lineTo(A[0], A[1]);
    for (let i = 0; i < N; i++) {
      const p0 = [lerp(A[0], Bp[0], i / N), lerp(A[1], Bp[1], i / N)], p1 = [lerp(A[0], Bp[0], (i + 1) / N), lerp(A[1], Bp[1], (i + 1) / N)];
      const m = [(p0[0] + p1[0]) / 2 + 0.914 * 26, (p0[1] + p1[1]) / 2 + 0.406 * 26];
      ctx.quadraticCurveTo(m[0], m[1], p1[0], p1[1]);
    }
    ctx.quadraticCurveTo(36, 44, 18, 18); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // Körper, Hals, Kopf, Schnabel
  ctx.beginPath(); ctx.ellipse(0, 6, 28, 52, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-5, -42, 15, 20, -0.3, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(-11, -62, 17, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-24, -70); ctx.lineTo(-48, -64); ctx.quadraticCurveTo(-44, -54, -32, -55); ctx.lineTo(-22, -54); ctx.closePath(); ctx.fill();
  // Schwanzfächer
  for (let i = -2; i <= 2; i++) {
    ctx.save(); ctx.translate(0, 48); ctx.rotate(i * 0.24);
    ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(-8, 42); ctx.quadraticCurveTo(0, 52, 8, 42); ctx.lineTo(9, 0); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // Fänge
  for (const sgn of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(sgn * 12, 40); ctx.lineTo(sgn * 34, 62); ctx.lineTo(sgn * 29, 68); ctx.lineTo(sgn * 8, 50); ctx.closePath(); ctx.fill();
    for (let j = 0; j < 3; j++) { ctx.beginPath(); ctx.arc(sgn * (31 + j * 6), 66 + j * 4, 4.5, 0, Math.PI * 2); ctx.fill(); }
  }
  ctx.restore();
}

// ======================= HAND =======================
// (x, y) = Punkt zwischen Daumen und Zeigefinger; Hand kommt von rechts.
function capsule(ctx, x1, y1, x2, y2, w, fill) {
  ctx.save(); ctx.strokeStyle = fill; ctx.lineWidth = w; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.restore();
}
function hand(ctx, x, y, o = {}) {
  const s = o.scale || 1, ang = o.angle || 0, open = o.open || 0;
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
  const sleeve = o.sleeve || C.ink4;
  // Ärmel
  ctx.fillStyle = sleeve; rr(ctx, 150, -20, 420, 150, 30); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.fillRect(150, -20, 18, 150);
  // Handfläche
  ctx.fillStyle = C.skin;
  ctx.beginPath(); ctx.ellipse(95, 45, 82, 66, -0.1, 0, Math.PI * 2); ctx.fill();
  // eingeklappte Finger (unten)
  for (let i = 0; i < 3; i++) capsule(ctx, 60 + i * 6, 70 + i * 22, 22 + i * 10 + open * 20, 80 + i * 22, 30, C.skin);
  // Zeigefinger (hinter der Münze)
  capsule(ctx, 70, 34, 4 - open * 10, 22 + open * 30, 34, C.skin);
  ctx.restore();
  if (o.teil !== 'hinten') daumen(ctx, x, y, o);
}
function daumen(ctx, x, y, o = {}) {
  const s = o.scale || 1, ang = o.angle || 0, open = o.open || 0;
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
  capsule(ctx, 96, -2, 14 - open * 4, -22 - open * 50, 34, C.skinD);
  capsule(ctx, 96, -6, 16 - open * 4, -26 - open * 50, 30, C.skin);
  ctx.fillStyle = 'rgba(255,235,220,0.8)';
  ctx.beginPath(); ctx.ellipse(20 - open * 4, -24 - open * 50, 8, 6, -0.3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// ======================= PORTEMONNAIE =======================
function wallet(ctx, x, y, o = {}) {
  const w = o.w || 520, h = o.h || 300, sepia = o.sepia;
  const leather = sepia ? '#7A5A3A' : '#6B4A32', dark = sepia ? '#5C4128' : '#4C321F';
  ctx.save(); ctx.translate(x, y);
  shadow(ctx, 30, 14, 0.35);
  fillRR(ctx, -w / 2, -h / 2, w, h, 26, leather); noShadow(ctx);
  // Naht
  ctx.setLineDash([10, 8]); fillRR(ctx, -w / 2 + 14, -h / 2 + 14, w - 28, h - 28, 18, null, 'rgba(240,210,160,0.55)', 3); ctx.setLineDash([]);
  // Inhalt (Scheine) ragt oben heraus
  if (o.inhalt) o.inhalt(ctx, w, h);
  // Münzfach vorne
  fillRR(ctx, -w / 2 + 40, -h * 0.05, w * 0.52, h * 0.5, 20, dark);
  ctx.setLineDash([8, 7]); fillRR(ctx, -w / 2 + 50, -h * 0.05 + 10, w * 0.52 - 20, h * 0.5 - 20, 14, null, 'rgba(240,210,160,0.45)', 2.5); ctx.setLineDash([]);
  // Druckknopf
  circle(ctx, -w / 2 + 40 + w * 0.26, -h * 0.05 + 4, 11, '#C9B48A', '#8E7A55', 3);
  ctx.restore();
}

// ======================= GELDSCHEINE (vereinfacht, keine Abbilder) =======================
function note(ctx, x, y, typ, o = {}) {
  const w = o.w || 300, h = o.h || 150, rot = o.rot || 0;
  const T = {
    dm10: { c: '#7E6FA6', c2: '#B8AED6', wert: '10', name: 'DEUTSCHE MARK' },
    dm20: { c: '#4F7FA2', c2: '#A9C7DA', wert: '20', name: 'DEUTSCHE MARK' },
    f100: { c: '#B07A4A', c2: '#E4C49F', wert: '100', name: 'FRANCS' },
    f50: { c: '#5F8F86', c2: '#B5D4CC', wert: '50', name: 'FRANCS' },
    e5: { c: '#8A8F98', c2: '#D0D3D8', wert: '5', name: 'EURO' },
    e10: { c: '#C0504D', c2: '#EBB3AE', wert: '10', name: 'EURO' },
    e20: { c: '#4C78B8', c2: '#AFC6E6', wert: '20', name: 'EURO' },
    e50: { c: '#D9822B', c2: '#F2C99B', wert: '50', name: 'EURO' }
  }[typ];
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  if (o.alpha != null) ctx.globalAlpha *= o.alpha;
  shadow(ctx, 14, 6, 0.25);
  const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, T.c2); g.addColorStop(0.5, '#F3EEE4'); g.addColorStop(1, T.c2);
  fillRR(ctx, -w / 2, -h / 2, w, h, 8, g); noShadow(ctx);
  fillRR(ctx, -w / 2 + 8, -h / 2 + 8, w - 16, h - 16, 5, null, T.c, 3);
  circle(ctx, -w * 0.22, 0, h * 0.28, null, T.c, 3);
  txt(ctx, T.wert, w / 2 - 20, -h / 2 + h * 0.36, { size: h * 0.3, weight: 800, color: T.c, align: 'right' });
  txt(ctx, T.name, w / 2 - 20, h / 2 - 20, { size: h * 0.11, weight: 700, color: T.c, align: 'right', spacing: 1 });
  if (T.name === 'EURO') txt(ctx, '€', -w * 0.22, h * 0.1, { size: h * 0.32, weight: 800, color: T.c, align: 'center' });
  ctx.restore();
}

// einfache Münzen anderer Währungen
function smallCoin(ctx, x, y, r, s, col = '#C9CCD2', ink = '#6C727C') {
  shadow(ctx, 8, 3, 0.3); circle(ctx, x, y, r, col); noShadow(ctx);
  circle(ctx, x, y, r * 0.86, null, ink, 2);
  txt(ctx, s, x, y + r * 0.22, { size: r * 0.62, weight: 800, color: ink, align: 'center' });
}

// ======================= COCHEM =======================
function cochemBG(ctx, t, sepia = false) {
  const sky = ctx.createLinearGradient(0, 0, 0, 700);
  sky.addColorStop(0, '#DCE6EE'); sky.addColorStop(1, C.paper);
  bg(ctx, C.paper); ctx.fillStyle = sky; ctx.fillRect(0, 0, W, 760);
  // Sonne/Wolken dezent
  circle(ctx, 1560, 170, 70, 'rgba(255,214,140,0.55)');
  // ferne Hügel
  ctx.fillStyle = '#9DB0C8';
  ctx.beginPath(); ctx.moveTo(0, 560); ctx.bezierCurveTo(300, 470, 600, 520, 900, 480); ctx.bezierCurveTo(1200, 440, 1500, 520, 1920, 470); ctx.lineTo(1920, 760); ctx.lineTo(0, 760); ctx.fill();
  // Weinberg links
  ctx.fillStyle = '#5E7B5F';
  ctx.beginPath(); ctx.moveTo(0, 520); ctx.bezierCurveTo(250, 500, 450, 600, 760, 700); ctx.lineTo(0, 720); ctx.fill();
  ctx.save(); ctx.clip();
  ctx.strokeStyle = 'rgba(30,50,30,0.35)'; ctx.lineWidth = 4;
  for (let i = -10; i < 30; i++) { ctx.beginPath(); ctx.moveTo(i * 38, 480); ctx.lineTo(i * 38 + 220, 760); ctx.stroke(); }
  ctx.restore();
  // Burgberg rechts
  ctx.fillStyle = '#3C5A49';
  ctx.beginPath(); ctx.moveTo(980, 720); ctx.bezierCurveTo(1150, 560, 1260, 420, 1350, 400); ctx.bezierCurveTo(1440, 400, 1520, 470, 1640, 560); ctx.bezierCurveTo(1760, 640, 1840, 660, 1920, 670); ctx.lineTo(1920, 760); ctx.lineTo(980, 760); ctx.fill();
  reichsburg(ctx, 1352, 408, 1);
  // Häuserzeile am Ufer
  const hs = [[60, 90], [160, 70], [240, 100], [350, 80], [440, 95], [545, 75], [630, 105], [745, 85], [840, 95], [950, 80], [1040, 100], [1150, 85], [1245, 90], [1345, 75]];
  for (let i = 0; i < hs.length; i++) {
    const [hx, hw] = hs[i], hh = 90 + (i * 37 % 40), base = 772;
    ctx.fillStyle = i % 3 === 0 ? '#EFE6D4' : i % 3 === 1 ? '#E4D6BC' : '#F3EBDC';
    ctx.fillRect(hx, base - hh, hw, hh);
    ctx.fillStyle = C.ink3; ctx.beginPath(); ctx.moveTo(hx - 6, base - hh); ctx.lineTo(hx + hw / 2, base - hh - hw * 0.75); ctx.lineTo(hx + hw + 6, base - hh); ctx.fill();
    ctx.strokeStyle = 'rgba(90,60,40,0.55)'; ctx.lineWidth = 3; // Fachwerk
    ctx.strokeRect(hx + 4, base - hh + 4, hw - 8, hh - 8);
    ctx.beginPath(); ctx.moveTo(hx + 4, base - hh / 2); ctx.lineTo(hx + hw - 4, base - hh / 2); ctx.stroke();
    ctx.fillStyle = C.ink3;
    for (let k = 0; k < Math.floor(hw / 30); k++) ctx.fillRect(hx + 10 + k * 28, base - hh + 18, 14, 18);
  }
  // Mosel
  const rv = ctx.createLinearGradient(0, 772, 0, 1080); rv.addColorStop(0, '#5E8DBE'); rv.addColorStop(1, '#2F5E93');
  ctx.fillStyle = rv; ctx.fillRect(0, 772, W, 308);
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let i = 0; i < 14; i++) {
    const yy = 810 + (i % 5) * 52, xx = ((i * 233 + t * 30) % 2100) - 100;
    ctx.beginPath(); ctx.moveTo(xx, yy); ctx.quadraticCurveTo(xx + 30, yy - 8, xx + 60, yy); ctx.quadraticCurveTo(xx + 90, yy + 8, xx + 120, yy); ctx.stroke();
  }
}

// Reichsburg Cochem, Silhouette: großer Bergfried mit spitzem Helm, Ecktürmchen
function reichsburg(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = C.ink;
  ctx.fillRect(-120, -40, 240, 50);            // Unterbau
  ctx.fillRect(-100, -95, 120, 60);            // Palas
  ctx.beginPath(); ctx.moveTo(-108, -95); ctx.lineTo(-40, -140); ctx.lineTo(28, -95); ctx.fill();
  ctx.fillRect(-20, -175, 62, 140);            // Bergfried
  ctx.beginPath(); ctx.moveTo(-26, -175); ctx.lineTo(11, -250); ctx.lineTo(48, -175); ctx.fill();
  for (const [tx, ty, tw] of [[-26, -175, 12], [36, -175, 12], [-106, -95, 14], [60, -60, 26], [96, -60, 22]]) {
    ctx.fillRect(tx, ty - 20, tw, 26);
    ctx.beginPath(); ctx.moveTo(tx - 3, ty - 20); ctx.lineTo(tx + tw / 2, ty - 20 - tw * 2.2); ctx.lineTo(tx + tw + 3, ty - 20); ctx.fill();
  }
  ctx.fillRect(50, -60, 70, 40);
  ctx.fillStyle = C.paper2;
  for (const [wx, wy] of [[-80, -70], [-55, -70], [-30, -70], [0, -140], [20, -140], [0, -105], [70, -40], [95, -40]]) ctx.fillRect(wx, wy, 8, 14);
  ctx.restore();
}

// ======================= PARIS: BÄCKEREI =======================
function boulangerieFront(ctx, t) {
  bg(ctx, '#E9E2D4');
  // Haus
  ctx.fillStyle = '#E4D8C2'; ctx.fillRect(160, 0, 1600, 1080);
  ctx.strokeStyle = 'rgba(120,100,70,0.25)'; ctx.lineWidth = 3;
  for (let yy = 40; yy < 300; yy += 46) { ctx.beginPath(); ctx.moveTo(160, yy); ctx.lineTo(1760, yy); ctx.stroke(); }
  // Fenster obere Etage mit Gitter
  for (let i = 0; i < 4; i++) {
    if (i === 3) continue;
    fillRR(ctx, 300 + i * 360, 40, 180, 220, 6, '#9FB3C8', '#6E5F48', 6);
    ctx.strokeStyle = C.ink; ctx.lineWidth = 4;
    for (let k = 0; k < 7; k++) { ctx.beginPath(); ctx.moveTo(290 + i * 360 + k * 33, 210); ctx.lineTo(290 + i * 360 + k * 33, 268); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(285 + i * 360, 212); ctx.lineTo(495 + i * 360, 212); ctx.stroke();
  }
  // Ladenfront
  ctx.fillStyle = '#1F3A5A'; ctx.fillRect(220, 320, 1480, 760);
  // Schild
  ctx.fillStyle = '#152B45'; ctx.fillRect(250, 340, 1420, 150);
  ctx.strokeStyle = C.brass; ctx.lineWidth = 4; ctx.strokeRect(266, 356, 1388, 118);
  txt(ctx, 'BOULANGERIE', 960, 448, { size: 96, weight: 600, font: 'serif', color: C.brassL, align: 'center', spacing: 14 });
  // Markise
  for (let i = 0; i < 14; i++) {
    ctx.fillStyle = i % 2 ? C.paper : '#C8553D';
    ctx.beginPath(); ctx.moveTo(250 + i * 101.4, 500); ctx.lineTo(250 + (i + 1) * 101.4, 500); ctx.lineTo(240 + (i + 1) * 103, 590); ctx.lineTo(240 + i * 103, 590); ctx.fill();
  }
  for (let i = 0; i < 28; i++) { ctx.fillStyle = i % 4 < 2 ? C.paper : '#C8553D'; ctx.beginPath(); ctx.arc(266 + i * 51.4, 590, 25, 0, Math.PI); ctx.fill(); }
  // Schaufenster
  fillRR(ctx, 290, 640, 820, 380, 6, '#F1E3C4', C.brass, 6);
  for (let i = 0; i < 6; i++) baguette(ctx, 360 + i * 120, 820, 0.95, -1.15);
  for (let i = 0; i < 5; i++) croissant(ctx, 400 + i * 150, 960, 1);
  txt(ctx, 'Pain · Viennoiserie', 700, 700, { size: 40, font: 'serif', italic: true, weight: 400, color: '#6E5232', align: 'center' });
  // Tür
  fillRR(ctx, 1200, 640, 380, 440, 6, '#25496E', C.brass, 6);
  fillRR(ctx, 1240, 680, 300, 250, 4, 'rgba(240,225,190,0.7)');
  circle(ctx, 1540, 900, 10, C.brass);
  // Straßenschild
  fillRR(ctx, 1590, 90, 150, 150, 8, '#24508F', '#2E7D4F', 8);
  txt(ctx, 'RUE', 1665, 140, { size: 22, weight: 700, color: '#fff', align: 'center' });
  txt(ctx, 'DES', 1665, 175, { size: 22, weight: 700, color: '#fff', align: 'center' });
  txt(ctx, 'ÉCOLES', 1665, 210, { size: 22, weight: 700, color: '#fff', align: 'center' });
  // Gehweg
  ctx.fillStyle = '#B8AE9C'; ctx.fillRect(0, 1040, W, 40);
}

function baguette(ctx, x, y, s, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  shadow(ctx, 6, 3, 0.25);
  const g = ctx.createLinearGradient(0, -20, 0, 20); g.addColorStop(0, '#E9B46B'); g.addColorStop(1, '#B9773A');
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, 140, 22, 0, 0, Math.PI * 2); ctx.fill(); noShadow(ctx);
  ctx.strokeStyle = 'rgba(255,230,180,0.8)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * 48 - 18, 6); ctx.lineTo(i * 48 + 18, -8); ctx.stroke(); }
  ctx.restore();
}
function croissant(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  shadow(ctx, 6, 3, 0.25);
  ctx.fillStyle = '#D9944A';
  ctx.beginPath(); ctx.moveTo(-60, 10); ctx.quadraticCurveTo(-40, -40, 0, -40); ctx.quadraticCurveTo(40, -40, 60, 10); ctx.quadraticCurveTo(30, -5, 0, -2); ctx.quadraticCurveTo(-30, -5, -60, 10); ctx.fill(); noShadow(ctx);
  ctx.strokeStyle = 'rgba(120,60,20,0.5)'; ctx.lineWidth = 3;
  for (const xx of [-25, 0, 25]) { ctx.beginPath(); ctx.moveTo(xx, -38); ctx.quadraticCurveTo(xx * 1.2, -20, xx * 1.1, -3); ctx.stroke(); }
  ctx.restore();
}

// Innenansicht an der Theke (Einstieg + Schluss)
const THEKE_Y = 760;
function boulangerieTheke(ctx, t) {
  // Wand mit Fliesen
  bg(ctx, '#EFE6D2');
  ctx.strokeStyle = 'rgba(150,130,100,0.25)'; ctx.lineWidth = 2;
  for (let x = 0; x < W; x += 80) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 520); ctx.stroke(); }
  for (let y = 0; y < 520; y += 80) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  // Regal mit Baguettes
  ctx.fillStyle = '#7A5534'; ctx.fillRect(120, 300, 1680, 26); ctx.fillRect(120, 500, 1680, 26);
  for (let i = 0; i < 11; i++) baguette(ctx, 230 + i * 150, 230, 0.75, -1.3);
  for (let i = 0; i < 9; i++) croissant(ctx, 260 + i * 180, 470, 0.9);
  // Kreidetafel
  fillRR(ctx, 1250, 40, 340, 220, 10, '#2C3A33', '#7A5534', 10);
  txt(ctx, 'Boulangerie', 1420, 110, { size: 40, font: 'serif', italic: true, weight: 400, color: '#EDE6D6', align: 'center' });
  txt(ctx, 'Paris', 1420, 170, { size: 46, font: 'serif', weight: 600, color: C.brassL, align: 'center' });
  // Thekenrückwand + Platte
  ctx.fillStyle = '#E3D7C0'; ctx.fillRect(0, 560, W, 200);
  // Glasvitrine
  fillRR(ctx, 80, 560, 760, 200, 10, 'rgba(210,230,240,0.55)', '#9AA9B5', 4);
  for (let i = 0; i < 4; i++) croissant(ctx, 190 + i * 180, 700, 1.1);
  // Theke (Platte)
  const g = ctx.createLinearGradient(0, THEKE_Y, 0, 1080); g.addColorStop(0, '#D9CDB5'); g.addColorStop(0.05, '#C7B89B'); g.addColorStop(1, '#8F7B5E');
  ctx.fillStyle = g; ctx.fillRect(0, THEKE_Y, W, 1080 - THEKE_Y);
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(0, THEKE_Y, W, 6);
  // Kasse rechts hinten
  ctx.fillStyle = C.ink3; rr(ctx, 1520, 600, 300, 170, 14); ctx.fill();
  fillRR(ctx, 1560, 560, 220, 60, 8, '#203050');
  txt(ctx, '2,00 €', 1670, 602, { size: 36, font: 'mono', weight: 400, color: '#9FE3A8', align: 'center' });
  // Wechselgeldschale
  ctx.save(); ctx.translate(900, 884); ctx.scale(1, 0.32);
  circle(ctx, 0, 0, 170, '#7D6A52'); circle(ctx, 0, -10, 152, '#A89276'); ctx.restore();
}

// ======================= KARTEN =======================
function routeMap(ctx, x, y, s, o = {}) {
  const K = KARTEN.route, sep = o.sepia;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.rect(0, 0, K.w, K.h); ctx.clip();
  ctx.fillStyle = sep ? '#CFE0E4' : C.ink2; ctx.fillRect(0, 0, K.w, K.h);   // Meer
  ctx.fillStyle = sep ? '#F3E7CB' : C.ink3; ctx.fill(P(K.land));
  for (const l of K.laender) {
    const hi = o.hi && o.hi.includes(l.id);
    ctx.fillStyle = sep ? (l.id === '250' ? '#F0DDB8' : l.id === '276' ? '#EDE2C6' : '#F3E7CB') : (hi ? C.ink4 : C.ink3);
    ctx.fill(P(l.d));
  }
  ctx.strokeStyle = sep ? 'rgba(120,70,60,0.7)' : 'rgba(245,239,226,0.55)'; ctx.lineWidth = (sep ? 2.2 : 1.8) / 1;
  if (sep) ctx.setLineDash([8, 5]);
  for (const l of K.laender) ctx.stroke(P(l.d));
  ctx.setLineDash([]);
  const lab = sep ? { color: 'rgba(78,59,40,0.75)', font: 'serif', weight: 600, spacing: 8 } : { color: 'rgba(245,239,226,0.6)', weight: 700, spacing: 6 };
  if (!o.ohneFrLabel) txt(ctx, sep ? 'FRANKREICH' : 'Frankreich', K.labelpos.Frankreich[0], K.labelpos.Frankreich[1], { size: 44, align: 'center', ...lab });
  txt(ctx, sep ? 'DEUTSCHLAND' : 'Deutschland', K.labelpos.Deutschland[0], K.labelpos.Deutschland[1], { size: 44, align: 'center', ...lab });
  if (o.klein) {
    txt(ctx, sep ? 'BELGIEN' : 'Belgien', K.labelpos.Belgien[0], K.labelpos.Belgien[1], { size: 26, align: 'center', ...lab });
  }
  const [cx, cy] = K.orte.Cochem, [px, py] = K.orte.Paris;
  const p = o.route == null ? 1 : o.route;
  if (p > 0) {
    ctx.save(); ctx.strokeStyle = C.accent; ctx.lineWidth = sep ? 9 : 7; ctx.lineCap = 'round';
    if (!sep) ctx.setLineDash([2, 18]);
    const mx = (cx + px) / 2, my = (cy + py) / 2 - 90;
    ctx.beginPath(); ctx.moveTo(cx, cy);
    const N = 40;
    for (let i = 1; i <= Math.round(N * p); i++) { const q = i / N; ctx.lineTo((1 - q) * (1 - q) * cx + 2 * (1 - q) * q * mx + q * q * px, (1 - q) * (1 - q) * cy + 2 * (1 - q) * q * my + q * q * py); }
    ctx.stroke(); ctx.restore();
    if (o.zug != null) {
      const q = o.zug, zx = (1 - q) * (1 - q) * cx + 2 * (1 - q) * q * mx + q * q * px, zy = (1 - q) * (1 - q) * cy + 2 * (1 - q) * q * my + q * q * py;
      circle(ctx, zx, zy, 22, C.accent); circle(ctx, zx, zy, 10, C.paper);
    }
  }
  const dot = sep ? C.s_ink : C.paper;
  circle(ctx, cx, cy, 13, dot); circle(ctx, px, py, 13, dot);
  const lo = sep ? { color: C.s_ink, font: 'serif', weight: 600 } : { color: C.paper, weight: 700 };
  txt(ctx, 'Cochem', cx + 24, cy - 14, { size: 46, ...lo });
  if (o.mosel) txt(ctx, '(Mosel, Rheinland-Pfalz)', cx + 24, cy + 30, { size: 26, ...lo, weight: 500, alpha: 0.8 });
  txt(ctx, 'Paris', px - 24, py + 50, { size: 46, align: 'right', ...lo });
  ctx.restore();
}

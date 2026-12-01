// Die Szenen des Films. Jede Szene bekommt die absolute Zeit t.
// Zeitangaben innerhalb eines Beats:
//   bt(t, block, cue)          Sekunden seit Beat-Beginn (für reine Bewegungen)
//   bf(block, cue, anteil)     absoluter Zeitpunkt bei einem Anteil des Beats –
//                              damit erscheinen Zahlen ungefähr dann, wenn sie gesagt werden,
//                              auch wenn die echte Aufnahme schneller oder langsamer ist.

const bf = (blk, cue, f) => { const b = beat(blk, cue); return b.start + b.dauer * f; };
const showAt = (t, at, d = 0.5) => ein(t, at, d);
const SZENEN = {};

// --------- Bäckerei: gemeinsame Einstellung für Einstieg und Schluss ---------
const MUENZE_HALT = [1000, 560];   // dort friert das Bild ein
const MUENZE_ZIEL = [900, 872];    // Wechselgeldschale auf der Theke
const MR = 92;                     // Münzradius in der Bäckerei
const HAND_W = 0.5;                // Arm kommt schräg von rechts unten
// Hand hält die Münze am rechten Rand (Daumen/Zeigefinger)
// Zeichnet Hand (hinten), dann die Münze, dann den Daumen davor
function handMitMuenze(ctx, cx, cy, r, o = {}) {
  const a = o.angle == null ? HAND_W : o.angle, k = r * 0.9;
  const hx = (o.hx == null ? cx : o.hx) + Math.cos(a) * k, hy = (o.hy == null ? cy : o.hy) + Math.sin(a) * k;
  const ho = { scale: o.scale || 1.35, angle: a, open: o.open || 0, teil: 'hinten' };
  hand(ctx, hx, hy, ho);
  if (o.muenze) o.muenze();
  daumen(ctx, hx, hy, ho);
}
function baeckereiShot(ctx, t, o) {
  boulangerieTheke(ctx, t);
  // Hand + Münze
  const [mx, my] = o.muenze;
  handMitMuenze(ctx, mx, my, MR, { open: o.open || 0, muenze: () => coin(ctx, mx, my, MR, { side: 'eu', flip: 0.06, shine: 0.3, glint: o.glint || 0 }) });
}
function freezeOverlay(ctx, a) {
  if (a <= 0) return;
  tintAll(ctx, '#8C8C8C', 0.55 * a, 'saturation');
  ctx.save(); ctx.globalAlpha = a;
  ctx.fillStyle = 'rgba(12,21,48,0.18)'; ctx.fillRect(0, 0, W, H);
  // Pause-Zeichen
  fillRR(ctx, 1720, 60, 120, 120, 22, 'rgba(12,21,48,0.75)');
  ctx.fillStyle = C.paper; ctx.fillRect(1752, 88, 18, 64); ctx.fillRect(1790, 88, 18, 64);
  ctx.restore();
}

// ============================ EINSTIEG ============================
SZENEN.intro = function (ctx, t) {
  if (t < 4.9) {
    cochemBG(ctx, t);
    // Portemonnaie + Hand legt die Münze ins Münzfach
    const wx = 660, wy = 905;
    wallet(ctx, wx, wy, { inhalt: (c) => { note(c, 40, -150, 'e20', { w: 300, h: 150, rot: -0.06 }); note(c, 80, -140, 'e10', { w: 290, h: 145, rot: 0.05 }); } });
    const p1 = eio(prog(t, 0.5, 2.3)), p2 = eio(prog(t, 2.3, 2.9)), p3 = eio(prog(t, 3.1, 4.2));
    const mx = lerp(1550, 600, p1), my = lerp(420, 770, p1) + p2 * 80;
    const visible = t < 3.0;
    const zeichneM = () => { if (visible) coin(ctx, mx, my, 80, { side: 'eu', flip: 0.06, glint: t }); };
    if (p3 <= 0) handMitMuenze(ctx, mx, my, 80, { open: p2 * 0.8, scale: 1.25, muenze: zeichneM });
    // Vorderseite des Münzfachs über die Münze legen
    ctx.save(); ctx.translate(wx, wy);
    fillRR(ctx, -260 + 40, -15, 520 * 0.52, 150, 20, '#4C321F');
    ctx.setLineDash([8, 7]); fillRR(ctx, -260 + 50, -5, 520 * 0.52 - 20, 130, 14, null, 'rgba(240,210,160,0.45)', 2.5); ctx.setLineDash([]);
    ctx.restore();
    if (p3 > 0) handMitMuenze(ctx, mx, my, 80, { hx: lerp(mx, 1900, p3), hy: lerp(my, 1150, p3), open: 0.8, scale: 1.25 });
    // Ort + Titel
    label(ctx, 'Cochem', 110, 110, { size: 52, alpha: ein(t, 0.4, 0.6), bg: C.ink, color: C.paper });
    const ta = ein(t, 1.0, 0.7) * (1 - ein(t, 3.9, 0.5));
    ctx.save(); ctx.globalAlpha = ta;
    fillRR(ctx, 1080, 860, 760, 150, 18, 'rgba(12,21,48,0.85)');
    txt(ctx, SKRIPT.titel, 1120, 932, { size: 56, weight: 800, color: C.paper });
    txt(ctx, 'Der Euro – von der D-Mark bis zur Klassenfahrt', 1120, 982, { size: 28, weight: 500, color: C.brassL });
    ctx.restore();
    if (t < 0.6) { ctx.fillStyle = C.ink2; ctx.globalAlpha = 1 - t / 0.6; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
    if (t > 4.4) { ctx.globalAlpha = 1; }
  }
  if (t >= 4.4 && t < 6.9) {
    // Klassenfahrt: Route auf der Karte (heute)
    const a = t < 4.9 ? eio(prog(t, 4.4, 4.9)) : 1;
    ctx.save(); ctx.globalAlpha = a;
    bg(ctx, C.ink2);
    const s = 1.12;
    routeMap(ctx, (W - KARTEN.route.w * s) / 2, (H - KARTEN.route.h * s) / 2 + 20, s, { route: eio(prog(t, 4.7, 6.2)), zug: eio(prog(t, 4.7, 6.2)) });
    label(ctx, 'Klassenfahrt', 110, 110, { size: 52, bg: C.paper, color: C.ink });
    ctx.restore();
  }
  if (t >= 6.5 && t < 8.3) {
    const a = eio(prog(t, 6.5, 6.9));
    ctx.save(); ctx.globalAlpha = a;
    const z = 1 + 0.05 * prog(t, 6.5, 8.3);
    ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
    boulangerieFront(ctx, t);
    ctx.restore();
    ctx.save(); ctx.globalAlpha = a; label(ctx, 'Paris', 110, 110, { size: 52, bg: C.ink, color: C.paper }); ctx.restore();
  }
  if (t >= 8.0) {
    const a = eio(prog(t, 8.0, 8.4));
    ctx.save(); ctx.globalAlpha = a;
    const p = eio(prog(t, 8.1, 9.6));
    const mx = lerp(1700, MUENZE_HALT[0], p), my = lerp(900, MUENZE_HALT[1], p);
    baeckereiShot(ctx, t, { muenze: [mx, my], glint: t });
    label(ctx, 'Paris', 110, 110, { size: 52, bg: C.ink, color: C.paper });
    freezeOverlay(ctx, ein(t, 9.75, 0.35));
    ctx.restore();
  }
};

// ============================ PERSON 1 ============================
function ringE(ctx, x, y, r, sy, p, col = C.accent, lw = 7) {
  if (p <= 0) return;
  ctx.save();
  ctx.save(); ctx.translate(x, y); ctx.scale(1, sy);
  ctx.beginPath(); ctx.arc(0, 0, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * p); ctx.restore();
  ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.stroke();
  ctx.restore();
}
function ring(ctx, x, y, r, p, col = C.accent, lw = 8) {
  if (p <= 0) return;
  ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * p); ctx.stroke(); ctx.restore();
}

function sepiaTisch(ctx) {
  bg(ctx, '#C9A77C');
  ctx.strokeStyle = 'rgba(110,70,35,0.25)'; ctx.lineWidth = 3;
  for (let y = 30; y < H; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.bezierCurveTo(500, y + 12, 1300, y - 10, W, y + 6); ctx.stroke(); }
}
function jahrStempel(ctx, jahr, a = 1, x = 1700, y = 150) {
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(-0.08);
  fillRR(ctx, -170, -78, 340, 156, 14, 'rgba(246,236,212,0.92)', C.accentD, 7);
  txt(ctx, jahr, 0, 40, { size: 118, weight: 800, color: C.accentD, align: 'center' });
  ctx.restore();
}

SZENEN.p1 = function (ctx, t) {
  const B = 'p1';
  const tFrage = beat(B, 'frage').start, t98 = beat(B, 'jahr1998').start;
  if (t < t98 + 1.3) {
    // Standbild in der Bäckerei
    baeckereiShot(ctx, t, { muenze: MUENZE_HALT, glint: 0.4 });
    freezeOverlay(ctx, 1);
    const [cx, cy] = MUENZE_HALT;
    ring(ctx, cx, cy, MR + 26, eio(prog(t, tFrage + 0.3, tFrage + 1.1)));
    label(ctx, 'Cochem ✓', cx - 380, cy - 190, { size: 46, alpha: showAt(t, bf(B, 'frage', 0.22)), bg: C.paper, color: C.ink });
    label(ctx, 'Paris ✓', cx + 140, cy - 190, { size: 46, alpha: showAt(t, bf(B, 'frage', 0.42)), bg: C.paper, color: C.ink });
    label(ctx, 'Und 1998?', cx - 380, cy + 210, { size: 56, alpha: showAt(t, bf(B, 'frage', 0.72)), bg: C.accent, color: '#fff' });
    kapitel(ctx, t, B, 1, 'Eine Klassenfahrt vor dem Euro', false);
  }
  if (t >= t98 && t < t98 + 1.6) {
    // Rückspulen: Jahreszahl läuft von 2026 auf 1998
    const p = prog(t, t98, t98 + 1.2);
    ctx.save(); ctx.globalAlpha = eio(prog(t, t98, t98 + 0.25)) * (1 - eio(prog(t, t98 + 1.25, t98 + 1.6)));
    ctx.fillStyle = 'rgba(12,21,48,0.88)'; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 12; i++) { const yy = ((i * 97 + t * 2400) % H); ctx.fillStyle = 'rgba(245,239,226,0.08)'; ctx.fillRect(0, yy, W, 6 + (i % 3) * 4); }
    const jahr = Math.round(lerp(2026, 1998, eio(p)));
    txt(ctx, String(jahr), W / 2, H / 2 + 80, { size: 260, weight: 800, color: jahr === 1998 ? C.accent : C.paper, align: 'center' });
    txt(ctx, '◀◀', W / 2, H / 2 - 160, { size: 70, weight: 800, color: C.paper, align: 'center', alpha: 0.7 });
    ctx.restore();
  }
  const tW = beat(B, 'wechsel').start, tP = beat(B, 'preis').start, tF = beat(B, 'frage2').start;
  if (t >= t98 + 1.3 && t < tW + 0.7) {
    // 1998: Reiseplanung am Tisch
    ctx.save();
    sepiaTisch(ctx);
    const u = eo(prog(t, t98 + 1.3, t98 + 2.5));
    const s = 0.78, mw = KARTEN.route.w * s, mh = KARTEN.route.h * s, mx = 110, my = 150;
    // Papierkarte faltet sich auf (drei Felder)
    ctx.save();
    shadow(ctx, 30, 12, 0.35);
    ctx.fillStyle = C.s_paper; ctx.fillRect(mx, my, mw * lerp(0.34, 1, u), mh); noShadow(ctx);
    ctx.beginPath(); ctx.rect(mx, my, mw * lerp(0.34, 1, u), mh); ctx.clip();
    routeMap(ctx, mx, my, s, { sepia: true, route: eio(prog(t, t98 + 2.3, t98 + 3.6)), klein: true, mosel: true, ohneFrLabel: true });
    ctx.fillStyle = 'rgba(80,50,20,0.10)'; ctx.fillRect(mx + mw / 3, my, 4, mh); ctx.fillRect(mx + 2 * mw / 3, my, 4, mh); ctx.fillRect(mx, my + mh / 2, mw, 3);
    ctx.restore();
    txt(ctx, 'Straßenkarte', mx + 20, my - 18, { size: 30, font: 'serif', italic: true, weight: 400, color: C.s_ink, alpha: u });
    // Reiseplan auf Papier
    const pa = ein(t, t98 + 2.0, 0.6);
    ctx.save(); ctx.globalAlpha = pa; ctx.translate(1470, 500 + (1 - pa) * 40); ctx.rotate(0.04);
    shadow(ctx, 24, 10, 0.3); ctx.fillStyle = '#FBF5E6'; ctx.fillRect(-250, -230, 500, 450); noShadow(ctx);
    txt(ctx, 'KLASSENFAHRT PARIS', 0, -170, { size: 30, font: 'mono', weight: 400, color: C.s_ink, align: 'center' });
    txt(ctx, 'Reiseplan  ·  1998', 0, -128, { size: 26, font: 'mono', weight: 400, color: C.s_ink2, align: 'center' });
    ctx.fillStyle = 'rgba(78,59,40,0.5)'; ctx.fillRect(-210, -105, 420, 2);
    const zeilen = ['Mo  Abfahrt Cochem', '    Zug über Koblenz', 'Di  Louvre, Seine', 'Mi  Montmartre'];
    zeilen.forEach((z, i) => txt(ctx, z, -210, -50 + i * 46, { size: 26, font: 'mono', weight: 400, color: C.s_ink }));
    txt(ctx, 'Geld: Franc besorgen!', -210, 170, { size: 34, font: 'serif', italic: true, weight: 600, color: C.accentD, alpha: ein(t, bf(B, 'jahr1998', 0.75), 0.5) });
    ctx.restore();
    // Portemonnaie mit D-Mark
    const wa = ein(t, bf(B, 'jahr1998', 0.12), 0.6);
    ctx.save(); ctx.globalAlpha = wa;
    wallet(ctx, 1480, 920 + (1 - wa) * 60, { w: 420, h: 230, sepia: true, inhalt: (c) => { note(c, 20, -120, 'dm10', { w: 270, h: 135, rot: -0.05 }); note(c, 60, -112, 'dm20', { w: 260, h: 130, rot: 0.06 }); } });
    smallCoin(ctx, 1750, 1000, 34, '1 DM'); smallCoin(ctx, 1810, 950, 30, '2 DM');
    ctx.restore();
    label(ctx, 'D-Mark', 1140, 960, { size: 48, alpha: showAt(t, bf(B, 'jahr1998', 0.25)), bg: C.s_ink, color: C.s_paper });
    const [px, py] = KARTEN.route.orte.Paris;
    label(ctx, 'Frankreich: Franc', mx + px * s + 60, my + py * s + 120, { size: 44, alpha: showAt(t, bf(B, 'jahr1998', 0.6)), bg: C.accent, color: '#fff' });
    jahrStempel(ctx, '1998', ein(t, t98 + 1.3, 0.4), 1720, 135);
    grain(ctx, 0.07); vignette(ctx, 0.35);
    ctx.restore();
  }
  if (t >= tW && t < tP + 0.7) {
    // Wechselstube
    const a = eio(prog(t, tW, tW + 0.6));
    ctx.save(); ctx.globalAlpha = a;
    bg(ctx, C.s_bg);
    ctx.fillStyle = '#6A4E33'; ctx.fillRect(360, 120, 1200, 150);
    txt(ctx, 'WECHSELSTUBE', 960, 205, { size: 74, font: 'serif', weight: 600, color: C.s_paper, align: 'center', spacing: 10 });
    txt(ctx, 'BUREAU DE CHANGE', 960, 252, { size: 30, font: 'serif', weight: 400, color: '#E8D3A8', align: 'center', spacing: 8 });
    fillRR(ctx, 420, 300, 1080, 470, 10, 'rgba(200,220,215,0.55)', '#6A4E33', 10);
    ctx.fillStyle = '#7B5B3C'; ctx.fillRect(300, 770, 1320, 60);
    ctx.fillStyle = '#5C4128'; ctx.fillRect(300, 830, 1320, 250);
    person(ctx, 700, 760, 1.0, 'rgba(78,59,40,0.45)');
    // Durchreiche
    fillRR(ctx, 760, 742, 400, 40, 8, '#3E2C1B');
    // Kurstafel (ohne Zahlen)
    fillRR(ctx, 1220, 340, 240, 260, 8, '#2E2A22');
    ['DEM', 'FRF', 'ITL', 'ESP', 'NLG'].forEach((c, i) => { txt(ctx, c, 1250, 390 + i * 46, { size: 28, font: 'mono', weight: 400, color: '#E8C36A' }); ctx.fillStyle = 'rgba(232,195,106,0.4)'; ctx.fillRect(1340, 380 + i * 46, 90, 6); });
    // D-Mark wandert hinein, Franc kommt heraus
    const pin = eio(prog(t, tW + 0.8, tW + 2.0)), pout = eo(prog(t, tW + 2.2, tW + 3.3));
    if (pin < 1) note(ctx, lerp(460, 960, pin), lerp(900, 760, pin), 'dm20', { w: 300, h: 150, rot: lerp(-0.1, 0, pin), alpha: 1 - prog(pin, 0.85, 1) });
    if (pout > 0) { note(ctx, lerp(960, 1400, pout), lerp(760, 880, pout), 'f100', { w: 300, h: 150, rot: lerp(0, 0.08, pout) }); note(ctx, lerp(960, 1360, pout), lerp(760, 910, pout), 'f50', { w: 290, h: 145, rot: lerp(0, -0.06, pout) }); }
    label(ctx, 'D-Mark', 420, 1025, { size: 48, align: 'center', alpha: ein(t, tW + 0.6), bg: C.s_ink, color: C.s_paper });
    arrow(ctx, 640, 1025, 1170, 1025, C.accentD, 8, 26, eio(prog(t, tW + 1.4, tW + 2.6)));
    label(ctx, 'Franc', 1380, 1025, { size: 48, align: 'center', alpha: ein(t, tW + 2.6), bg: C.accent, color: '#fff' });
    jahrStempel(ctx, '1998', 1, 1720, 140);
    grain(ctx, 0.07); vignette(ctx, 0.35);
    ctx.restore();
  }
  if (t >= tP && t < tF + 0.7) {
    // Schaufenster in Paris
    const a = eio(prog(t, tP, tP + 0.6));
    ctx.save(); ctx.globalAlpha = a;
    bg(ctx, '#BFA57E');
    ctx.fillStyle = '#5B4330'; ctx.fillRect(140, 90, 1080, 900);
    fillRR(ctx, 180, 130, 1000, 820, 6, '#EADDBF');
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.beginPath(); ctx.moveTo(180, 130); ctx.lineTo(560, 130); ctx.lineTo(300, 950); ctx.lineTo(180, 950); ctx.fill();
    txt(ctx, 'SOUVENIRS', 680, 210, { size: 54, font: 'serif', weight: 600, color: C.s_ink, align: 'center', spacing: 10 });
    // Schneekugel
    ctx.fillStyle = '#6A4E33'; rr(ctx, 520, 760, 320, 90, 16); ctx.fill();
    const g = ctx.createRadialGradient(640, 520, 30, 680, 590, 220); g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(1, 'rgba(190,215,225,0.85)');
    circle(ctx, 680, 590, 200, g); circle(ctx, 680, 590, 200, null, 'rgba(90,70,50,0.5)', 4);
    ctx.fillStyle = C.s_ink; ctx.beginPath(); ctx.moveTo(680, 440); ctx.lineTo(735, 740); ctx.lineTo(700, 740); ctx.lineTo(680, 640); ctx.lineTo(660, 740); ctx.lineTo(625, 740); ctx.closePath(); ctx.fill();
    ctx.fillRect(640, 600, 80, 10); ctx.fillRect(655, 530, 50, 8);
    for (let i = 0; i < 18; i++) circle(ctx, 560 + (i * 73) % 240, 450 + (i * 131) % 280, 5, 'rgba(255,255,255,0.9)');
    // Preisschild 20 F
    const pa = ein(t, bf(B, 'preis', 0.16), 0.5, eback);
    ctx.save(); ctx.translate(1010, 820); ctx.rotate(-0.08); ctx.scale(pa, pa);
    ctx.strokeStyle = C.s_ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-120, -60); ctx.lineTo(-160, -140); ctx.stroke();
    fillRR(ctx, -130, -70, 260, 140, 12, '#FFF8E8', C.accentD, 6);
    txt(ctx, '20 F', 0, 30, { size: 92, weight: 800, color: C.accentD, align: 'center' });
    ctx.restore();
    // Gedanken rechts
    const ka = showAt(t, bf(B, 'preis', 0.33));
    ctx.save(); ctx.globalAlpha *= ka;
    fillRR(ctx, 1300, 230, 520, 220, 110, C.s_paper, C.s_ink, 5);
    circle(ctx, 1330, 500, 26, C.s_paper, C.s_ink, 5); circle(ctx, 1290, 560, 16, C.s_paper, C.s_ink, 5);
    txt(ctx, 'Ist das teuer?', 1560, 362, { size: 58, weight: 700, color: C.s_ink, align: 'center' });
    ctx.restore();
    const ra = showAt(t, bf(B, 'preis', 0.72));
    ctx.save(); ctx.globalAlpha *= ra;
    fillRR(ctx, 1290, 610, 540, 250, 20, '#FFF8E8', C.accentD, 6);
    txt(ctx, '20 F ≈ 6 DM', 1560, 740, { size: 80, weight: 800, color: C.accentD, align: 'center' });
    txt(ctx, 'Kurs 1998: 1 DM ≈ 3,35 F', 1560, 815, { size: 34, weight: 600, color: C.s_ink, align: 'center' });
    ctx.restore();
    label(ctx, 'Beispiel', 1560, 920, { size: 30, align: 'center', alpha: ra * 0.9, bg: C.s_ink2, color: C.s_paper });
    jahrStempel(ctx, '1998', 1, 1720, 120);
    grain(ctx, 0.07); vignette(ctx, 0.35);
    ctx.restore();
  }
  if (t >= tF) {
    // Viele Währungen – heute eine
    const a = eio(prog(t, tF, tF + 0.7));
    ctx.save(); ctx.globalAlpha = a;
    bg(ctx, C.ink);
    const ca = showAt(t, tF + 0.4, 0.6);
    coin(ctx, W / 2, H / 2, 150 * (0.7 + 0.3 * ca), { side: 'eu', alpha: ca, glint: t * 0.5 });
    label(ctx, 'heute: Euro', W / 2, H / 2 + 230, { size: 46, align: 'center', alpha: ca * (1 - showAt(t, bf(B, 'frage2', 0.5))), bg: C.paper, color: C.ink });
    const namen = ['D-Mark', 'Französischer Franc', 'Lira', 'Peseta', 'Gulden', 'Schilling', 'Escudo', 'Finnmark', 'Irisches Pfund', 'Belgischer Franc', 'Luxemburgischer Franc'];
    const pos = [[330, 200], [1380, 170], [210, 470], [1640, 430], [420, 760], [1500, 780], [880, 120], [1000, 940], [1700, 620], [260, 960], [560, 330]];
    namen.forEach((n, i) => {
      const at = bf(B, 'frage2', 0.42) + i * 0.09;
      const p = ein(t, at, 0.5);
      const pull = eio(prog(t, bf(B, 'frage2', 0.78), bEnd(B, 'frage2') - 0.2)) * 0.35;
      const [x0, y0] = pos[i], x = lerp(x0, W / 2, pull), y = lerp(y0, H / 2, pull);
      label(ctx, n, x, y, { size: 40, align: 'center', alpha: p, bg: i < 2 ? C.paper : C.ink3, color: i < 2 ? C.ink : C.paper });
    });
    label(ctx, '?', W / 2 + 190, H / 2 - 170, { size: 90, align: 'center', alpha: showAt(t, bf(B, 'frage2', 0.8)), bg: C.accent, color: '#fff', pad: 30 });
    ctx.restore();
  }
};

// ============================ PERSON 2 ============================
const ZL = { y: 150, x0: 260, x1: 1660, jahre: { 1998: 260, 1999: 600, 2002: 1380 } };
function zeitleiste(ctx, t, markerX, o = {}) {
  ctx.save();
  ctx.strokeStyle = 'rgba(245,239,226,0.45)'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(ZL.x0 - 60, ZL.y); ctx.lineTo(ZL.x1 + 60, ZL.y); ctx.stroke();
  for (const [j, x] of Object.entries(ZL.jahre)) {
    circle(ctx, x, ZL.y, 12, C.paper);
    const aktiv = o.aktiv && o.aktiv.includes(+j);
    txt(ctx, j, x, ZL.y - 34, { size: aktiv ? 50 : 40, weight: 800, color: aktiv ? C.accent : 'rgba(245,239,226,0.7)', align: 'center' });
  }
  if (o.klammer > 0) {
    const p = o.klammer, x1 = ZL.jahre[1999], x2 = lerp(x1, ZL.jahre[2002], p);
    ctx.strokeStyle = C.brass; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(x1, ZL.y); ctx.lineTo(x2, ZL.y); ctx.stroke();
    txt(ctx, '3 Jahre nur auf dem Konto', (ZL.jahre[1999] + ZL.jahre[2002]) / 2, ZL.y + 66, { size: 38, weight: 700, color: C.brassL, align: 'center', alpha: p });
  }
  circle(ctx, markerX, ZL.y, 24, C.accent); circle(ctx, markerX, ZL.y, 10, '#fff');
  ctx.restore();
}

function kontoauszug(ctx, x, y, w, h, t, tBuch) {
  shadow(ctx, 30, 12, 0.35); fillRR(ctx, x, y, w, h, 14, C.paper); noShadow(ctx);
  fillRR(ctx, x, y, w, 96, 14, '#DCE3EC'); ctx.fillStyle = '#DCE3EC'; ctx.fillRect(x, y + 60, w, 36);
  txt(ctx, 'Kontoauszug', x + 36, y + 62, { size: 40, weight: 800, color: C.ink });
  txt(ctx, 'Girokonto · Januar 1999', x + w - 36, y + 62, { size: 26, weight: 500, color: C.ink4, align: 'right' });
  const rows = [['Miete', '− 650,00 DM'], ['Gehalt', '+ 3.100,00 DM'], ['Sportverein', '− 18,00 DM']];
  rows.forEach(([a, b], i) => {
    const yy = y + 160 + i * 66;
    txt(ctx, a, x + 36, yy, { size: 32, weight: 500, color: C.ink4 });
    txt(ctx, b, x + w - 36, yy, { size: 32, weight: 600, color: C.ink4, align: 'right', font: 'mono' });
    ctx.fillStyle = 'rgba(20,33,61,0.12)'; ctx.fillRect(x + 36, yy + 22, w - 72, 2);
  });
  // neue Buchung in Euro
  const p = prog(t, tBuch, tBuch + 0.9);
  if (p > 0) {
    const yy = y + 160 + 3 * 66 + 10;
    fillRR(ctx, x + 20, yy - 50, w - 40, 82, 12, `rgba(255,106,61,${0.15 * eo(p)})`, C.accent, 4);
    const s1 = 'Überweisung in Euro', s2 = '250,00 €';
    txt(ctx, s1.slice(0, Math.ceil(s1.length * clamp(p * 1.6))), x + 40, yy + 4, { size: 34, weight: 700, color: C.ink });
    txt(ctx, s2, x + w - 40, yy + 4, { size: 40, weight: 800, color: C.accentD, align: 'right', alpha: prog(p, 0.5, 1) });
  }
}

function ladenkasse(ctx, x, y, w, h, t, o) {
  // Tresen
  fillRR(ctx, x, y, w, h, 14, '#2A3B63');
  ctx.fillStyle = C.wood; ctx.fillRect(x, y + h - 170, w, 170);
  ctx.fillStyle = C.woodD; ctx.fillRect(x, y + h - 170, w, 14);
  // Kasse
  const kx = x + w - 430, ky = y + 120;
  fillRR(ctx, kx + 40, ky - 90, 300, 80, 10, '#1A2440');
  txt(ctx, o.anzeige, kx + 190, ky - 36, { size: 40, font: 'mono', weight: 400, color: '#9FE3A8', align: 'center' });
  fillRR(ctx, kx, ky, 380, 200, 16, C.silverD);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) fillRR(ctx, kx + 30 + i * 60, ky + 30 + j * 50, 46, 36, 6, '#D7DCE2');
  fillRR(ctx, kx + 280, ky + 30, 70, 136, 8, C.accent);
  // Schublade
  const d = o.schublade || 0;
  if (d > 0) {
    const DH = 150;
    fillRR(ctx, kx - 20, ky + 200, 420, 30 + DH * d, 10, '#5B6372');
    ctx.save(); ctx.beginPath(); ctx.rect(kx - 20, ky + 200, 420, 30 + DH * d); ctx.clip();
    const yy = ky + 200 + DH * d - 140;
    note(ctx, kx + 70, yy + 40, 'e5', { w: 140, h: 70 }); note(ctx, kx + 190, yy + 40, 'e10', { w: 140, h: 70 }); note(ctx, kx + 310, yy + 40, 'e20', { w: 140, h: 70 });
    for (let i = 0; i < 5; i++) coin(ctx, kx + 40 + i * 78, yy + 118, 28, { side: i % 2 ? 'de' : 'eu', shadow: false, shine: 0.1 });
    ctx.restore();
  }
  fillRR(ctx, kx - 20, ky + 200 + 150 * d, 420, 30, 10, '#4A5160');
  // Geld auf dem Tresen
  if (o.dm > 0) {
    ctx.save(); ctx.globalAlpha *= o.dm;
    note(ctx, x + 150, y + h - 85, 'dm20', { w: 230, h: 115, rot: -0.08 });
    smallCoin(ctx, x + 300, y + h - 62, 30, '1 DM'); smallCoin(ctx, x + 330, y + h - 118, 26, '50');
    ctx.restore();
  }
  if (o.euro > 0) {
    ctx.save(); ctx.globalAlpha *= o.euro;
    note(ctx, x + 150, y + h - 85, 'e10', { w: 230, h: 115, rot: -0.06 });
    coin(ctx, x + 310, y + h - 70, 40, { side: 'eu', shine: 0.2 });
    ctx.restore();
  }
}

SZENEN.p2 = function (ctx, t) {
  const B = 'p2';
  const tS = beat(B, 'start').start, tB = beat(B, 'buchgeld').start, t02 = beat(B, 'jahr2002').start, tV = beat(B, 'vergleich').start;
  bg(ctx, C.ink);
  // Marker
  let mx = lerp(ZL.jahre[1998], ZL.jahre[1999], eio(prog(t, tS + 0.9, tS + 1.9)));
  mx = lerp(mx, ZL.jahre[2002], eio(prog(t, t02 + 0.1, t02 + 1.1)));
  zeitleiste(ctx, t, mx, { aktiv: t < t02 + 0.6 ? (t > tS + 1.5 ? [1999] : []) : [2002], klammer: eio(prog(t, tV + 0.3, tV + 1.5)) });
  kapitel(ctx, t, B, 2, 'Erst auf dem Konto, dann in der Hand');
  // Schritt 1: Datum + elf Länder
  const s1 = 1 - eio(prog(t, tB, tB + 0.7));
  if (s1 > 0) {
    ctx.save(); ctx.globalAlpha = s1;
    const da = showAt(t, tS + 1.6, 0.6);
    txt(ctx, '1. Januar 1999', W / 2, 420, { size: 130, weight: 800, color: C.accent, align: 'center', alpha: da });
    txt(ctx, 'Der Euro startet', W / 2, 505, { size: 48, weight: 600, color: C.paper, align: 'center', alpha: da });
    const L = ['BE', 'DE', 'ES', 'FR', 'IE', 'IT', 'LU', 'NL', 'AT', 'PT', 'FI'];
    const hi = showAt(t, bf(B, 'start', 0.78), 0.5);
    L.forEach((c, i) => {
      const a = ein(t, bf(B, 'start', 0.5) + i * 0.07, 0.4, eback);
      const x = W / 2 + (i - 5) * 128, y = 690;
      const isHi = c === 'DE' || c === 'FR';
      ctx.save(); ctx.translate(x, y); ctx.scale(a, a);
      circle(ctx, 0, 0, 54, isHi ? lerp(0, 1, hi) > 0.5 ? C.accent : C.brass : C.brass);
      txt(ctx, c, 0, 15, { size: 40, weight: 800, color: C.ink, align: 'center' });
      ctx.restore();
    });
    txt(ctx, '11 EU-Länder', W / 2, 860, { size: 56, weight: 700, color: C.paper, align: 'center', alpha: showAt(t, bf(B, 'start', 0.6)) });
    ctx.restore();
  }
  // Schritt 2: Konto links, Laden rechts
  const s2 = eio(prog(t, tB + 0.3, tB + 1.1));
  if (s2 > 0) {
    ctx.save(); ctx.globalAlpha = s2;
    const y0 = 330 + (1 - s2) * 40;
    // linke Seite
    label(ctx, '1999 · Euro als Buchgeld', 525, y0, { size: 42, align: 'center', bg: C.accent, color: '#fff' });
    kontoauszug(ctx, 130, y0 + 60, 790, 520, t, bf(B, 'buchgeld', 0.28));
    label(ctx, 'auf dem Konto', 525, y0 + 650, { size: 44, align: 'center', alpha: showAt(t, bf(B, 'buchgeld', 0.35)), bg: C.paper, color: C.ink });
    // rechte Seite
    const nach02 = t >= t02;
    const hOut = nach02 ? eio(prog(t, t02 + 0.5, t02 + 0.8)) : 0, hA = nach02 ? showAt(t, t02 + 0.85, 0.4) : 0;
    ctx.save();
    label(ctx, '1999 · Bargeld: D-Mark', 1395, y0, { size: 42, align: 'center', alpha: 1 - hOut, bg: C.ink3, color: C.paper });
    label(ctx, '2002 · Scheine und Münzen', 1395, y0, { size: 42, align: 'center', alpha: hA, bg: C.accent, color: '#fff' });
    ctx.restore();
    const sch = eo(prog(t, t02 + 0.8, t02 + 1.6));
    ladenkasse(ctx, 1000, y0 + 60, 790, 520, t, {
      anzeige: nach02 && t > t02 + 0.8 ? '12,50 €' : '24,40 DM',
      schublade: sch,
      dm: showAt(t, bf(B, 'buchgeld', 0.7), 0.6) * (1 - showAt(t, t02 + 0.6, 0.5)),
      euro: showAt(t, t02 + 1.6, 0.6)
    });
    label(ctx, t < t02 + 1.0 ? 'im Laden: D-Mark' : 'in der Hand', 1395, y0 + 650, { size: 44, align: 'center', alpha: t < t02 ? showAt(t, bf(B, 'buchgeld', 0.72)) : 1, bg: t < t02 + 1.0 ? C.paper : C.brass, color: C.ink });
    ctx.restore();
  }
};

// ============================ PERSON 3 ============================
function fussball(ctx, x, y, r) {
  shadow(ctx, 20, 10, 0.3); circle(ctx, x, y, r, '#FBFBF8'); noShadow(ctx);
  const pent = (cx, cy, rr2, rot) => { ctx.beginPath(); for (let i = 0; i < 5; i++) { const a = rot + i * Math.PI * 2 / 5; ctx.lineTo(cx + Math.cos(a) * rr2, cy + Math.sin(a) * rr2); } ctx.closePath(); ctx.fillStyle = '#222'; ctx.fill(); };
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.clip();
  pent(x, y, r * 0.3, -Math.PI / 2);
  for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + Math.PI / 5 + i * Math.PI * 2 / 5; pent(x + Math.cos(a) * r * 0.82, y + Math.sin(a) * r * 0.82, r * 0.28, a); }
  ctx.strokeStyle = '#555'; ctx.lineWidth = 3;
  for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * Math.PI * 2 / 5; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r * 0.3, y + Math.sin(a) * r * 0.3); ctx.lineTo(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62); ctx.stroke(); }
  ctx.restore();
  const g = ctx.createRadialGradient(x - r * 0.4, y - r * 0.4, r * 0.1, x, y, r); g.addColorStop(0, 'rgba(255,255,255,0.2)'); g.addColorStop(1, 'rgba(0,0,0,0.25)');
  circle(ctx, x, y, r, g);
}
function preisschild(ctx, x, y, flip, vorne, hinten, sub) {
  // Schild hängt an einer Schnur, dreht sich um die senkrechte Achse
  const a = flip * Math.PI, sx = Math.cos(a), seite = sx >= 0 ? vorne : hinten;
  ctx.save();
  ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, y - 200); ctx.lineTo(x, y - 110); ctx.stroke();
  ctx.translate(x, y); ctx.scale(Math.max(Math.abs(sx), 0.02), 1);
  shadow(ctx, 24, 10, 0.3);
  fillRR(ctx, -260, -110, 520, 220, 18, '#FFFDF7', seite.farbe, 8); noShadow(ctx);
  circle(ctx, 0, -86, 10, C.paper3);
  txt(ctx, seite.text, 0, 46, { size: 128, weight: 800, color: seite.farbe, align: 'center' });
  ctx.restore();
}
function person(ctx, x, y, s, col = C.ink3) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col;
  circle(ctx, 0, -150, 80, col);
  ctx.beginPath(); ctx.moveTo(-150, 120); ctx.quadraticCurveTo(-150, -50, 0, -55); ctx.quadraticCurveTo(150, -50, 150, 120); ctx.closePath(); ctx.fill();
  ctx.restore();
}

SZENEN.p3 = function (ctx, t) {
  const B = 'p3';
  const tS = beat(B, 'start').start, tD = beat(B, 'dreh').start, tG = beat(B, 'gefuehl').start;
  bg(ctx, C.paper);
  kapitel(ctx, t, B, 3, 'Zehn Mark werden zu 5,11 Euro', false);
  // Kamera schiebt beim Gefühl-Teil nach links
  const sh = eio(prog(t, tG, tG + 1.0));
  ctx.save(); ctx.translate(-380 * sh, 0);
  // Theke
  ctx.fillStyle = C.ink; ctx.fillRect(-400, 820, W + 800, 260);
  ctx.fillStyle = C.ink3; ctx.fillRect(-400, 800, W + 800, 30);
  fussball(ctx, 760, 690, 115);
  const fl = eio(prog(t, tD + 0.4, tD + 1.3));
  preisschild(ctx, 1180, 560, fl, { text: '10,00 DM', farbe: C.ink }, { text: '5,11 €', farbe: C.accentD });
  // Jahr oben
  label(ctx, fl < 0.5 ? 'Ende 2001' : 'Anfang 2002', 1180, 250, { size: 44, align: 'center', bg: fl < 0.5 ? C.ink : C.accent, color: '#fff', alpha: showAt(t, tS + 0.6) });
  // Kurs klein darunter
  const ka = showAt(t, bf(B, 'dreh', 0.5));
  txt(ctx, 'Kurs: 1 € = 1,95583 DM', 1180, 740, { size: 40, weight: 700, color: C.ink, align: 'center', alpha: ka });
  txt(ctx, '10,00 DM : 1,95583 ≈ 5,11 €', 1180, 790, { size: 32, weight: 500, color: C.ink4, align: 'center', alpha: ka * 0.95 });
  label(ctx, 'grob: Mark-Preis halbieren', 1180, 940, { size: 44, align: 'center', alpha: showAt(t, bf(B, 'dreh', 0.8)) * (1 - sh), bg: C.brass, color: C.ink });
  ctx.restore();
  // Preisgefühl
  if (sh > 0) {
    ctx.save(); ctx.globalAlpha = sh;
    person(ctx, 1610, 800, 1.05);
    const ba = showAt(t, bf(B, 'gefuehl', 0.36));
    ctx.save(); ctx.globalAlpha *= ba;
    fillRR(ctx, 1120, 170, 740, 250, 125, C.ink, null);
    circle(ctx, 1540, 470, 30, C.ink); circle(ctx, 1580, 530, 18, C.ink);
    txt(ctx, 'Ist das jetzt viel?', 1490, 318, { size: 66, weight: 800, color: C.paper, align: 'center' });
    ctx.restore();
    // vertraut / neu
    label(ctx, '10 DM: kenn ich ✓', 1080, 980, { size: 40, align: 'center', alpha: showAt(t, bf(B, 'gefuehl', 0.16)), bg: C.ink3, color: C.paper });
    // zurückrechnen
    const ra = showAt(t, bf(B, 'gefuehl', 0.64));
    ['5,11 € ≈ 10 DM', '2,50 € ≈ 5 DM', '1 € ≈ 2 DM'].forEach((s, i) => {
      txt(ctx, s, 1260, 590 + i * 70, { size: 46, weight: 700, color: C.accentD, align: 'center', alpha: ein(t, bf(B, 'gefuehl', 0.64) + i * 0.35, 0.4) });
    });
    ctx.restore();
  }
};

// ============================ PERSON 4 ============================
function reisefuehrer(ctx, x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  shadow(ctx, 24, 10, 0.35);
  fillRR(ctx, -120, -170, 240, 340, 10, '#2F6E8F'); noShadow(ctx);
  ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(-120, -170, 18, 340);
  fillRR(ctx, -92, -140, 196, 70, 6, C.brassL);
  txt(ctx, 'PARIS', 6, -90, { size: 50, weight: 800, color: C.ink, align: 'center', spacing: 3 });
  txt(ctx, 'Reiseführer', 6, -30, { size: 30, weight: 600, color: C.paper, align: 'center' });
  // kleine Stadt-Silhouette
  ctx.fillStyle = 'rgba(245,239,226,0.85)';
  ctx.beginPath(); ctx.moveTo(6, -10); ctx.lineTo(40, 140); ctx.lineTo(22, 140); ctx.lineTo(6, 70); ctx.lineTo(-10, 140); ctx.lineTo(-28, 140); ctx.closePath(); ctx.fill();
  ctx.fillRect(-60, 100, 40, 40); ctx.fillRect(50, 90, 46, 50);
  ctx.restore();
}
function handy(ctx, x, y, t, o) {
  const w = 560, h = 900;
  shadow(ctx, 40, 18, 0.45); fillRR(ctx, x, y, w, h, 60, '#0A0F1E'); noShadow(ctx);
  fillRR(ctx, x + 22, y + 22, w - 44, h - 44, 42, C.paper);
  fillRR(ctx, x + w / 2 - 60, y + 36, 120, 26, 13, '#0A0F1E');
  fillRR(ctx, x + 50, y + 92, w - 100, 74, 37, '#E3DCCB');
  txt(ctx, '🔍', x + 78, y + 142, { size: 30, weight: 400, color: C.ink4 });
  txt(ctx, 'Reiseführer Paris', x + 124, y + 140, { size: 32, weight: 600, color: C.ink });
  const cards = [
    { shop: 'Buchhandlung|an der Mosel', ort: 'Cochem', preis: '14,00 €', a: o.p1 },
    { shop: 'Librairie|du Quai', ort: 'Paris', preis: '16,00 €', a: o.p2 }
  ];
  cards.forEach((c, i) => {
    const cy = y + 210 + i * 300;
    const hi = i === 0 ? o.hi : 0;
    fillRR(ctx, x + 44, cy, w - 88, 268, 22, '#FFFFFF', hi > 0 ? C.accent : '#D9D1BE', hi > 0 ? 6 : 3);
    reisefuehrer(ctx, x + 130, cy + 134, 0.62);
    c.shop.split('|').forEach((z, k) => txt(ctx, z, x + 220, cy + 56 + k * 32, { size: 26, weight: 700, color: C.ink }));
    txt(ctx, c.ort, x + 220, cy + 124, { size: 26, weight: 500, color: C.ink4 });
    txt(ctx, c.preis, x + 220, cy + 214, { size: 60, weight: 800, color: hi > 0 ? C.accentD : C.ink, alpha: c.a });
    if (hi > 0) check(ctx, x + w - 92, cy + 70, 56, C.accent, hi);
  });
  txt(ctx, 'Beispielpreise', x + w / 2, y + h - 70, { size: 26, weight: 600, color: C.ink4, align: 'center' });
}
function gebaeude(ctx, x, y, titel, ort, typ) {
  ctx.save(); ctx.translate(x, y);
  fillRR(ctx, -170, -170, 340, 260, 10, C.paper);
  ctx.fillStyle = typ === 'fr' ? '#2C4E78' : '#7A3B2E';
  ctx.beginPath(); ctx.moveTo(-190, -170); ctx.lineTo(0, -280); ctx.lineTo(190, -170); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 3; i++) fillRR(ctx, -130 + i * 95, -130, 70, 80, 4, '#B9C7D8');
  fillRR(ctx, -40, -20, 80, 110, 4, typ === 'fr' ? '#2C4E78' : '#7A3B2E');
  txt(ctx, titel, 0, 150, { size: 40, weight: 800, color: C.paper, align: 'center' });
  txt(ctx, ort, 0, 196, { size: 32, weight: 500, color: C.brassL, align: 'center' });
  ctx.restore();
}
function dokument(ctx, x, y, titel, betrag, s = 1, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s, s);
  if (o.alpha != null) ctx.globalAlpha *= o.alpha;
  shadow(ctx, 20, 8, 0.3); fillRR(ctx, -150, -95, 300, 190, 10, '#FFFDF7'); noShadow(ctx);
  txt(ctx, titel, -126, -44, { size: 32, weight: 800, color: C.ink });
  ctx.fillStyle = 'rgba(20,33,61,0.15)'; ctx.fillRect(-126, -24, 252, 3);
  ctx.fillRect(-126, 0, 150, 8); ctx.fillRect(-126, 20, 110, 8);
  txt(ctx, betrag, 126, 70, { size: 40, weight: 800, color: C.accentD, align: 'right' });
  ctx.restore();
}
function karton(ctx, x, y, s, zu) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  shadow(ctx, 24, 10, 0.35); ctx.fillStyle = '#C69A62'; ctx.fillRect(-170, -110, 340, 220); noShadow(ctx);
  ctx.fillStyle = '#B5884F'; ctx.fillRect(-170, -110, 340, 30);
  // Klappen
  const k = zu;
  ctx.fillStyle = '#D6AC74';
  ctx.save(); ctx.translate(-170, -110); ctx.rotate(-Math.PI * 0.75 * (1 - k)); ctx.fillRect(0, -2, 170, 24); ctx.restore();
  ctx.save(); ctx.translate(170, -110); ctx.rotate(Math.PI * 0.75 * (1 - k)); ctx.fillRect(-170, -2, 170, 24); ctx.restore();
  fillRR(ctx, -150, -30, 300, 100, 6, '#FFFDF7');
  txt(ctx, 'Von: Verlag, Paris', -134, 6, { size: 22, weight: 600, color: C.ink });
  txt(ctx, 'An: Buchhandlung, Cochem', -134, 44, { size: 22, weight: 600, color: C.ink });
  ctx.restore();
}

SZENEN.p4 = function (ctx, t) {
  const B = 'p4';
  const tS = beat(B, 'start').start, tV = beat(B, 'vergleich').start, tK = beat(B, 'karton').start, tR = beat(B, 'rechnung').start;
  bg(ctx, C.ink);
  kapitel(ctx, t, B, 4, 'Vergleichen, bestellen, planen');
  if (t < tK + 1.2) {
    const out = eio(prog(t, tK, tK + 0.8));
    ctx.save(); ctx.globalAlpha = 1 - out;
    const ha = eo(prog(t, tS + 0.3, tS + 1.1));
    handy(ctx, 260, 110 + (1 - ha) * 80, t, {
      p1: showAt(t, bf(B, 'start', 0.74)), p2: showAt(t, bf(B, 'start', 0.9)),
      hi: eio(prog(t, tV + 0.2, tV + 1.0))
    });
    // rechte Seite: Vergleich in groß
    const va = showAt(t, tV + 0.4, 0.6);
    ctx.save(); ctx.globalAlpha *= va;
    txt(ctx, '14 €', 1150, 470, { size: 170, weight: 800, color: C.accent, align: 'center' });
    txt(ctx, '<', 1390, 455, { size: 120, weight: 800, color: C.paper, align: 'center' });
    txt(ctx, '16 €', 1630, 470, { size: 170, weight: 800, color: C.paper, align: 'center' });
    txt(ctx, 'Cochem', 1150, 540, { size: 36, weight: 600, color: C.brassL, align: 'center' });
    txt(ctx, 'Frankreich', 1630, 540, { size: 36, weight: 600, color: C.brassL, align: 'center' });
    ctx.restore();
    label(ctx, 'direkt vergleichbar', 1390, 720, { size: 50, align: 'center', alpha: showAt(t, bf(B, 'vergleich', 0.35)), bg: C.paper, color: C.ink });
    label(ctx, 'verschiedene Preise sind möglich', 1390, 830, { size: 38, align: 'center', alpha: showAt(t, bf(B, 'vergleich', 0.55)), bg: C.ink3, color: C.paper });
    if (va <= 0) reisefuehrer(ctx, 1380, 520, 1.2 * eo(prog(t, tS + 0.8, tS + 1.6)), 0.05);
    ctx.restore();
  }
  if (t >= tK) {
    const a = eio(prog(t, tK + 0.4, tK + 1.1));
    ctx.save(); ctx.globalAlpha = a;
    // Wer schickt was? Verlag in Frankreich links, Buchhandlung in Cochem rechts
    const zoom = eio(prog(t, tR, tR + 0.8));
    ctx.save(); ctx.globalAlpha *= 1 - zoom;
    gebaeude(ctx, 330, 500, 'Verlag', 'Frankreich', 'fr');
    gebaeude(ctx, 1590, 500, 'Buchhandlung', 'Cochem', 'de');
    // Karton fährt von Frankreich nach Cochem
    const kp = eio(prog(t, tK + 1.6, bf(B, 'karton', 0.55)));
    const kx = lerp(720, 1340, kp);
    // Buch fällt in den Karton
    const bp = eio(prog(t, tK + 0.6, tK + 1.4));
    if (bp < 1) reisefuehrer(ctx, 720, lerp(300, 820, bp), 0.5, bp * 0.5);
    karton(ctx, kx, 880, 0.85, eio(prog(t, tK + 1.3, tK + 1.6)));
    // Dokumente
    const d1 = showAt(t, bf(B, 'karton', 0.62)), d2 = showAt(t, bf(B, 'karton', 0.72)), d3 = showAt(t, bf(B, 'karton', 0.82));
    arrow(ctx, 1360, 300, 600, 300, C.paper, 5, 20, d1);
    dokument(ctx, 980, 290, 'Bestellung', '20 Stück', 0.9, { alpha: d1 });
    arrow(ctx, 600, 520, 1360, 520, C.paper, 5, 20, d2);
    dokument(ctx, 980, 510, 'Rechnung', '200,00 €', 0.9, { alpha: d2 });
    arrow(ctx, 1360, 720, 600, 720, C.paper, 5, 20, d3);
    dokument(ctx, 980, 710, 'Überweisung', '200,00 €', 0.9, { alpha: d3 });
    ctx.restore();
    label(ctx, 'alles in Euro', 960, 1010, { size: 46, align: 'center', alpha: showAt(t, bf(B, 'karton', 0.88)) * (1 - zoom), bg: C.accent, color: '#fff' });
    // Rechnung = Überweisung
    if (zoom > 0) {
      ctx.save(); ctx.globalAlpha *= zoom;
      dokument(ctx, 560, 470, 'Rechnung', '200,00 €', 1.75);
      dokument(ctx, 1360, 470, 'Überweisung', '200,00 €', 1.75);
      const ea = showAt(t, bf(B, 'rechnung', 0.3));
      txt(ctx, '=', 960, 520, { size: 200, weight: 800, color: C.accent, align: 'center', alpha: ea });
      txt(ctx, 'Verlag in Frankreich', 560, 690, { size: 34, weight: 600, color: C.brassL, align: 'center' });
      txt(ctx, 'Buchhandlung in Cochem', 1360, 690, { size: 34, weight: 600, color: C.brassL, align: 'center' });
      label(ctx, 'kein Wechselkurs dazwischen', 960, 850, { size: 50, align: 'center', alpha: showAt(t, bf(B, 'rechnung', 0.5)), bg: C.paper, color: C.ink });
      label(ctx, 'beide können sicher planen', 960, 960, { size: 42, align: 'center', alpha: showAt(t, bf(B, 'rechnung', 0.8)), bg: C.brass, color: C.ink });
      txt(ctx, 'Beispiel: 20 Reiseführer à 10 €', 1840, 1050, { size: 26, weight: 500, color: 'rgba(245,239,226,0.7)', align: 'right' });
      ctx.restore();
    }
    ctx.restore();
  }
};

// ============================ PERSON 5 ============================
// Beitrittsjahre zum Euroraum (Euro als Buchgeld bzw. Währung)
const BEITRITT = { '056': 1999, '276': 1999, '724': 1999, '250': 1999, '372': 1999, '380': 1999, '442': 1999, '528': 1999, '040': 1999, '620': 1999, '246': 1999,
  '300': 2001, '705': 2007, '196': 2008, '470': 2008, '703': 2009, '233': 2011, '428': 2014, '440': 2015, '191': 2023, '100': 2026 };
const JAHRE = [1999, 2001, 2007, 2008, 2009, 2011, 2014, 2015, 2023, 2026];

function europakarte(ctx, x, y, s, t, o) {
  const K = KARTEN.europa;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); rr(ctx, 0, 0, K.w, K.h, 30); ctx.clip();
  ctx.fillStyle = '#0E1A38'; ctx.fillRect(0, 0, K.w, K.h);
  for (const l of K.laender) {
    let f = '#243458';
    if (l.typ === 'eu') f = '#8D97A8';
    if (l.typ === 'euro') {
      const j = BEITRITT[l.id];
      const p = o.jahr >= j ? 1 : 0;
      f = p ? (l.id === '100' && o.bg > 0 ? C.accent : C.brass) : '#8D97A8';
    }
    ctx.fillStyle = f; ctx.fill(P(l.d));
  }
  ctx.strokeStyle = 'rgba(12,21,48,0.9)'; ctx.lineWidth = 1.4 / s;
  for (const l of K.laender) ctx.stroke(P(l.d));
  if (o.ffm > 0) {
    const [fx, fy] = K.orte.Frankfurt;
    circle(ctx, fx, fy, 14 / s * 1.0, C.accent);
    ring(ctx, fx, fy, 34 / s, o.ffm, C.accent, 5 / s);
  }
  ctx.restore();
}

function ezbTurm(ctx, x, y, s) {
  // vereinfachte Silhouette des EZB-Hochhauses (zwei Türme, verbunden)
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = C.silver;
  ctx.beginPath(); ctx.moveTo(-70, 0); ctx.lineTo(-62, -380); ctx.lineTo(-10, -400); ctx.lineTo(-14, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = C.silverD;
  ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(14, -350); ctx.lineTo(64, -330); ctx.lineTo(72, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(205,210,217,0.6)'; ctx.fillRect(-14, -300, 28, 20); ctx.fillRect(-14, -180, 28, 20); ctx.fillRect(-14, -80, 28, 20);
  ctx.fillStyle = C.ink4; ctx.fillRect(-160, 0, 320, 40);
  ctx.restore();
}

SZENEN.p5 = function (ctx, t) {
  const B = 'p5';
  const tS = beat(B, 'start').start, tK = beat(B, 'karte').start, tE = beat(B, 'ezb').start, tSe = beat(B, 'seiten').start, tEn = beat(B, 'ende').start;
  if (t < tEn + 0.7) {
    bg(ctx, C.ink);
    kapitel(ctx, t, B, 5, 'Was die Münze mit Einigung zu tun hat');
    // Karte
    const ka = eio(prog(t, tK, tK + 0.9)) * (1 - eio(prog(t, tSe, tSe + 0.7)));
    if (ka > 0) {
      ctx.save(); ctx.globalAlpha = ka;
      const jp = prog(t, tK + 0.6, bf(B, 'karte', 0.62));
      const idx = Math.min(JAHRE.length - 1, Math.floor(jp * JAHRE.length));
      const jahr = jp <= 0 ? 1998 : JAHRE[idx];
      const anzahl = Object.values(BEITRITT).filter((j) => j <= jahr).length;
      const dim = eio(prog(t, tE, tE + 0.6));
      ctx.save(); ctx.globalAlpha *= 1 - dim * 0.45;
      europakarte(ctx, 120, 70, 0.96, t, { jahr, bg: showAt(t, bf(B, 'karte', 0.62)), ffm: eio(prog(t, tE + 0.4, tE + 1.4)) });
      ctx.restore();
      // Zähler + Legende
      ctx.save(); ctx.globalAlpha *= 1 - dim;
      txt(ctx, String(anzahl), 1560, 400, { size: 260, weight: 800, color: C.brass, align: 'center' });
      txt(ctx, 'Euro-Länder', 1560, 480, { size: 56, weight: 700, color: C.paper, align: 'center' });
      txt(ctx, jahr > 1998 ? 'Stand ' + jahr : '', 1560, 545, { size: 36, weight: 500, color: 'rgba(245,239,226,0.7)', align: 'center' });
      const la = showAt(t, bf(B, 'karte', 0.35));
      ctx.save(); ctx.globalAlpha *= la;
      fillRR(ctx, 1340, 620, 44, 44, 8, C.brass); txt(ctx, 'Euro (21)', 1404, 656, { size: 38, weight: 700, color: C.paper });
      fillRR(ctx, 1340, 690, 44, 44, 8, '#8D97A8'); txt(ctx, 'EU ohne Euro (6)', 1404, 726, { size: 38, weight: 700, color: C.paper });
      ctx.restore();
      label(ctx, 'Bulgarien · seit 1. Januar 2026', 1560, 860, { size: 40, align: 'center', alpha: showAt(t, bf(B, 'karte', 0.62)), bg: C.accent, color: '#fff' });
      ctx.restore();
      // EZB
      if (dim > 0) {
        ctx.save(); ctx.globalAlpha *= dim;
        ezbTurm(ctx, 1560, 640, 1.05);
        txt(ctx, 'Europäische', 1560, 740, { size: 48, weight: 800, color: C.paper, align: 'center' });
        txt(ctx, 'Zentralbank', 1560, 800, { size: 48, weight: 800, color: C.paper, align: 'center' });
        txt(ctx, 'Frankfurt am Main', 1560, 852, { size: 34, weight: 500, color: C.brassL, align: 'center' });
        label(ctx, 'Ziel: Der Euro behält seinen Wert', 1250, 975, { size: 44, align: 'center', alpha: showAt(t, bf(B, 'ezb', 0.62)), bg: C.paper, color: C.ink });
        ctx.restore();
      }
      ctx.restore();
    }
    // Münze: groß am Anfang, später zwei Seiten
    const ma = 1 - eio(prog(t, tK, tK + 0.6));
    if (ma > 0) {
      ctx.save(); ctx.globalAlpha = ma;
      const z = 1 + 0.04 * prog(t, tS, tK);
      coin(ctx, W / 2, H / 2 + 20, 300 * z, { side: 'eu', rot: 0, glint: t * 0.6, shine: 0.3 });
      const na = showAt(t, bf(B, 'start', 0.62));
      ['D-Mark', 'Franc', 'Lira', 'Peseta', 'Gulden', 'Schilling'].forEach((n, i) => {
        const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
        label(ctx, n, W / 2 + Math.cos(a) * 520, H / 2 + 20 + Math.sin(a) * 400, { size: 36, align: 'center', alpha: na * 0.9, bg: C.ink3, color: C.paper });
      });
      ctx.restore();
    }
    const sa = eio(prog(t, tSe + 0.3, tSe + 1.0));
    if (sa > 0) {
      ctx.save(); ctx.globalAlpha = sa;
      const split = eio(prog(t, tSe + 1.0, tSe + 2.0));
      const fl = eio(prog(t, tSe + 1.0, tSe + 2.0));
      coin(ctx, W / 2 - 400 * split, 500, 260, { side: 'eu', glint: 0.3 });
      if (split > 0.02) coin(ctx, W / 2 + 400 * split, 500, 260, { side: 'eu', flip: fl, glint: 0.8 });
      label(ctx, 'gleich in allen Euro-Ländern', W / 2 - 400, 870, { size: 42, align: 'center', alpha: showAt(t, bf(B, 'seiten', 0.38)), bg: C.paper, color: C.ink });
      label(ctx, 'zeigt das Land: Deutschland', W / 2 + 400, 870, { size: 42, align: 'center', alpha: showAt(t, bf(B, 'seiten', 0.66)), bg: C.brass, color: C.ink });
      txt(ctx, 'europäische Seite', W / 2 - 400, 200, { size: 40, weight: 700, color: C.brassL, align: 'center', alpha: split });
      txt(ctx, 'nationale Seite', W / 2 + 400, 200, { size: 40, weight: 700, color: C.brassL, align: 'center', alpha: split });
      ctx.restore();
    }
  }
  if (t >= tEn) {
    // Zurück in die Bäckerei – die Bewegung läuft weiter
    const a = eio(prog(t, tEn, tEn + 0.7));
    ctx.save(); ctx.globalAlpha = a;
    const r0 = tEn + 1.0;                      // Bewegung läuft wieder
    const pD = eio(prog(t, r0, r0 + 0.7));      // Hand senkt sich
    const fall = prog(t, r0 + 0.7, r0 + 1.05);  // Münze fällt
    const hx = lerp(MUENZE_HALT[0], MUENZE_ZIEL[0] + 20, pD), hy = lerp(MUENZE_HALT[1], 720, pD);
    let mx = hx, my = hy, liegt = false, tilt = 1, rot = 0;
    if (t >= r0 + 0.7) {
      mx = lerp(hx, MUENZE_ZIEL[0], fall); my = lerp(hy, MUENZE_ZIEL[1], fall * fall);
      if (fall >= 1) {
        liegt = true;
        const w = t - (r0 + 1.05);
        tilt = 0.32 + 0.12 * Math.exp(-w * 3.2) * Math.abs(Math.cos(w * 14));
        rot = Math.exp(-w * 2.5) * Math.sin(w * 9) * 0.3;
        my = MUENZE_ZIEL[1] - 20 * Math.exp(-w * 6) * Math.abs(Math.sin(w * 18));
      } else { tilt = lerp(1, 0.4, fall); }
    }
    const hw = eio(prog(t, r0 + 1.0, r0 + 2.2));
    boulangerieTheke(ctx, t);
    const zm = () => coin(ctx, mx, my, MR, { side: 'eu', flip: liegt ? 0 : 0.06, tilt, rot, shine: liegt ? 0.2 : 0.3 });
    if (liegt) zm();
    handMitMuenze(ctx, hx, hy, MR, { hx: lerp(hx, 1950, hw), hy: lerp(hy, 1250, hw), open: clamp(prog(t, r0 + 0.6, r0 + 0.8)) * 0.9, muenze: liegt ? null : zm });
    label(ctx, 'Paris', 110, 110, { size: 52, bg: C.ink, color: C.paper });
    freezeOverlay(ctx, 1 - eio(prog(t, tEn + 0.5, r0)));
    const la = showAt(t, bf(B, 'ende', 0.35));
    label(ctx, 'dieselben 2 € wie in Cochem', MUENZE_ZIEL[0], 1020, { size: 44, align: 'center', alpha: la, bg: C.ink, color: C.paper });
    ringE(ctx, MUENZE_ZIEL[0], MUENZE_ZIEL[1] + 4, 190, 0.4, eio(prog(t, bf(B, 'ende', 0.33), bf(B, 'ende', 0.43))));
    ctx.restore();
  }
};

// ============================ SCHLUSS: Kassenbon ============================
SZENEN.schluss = function (ctx, t) {
  const s = SEG.schluss.start;
  boulangerieTheke(ctx, t);
  coin(ctx, MUENZE_ZIEL[0], MUENZE_ZIEL[1], MR, { side: 'eu', tilt: 0.32, shine: 0.2 });
  label(ctx, 'Paris', 110, 110, { size: 52, bg: C.ink, color: C.paper });
  ringE(ctx, MUENZE_ZIEL[0], MUENZE_ZIEL[1] + 4, 190, 0.4, 1);
  const p = eo(prog(t, s + 0.2, s + 1.4));
  const bw = 560, bh = 470, bx = 1250, by = lerp(760, 280, p);
  ctx.save();
  shadow(ctx, 30, 12, 0.3);
  ctx.fillStyle = '#FFFEF8'; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + bw, by);
  for (let i = 0; i <= 14; i++) ctx.lineTo(bx + bw - i * bw / 14, by + bh + (i % 2 ? 14 : 0));
  ctx.closePath(); ctx.fill(); noShadow(ctx);
  const L = [
    ['BOULANGERIE · PARIS', 34, 800, C.ink, 'center'],
    ['', 0], ['1999   Euro als Buchgeld', 34, 700, C.ink], ['2002   Scheine und Münzen', 34, 700, C.ink], ['2026   21 Euro-Länder', 34, 700, C.ink], ['', 0],
    ['Bezahlt mit:', 30, 500, C.ink4], ['2 € aus Cochem', 46, 800, C.accentD], ['Merci !', 40, 600, C.ink, 'center']
  ];
  let yy = by + 70;
  L.forEach(([s2, size, w, col, al]) => {
    if (!size) { ctx.fillStyle = 'rgba(20,33,61,0.25)'; ctx.setLineDash([6, 6]); ctx.fillRect(bx + 40, yy - 20, bw - 80, 2); ctx.setLineDash([]); yy += 26; return; }
    txt(ctx, s2, al === 'center' ? bx + bw / 2 : bx + 44, yy, { size, weight: w, color: col, align: al || 'left', font: size < 40 && w < 800 ? 'sans' : 'sans' });
    yy += size * 1.55;
  });
  ctx.restore();
};

// ============================ QUELLEN ============================
SZENEN.quellen = function (ctx, t) {
  bg(ctx, C.ink);
  txt(ctx, SKRIPT.titel, 120, 150, { size: 64, weight: 800, color: C.paper });
  txt(ctx, 'Erklärvideo der Gruppe 2 · Klasse 10 · Meilensteine der europäischen Integration', 120, 205, { size: 30, weight: 500, color: C.brassL });
  txt(ctx, 'Quellen', 120, 310, { size: 44, weight: 800, color: C.accent });
  const Q = [
    'Schulbuch S. 332–333, „Gruppe 2 – Der Euro“ (nach BMF, „20 Jahre Euro“, 11. 1. 2019)',
    'Rat der EU: Der Euro / Beitritt zum Euro-Raum – consilium.europa.eu',
    'EZB: „Bulgarien führt den Euro ein“ (1. 1. 2026) – ecb.europa.eu',
    'EZB: Euro-Bargeldumstellung 2002 – ecb.europa.eu',
    'Verordnung (EG) Nr. 2866/98 (Umrechnungskurse) – eur-lex.europa.eu',
    'Deutsche Bundesbank: Euro-Münzen Deutschland – bundesbank.de',
    'Kartengrundlage: Natural Earth (gemeinfrei)'
  ];
  Q.forEach((q, i) => txt(ctx, '· ' + q, 120, 380 + i * 64, { size: 36, weight: 500, color: C.paper }));
  txt(ctx, 'Preise für Schneekugel, Reiseführer, Kassen und Rechnung sind ausgedachte Beispiele.', 120, 860, { size: 32, weight: 500, color: 'rgba(245,239,226,0.75)' });
  txt(ctx, 'Münze vereinfacht gezeichnet. Stand: Dezember 2026. Vollständige Links im Sprecherblatt.', 120, 910, { size: 32, weight: 500, color: 'rgba(245,239,226,0.75)' });
  coin(ctx, 1660, 620, 150, { side: 'eu', glint: t * 0.4 });
};

// ============================ GERÄUSCHE ============================
// Zeitpunkte aus der Zeitleiste – passen sich automatisch an, wenn Blöcke länger/kürzer werden.
function GERAEUSCHE() {
  const L = [];
  const add = (n, t, g = 1) => L.push({ name: n, t: Math.round(t * 1000) / 1000, gain: g });
  add('muenze_portemonnaie', 2.85, 0.9);
  add('zug', 4.8, 0.35);
  add('schritt_stop', 9.75, 0.6);
  add('rueckspulen', beat('p1', 'jahr1998').start + 0.05, 0.6);
  add('papier', beat('p1', 'jahr1998').start + 1.3, 0.8);
  add('papier_kurz', beat('p1', 'jahr1998').start + 2.0, 0.5);
  add('schein', beat('p1', 'wechsel').start + 0.9, 0.6);
  add('schein', beat('p1', 'wechsel').start + 2.3, 0.6);
  add('tick', bf('p1', 'preis', 0.16), 0.6);
  add('tick', beat('p2', 'start').start + 0.9, 0.5);
  add('tippen', bf('p2', 'buchgeld', 0.28), 0.45);
  add('tick', beat('p2', 'jahr2002').start + 0.1, 0.5);
  add('kasse', beat('p2', 'jahr2002').start + 0.8, 0.8);
  add('dreh', beat('p3', 'dreh').start + 0.4, 0.8);
  add('pop', bf('p4', 'start', 0.74), 0.5);
  add('pop', bf('p4', 'start', 0.9), 0.5);
  add('karton', beat('p4', 'karton').start + 1.35, 0.6);
  add('papier_kurz', bf('p4', 'karton', 0.62), 0.4);
  add('papier_kurz', bf('p4', 'karton', 0.72), 0.4);
  add('papier_kurz', bf('p4', 'karton', 0.82), 0.4);
  add('muenze_dreh', beat('p5', 'seiten').start + 1.0, 0.6);
  const r0 = beat('p5', 'ende').start + 1.0;
  add('muenze_theke', r0 + 1.05, 1.0);
  add('papier_kurz', SEG.schluss.start + 0.2, 0.5);
  return L.sort((a, b) => a.t - b.t);
}

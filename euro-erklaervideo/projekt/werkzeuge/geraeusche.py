"""Erzeugt die Geräusche (synthetisch, rechtefrei) und mischt die Geräuschspur.

1. audio/geraeusche/*.wav     einzelne Geräusche
2. audio/geraeuschspur.wav    alle Geräusche an ihren Zeitpunkten (aus daten/geraeusche.json)

Aufruf: python3 werkzeuge/geraeusche.py   (daten/geraeusche.json schreibt render.js)
"""
import json, pathlib, wave
import numpy as np

ROOT = pathlib.Path(__file__).resolve().parent.parent
SR = 48000
rng = np.random.default_rng(7)


def t_(d): return np.arange(int(d * SR)) / SR
def env(d, a=0.003, dec=0.2):
    t = t_(d); return np.minimum(t / a, 1) * np.exp(-t / dec)
def lp(x, fc):
    a = np.exp(-2 * np.pi * fc / SR); y = np.zeros_like(x); s = 0.0
    for i, v in enumerate(x): s = (1 - a) * v + a * s; y[i] = s
    return y
def hp(x, fc): return x - lp(x, fc)
def bp(x, f1, f2): return hp(lp(x, f2), f1)
def noise(d): return rng.standard_normal(int(d * SR))
def norm(x, peak=0.9): return x / (np.max(np.abs(x)) + 1e-9) * peak


def klang(d, partials, dec):
    t = t_(d); x = np.zeros_like(t)
    for f, g in partials: x += g * np.sin(2 * np.pi * f * t + rng.random() * 6)
    return x * env(d, 0.001, dec)


def muenze_portemonnaie():
    x = klang(0.5, [(2730, 1), (4190, .7), (5810, .5), (7350, .3)], 0.07) * 0.6
    thud = lp(noise(0.25), 400) * env(0.25, 0.002, 0.05)
    out = np.zeros(int(0.6 * SR)); out[:len(x)] += x; out[int(0.04 * SR):int(0.04 * SR) + len(thud)] += thud * 2.5
    return norm(out)


def muenze_theke():
    out = np.zeros(int(1.4 * SR))
    hit = klang(1.0, [(3120, 1), (4680, .8), (6350, .55), (8920, .3), (1650, .4)], 0.25)
    click = hp(noise(0.02), 2000) * env(0.02, 0.0005, 0.004)
    out[:len(hit)] += hit; out[:len(click)] += click * 1.5
    # Nachtrudeln: immer schnellere, leisere Klicks
    tt, gap, g = 0.18, 0.11, 0.5
    while tt < 1.2 and gap > 0.012:
        k = klang(0.08, [(3120, 1), (4680, .6)], 0.02) * g
        i = int(tt * SR); out[i:i + len(k)] += k[:len(out) - i]
        tt += gap; gap *= 0.8; g *= 0.86
    return norm(out)


def muenze_dreh():
    return norm(klang(0.6, [(2900, 1), (4400, .6), (6100, .3)], 0.12) * 0.5 + bp(noise(0.6), 2000, 6000) * env(0.6, 0.15, 0.1) * 0.15)


def zug():
    d = 1.6; x = bp(noise(d), 80, 900); t = t_(d)
    e = np.sin(np.pi * t / d) ** 2
    rh = 0.6 + 0.4 * (np.sin(2 * np.pi * 3.2 * t) > 0.7)
    return norm(x * e * rh, 0.7)


def schritt_stop():
    d = 0.45; t = t_(d); f = 520 * np.exp(-t * 6) + 60
    ph = 2 * np.pi * np.cumsum(f) / SR
    return norm(np.sin(ph) * env(d, 0.005, 0.18), 0.6)


def rueckspulen():
    d = 1.2; t = t_(d); x = bp(noise(d), 1500, 7000)
    wob = 0.5 + 0.5 * np.sin(2 * np.pi * (8 + 18 * t) * t)
    chirp = np.sin(2 * np.pi * np.cumsum(300 + 1400 * t / d) / SR) * 0.25
    e = np.minimum(t / 0.1, 1) * np.minimum((d - t) / 0.15, 1)
    return norm((x * wob + chirp) * e, 0.6)


def papier(d=0.9, n=9):
    out = np.zeros(int(d * SR))
    for k in range(n):
        st = rng.random() * (d - 0.12); ln = 0.04 + rng.random() * 0.1
        b = hp(noise(ln), 1800) * env(ln, 0.004, ln / 3) * (0.4 + rng.random() * 0.6)
        i = int(st * SR); out[i:i + len(b)] += b
    return norm(out, 0.7)


def schein():
    d = 0.4; t = t_(d); x = bp(noise(d), 1200, 6000)
    return norm(x * np.sin(np.pi * t / d) ** 1.5, 0.6)


def tick():
    d = 0.05; x = bp(noise(d), 800, 4000) * env(d, 0.0005, 0.006) + klang(d, [(1800, 1)], 0.01) * 0.4
    return norm(x, 0.7)


def tippen():
    out = np.zeros(int(0.9 * SR))
    for k in range(8):
        tk = tick() * (0.6 + 0.4 * rng.random()); i = int((0.05 + k * 0.1 + rng.random() * 0.02) * SR); out[i:i + len(tk)] += tk
    return norm(out, 0.6)


def kasse():
    out = np.zeros(int(1.4 * SR))
    ding = klang(1.2, [(2093, 1), (4186, .4), (6279, .15)], 0.35)
    slide = bp(noise(0.35), 300, 2500) * np.sin(np.pi * t_(0.35) / 0.35)
    thunk = lp(noise(0.08), 300) * env(0.08, 0.001, 0.02)
    out[:len(slide)] += slide * 0.5; i = int(0.33 * SR); out[i:i + len(thunk)] += thunk * 2
    i = int(0.05 * SR); out[i:i + len(ding)] += ding * 0.7
    return norm(out, 0.8)


def dreh():
    d = 0.35; t = t_(d); sw = bp(noise(d), 600, 5000) * np.sin(np.pi * t / d) ** 2
    out = np.zeros(int(0.5 * SR)); out[:len(sw)] += sw * 0.7; tk = tick(); i = int(0.33 * SR); out[i:i + len(tk)] += tk * 0.6
    return norm(out, 0.7)


def pop():
    d = 0.09; t = t_(d); f = 450 + 600 * t / d
    return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * env(d, 0.003, 0.03), 0.5)


def karton():
    d = 0.3; x = lp(noise(d), 260) * env(d, 0.002, 0.06) + bp(noise(d), 400, 2000) * env(d, 0.002, 0.03) * 0.3
    return norm(x, 0.8)


GERAEUSCHE = {
    'muenze_portemonnaie': muenze_portemonnaie, 'muenze_theke': muenze_theke, 'muenze_dreh': muenze_dreh,
    'zug': zug, 'schritt_stop': schritt_stop, 'rueckspulen': rueckspulen, 'papier': lambda: papier(),
    'papier_kurz': lambda: papier(0.3, 3), 'schein': schein, 'tick': tick, 'tippen': tippen, 'kasse': kasse,
    'dreh': dreh, 'pop': pop, 'karton': karton,
}
GRUNDPEGEL = 0.32   # ca. −10 dBFS Spitze: dezent unter den späteren Stimmen


def write(p, x):
    x = np.clip(x, -1, 1)
    st = np.stack([x, x], 1) if x.ndim == 1 else x
    with wave.open(str(p), 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((st * 32767).astype('<i2').tobytes())


def main():
    d = ROOT / 'audio/geraeusche'; d.mkdir(parents=True, exist_ok=True)
    klaenge = {}
    for n, f in GERAEUSCHE.items():
        klaenge[n] = f(); write(d / f'{n}.wav', klaenge[n] * 0.9)
    tl = json.loads((ROOT / 'daten/timeline.json').read_text())
    ev = json.loads((ROOT / 'daten/geraeusche.json').read_text())
    total = tl['TOTAL']; mix = np.zeros(int(total * SR) + SR)
    for e in ev:
        k = klaenge[e['name']] * e['gain'] * GRUNDPEGEL; i = int(e['t'] * SR)
        mix[i:i + len(k)] += k[:len(mix) - i]
    mix = mix[:int(round(total * SR))]
    write(ROOT / 'audio/geraeuschspur.wav', mix)
    print(len(ev), 'Ereignisse, Spitze', round(20 * np.log10(np.max(np.abs(mix)) + 1e-9), 1), 'dBFS')


if __name__ == '__main__':
    main()

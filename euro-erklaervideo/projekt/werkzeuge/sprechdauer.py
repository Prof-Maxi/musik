"""Schätzt die Sprechdauer jedes Beats bei ruhigem Vorlesen.

Modell: Silben (Zahlen werden wie gesprochen ausgeschrieben) / Sprechtempo
+ Atempausen an Satzzeichen. Kalibriert auf ruhiges, deutliches Vorlesen
(ca. 4,3 Silben/s, etwa 125–130 Wörter pro Minute).

Aufruf: python3 werkzeuge/sprechdauer.py [--tempo 4.1]
"""
import json, re, sys, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
TEMPO = 4.3
if "--tempo" in sys.argv:
    TEMPO = float(sys.argv[sys.argv.index("--tempo") + 1])

ZAHLEN = {
    "1998": "neunzehnhundertachtundneunzig", "1999": "neunzehnhundertneunundneunzig",
    "2002": "zweitausendzwei", "2026": "zweitausendsechsundzwanzig",
    "21": "einundzwanzig", "27": "siebenundzwanzig", "20": "zwanzig", "14": "vierzehn",
    "16": "sechzehn", "200": "zweihundert", "5,11": "fünf elf", "1.": "erste",
}

def silben(wort):
    w = wort.lower()
    w = re.sub(r"(eu|ei|ie|au|äu|aa|ee|oo)", "a", w)
    return max(1, len(re.findall(r"[aeiouäöüy]+", w)))

def dauer(text):
    t = text
    for z, s in sorted(ZAHLEN.items(), key=lambda x: -len(x[0])):
        t = t.replace(z, s)
    worte = re.findall(r"[A-Za-zÄÖÜäöüß\-]+", t)
    syl = sum(silben(x) for x in worte)
    pausen = 0.45 * len(re.findall(r"[.?!]", t)) + 0.25 * len(re.findall(r"[,:–]", t))
    return syl / TEMPO + pausen, syl

def main():
    skript = json.loads((ROOT / "daten/skript.json").read_text())
    gesamt = {}
    for b in skript["bloecke"]:
        summe = 0; woerter = 0
        print(f"\n{b['person']} – {b['thema']}")
        for beat in b["beats"]:
            d, syl = dauer(beat["text"])
            n = len(beat["text"].split())
            woerter += n; summe += d
            print(f"  {beat['cue']:10s} {n:3d} Wörter {syl:4d} Silben  {d:5.1f} s")
        summe += 0.5 * (len(b["beats"]) - 1)  # kurze Pause zwischen Beats
        gesamt[b["id"]] = (woerter, summe)
        print(f"  => {woerter} Wörter, geschätzt {summe:.1f} s")
    print("\nÜbersicht:", {k: f"{w} W / {d:.0f} s" for k, (w, d) in gesamt.items()})

if __name__ == "__main__":
    main()

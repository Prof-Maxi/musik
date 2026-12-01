"""Baut daten/timeline.js (und daten/skript.js) für die Animation.

Ohne Aufnahmen: Jeder Beat bekommt die geschätzte Sprechdauer (sprechdauer.py)
plus etwas Luft. Mit Aufnahmen: Liegt audio/aufnahmen/personN.wav vor, wird
der Block genau so lang wie die Aufnahme (wav, m4a, mp3, aac oder flac) (+ Vorlauf/Nachlauf). Die Beats
werden dann entweder aus daten/beats_aufnahme.json übernommen (Sekunden ab
Beginn der jeweiligen Aufnahme) oder proportional verteilt.

Aufruf: python3 werkzeuge/timeline.py
"""
import json, pathlib, subprocess, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "werkzeuge"))
from sprechdauer import dauer as schaetze  # noqa: E402

FPS = 30
INTRO = 10.6        # Cochem -> Reise -> Bäckerei -> Standbild
VORLAUF = 0.8       # Einsatzbild steht, bevor gesprochen wird
NACHLAUF = 1.6      # Schnittreserve am Blockende
LUFT = 0.45         # Atempause/Animationsluft pro Beat
SCHLUSS = 4.0       # Kassenbon nach dem letzten Satz
QUELLEN = 10.0


def wav_dauer(p):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                          "-of", "csv=p=0", str(p)], capture_output=True, text=True).stdout
    return float(out.strip())


def main():
    skript = json.loads((ROOT / "daten/skript.json").read_text())
    beats_auf = {}
    f = ROOT / "daten/beats_aufnahme.json"
    if f.exists():
        beats_auf = json.loads(f.read_text())
    seg = [{"id": "intro", "start": 0.0, "dauer": INTRO}]
    t = INTRO
    for i, b in enumerate(skript["bloecke"], 1):
        schaetz = [schaetze(x["text"])[0] + LUFT for x in b["beats"]]
        kandidaten = [ROOT / f"audio/aufnahmen/person{i}.{x}" for x in ("wav", "m4a", "mp3", "aac", "flac")]
        wav = next((k for k in kandidaten if k.exists()), None)
        audio = None
        if wav:
            audio = str(wav.relative_to(ROOT))
            sprech = wav_dauer(wav)
            manuell = beats_auf.get(b["id"])
            if manuell:
                starts = [float(manuell[x["cue"]]) for x in b["beats"]]
            else:
                faktor = sprech / sum(schaetz)
                starts, acc = [], 0.0
                for d in schaetz:
                    starts.append(acc); acc += d * faktor
            ends = starts[1:] + [sprech]
            dauern = [e - s for s, e in zip(starts, ends)]
        else:
            sprech = sum(schaetz)
            starts, acc = [], 0.0
            for d in schaetz:
                starts.append(acc); acc += d
            dauern = schaetz
        sprechstart = t + VORLAUF
        beats = []
        for k, (x, s, d) in enumerate(zip(b["beats"], starts, dauern)):
            bs = sprechstart + s
            bd = d
            if k == 0:            # erster Beat beginnt schon mit dem Vorlauf
                bs -= VORLAUF; bd += VORLAUF
            if k == len(b["beats"]) - 1:
                bd += NACHLAUF
            beats.append({"cue": x["cue"], "start": round(bs, 3), "dauer": round(bd, 3)})
        block = {"id": b["id"], "person": b["person"], "start": round(t, 3),
                 "dauer": round(VORLAUF + sprech + NACHLAUF, 3),
                 "sprechstart": round(sprechstart, 3), "sprechdauer": round(sprech, 3),
                 "audio": audio, "beats": beats}
        seg.append(block)
        t += block["dauer"]
    seg.append({"id": "schluss", "start": round(t, 3), "dauer": SCHLUSS}); t += SCHLUSS
    seg.append({"id": "quellen", "start": round(t, 3), "dauer": QUELLEN}); t += QUELLEN
    total = round(round(t * FPS) / FPS, 3)
    tl = {"fps": FPS, "breite": 1920, "hoehe": 1080, "TOTAL": total, "segmente": seg}
    (ROOT / "daten/timeline.json").write_text(json.dumps(tl, ensure_ascii=False, indent=1))
    (ROOT / "daten/timeline.js").write_text("window.TIMELINE = " + json.dumps(tl, ensure_ascii=False) + ";\n")
    (ROOT / "daten/skript.js").write_text("window.SKRIPT = " + json.dumps(skript, ensure_ascii=False) + ";\n")
    m = lambda s: f"{int(s // 60)}:{s % 60:04.1f}"
    for s in seg:
        extra = f"  Sprechen {m(s['sprechstart'])}–{m(s['sprechstart'] + s['sprechdauer'])}" if "sprechstart" in s else ""
        print(f"{s['id']:8s} {m(s['start'])} – {m(s['start'] + s['dauer'])}  ({s['dauer']:.1f} s){extra}"
              + ("  [Aufnahme]" if s.get("audio") else ""))
    print("Gesamt:", m(total))


if __name__ == "__main__":
    main()

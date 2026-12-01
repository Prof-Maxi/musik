"""Baut alle Ausgabedateien in einem Durchgang.

  python3 werkzeuge/bauen.py            Zeitleiste + Bild + Ton + MP4s + Sprecherblatt
  python3 werkzeuge/bauen.py --nur-ton  Bild nicht neu rendern (nur Ton/MP4 neu muxen)

Ergebnis (im Ordner euro-erklaervideo/):
  Mit-zwei-Euro-nach-Paris_1080p.mp4         Bild + dezente Geräusche (ohne Stimmen)
  Mit-zwei-Euro-nach-Paris_1080p_stumm.mp4   Bild, Tonspur komplett still (zum Live-Sprechen)
  Mit-zwei-Euro-nach-Paris_1080p_mit-Stimmen.mp4   nur, wenn audio/aufnahmen/person1–5.wav existieren
"""
import json, pathlib, subprocess, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT.parent
NAME = 'Mit-zwei-Euro-nach-Paris_1080p'


def run(*cmd):
    print('$', ' '.join(map(str, cmd))[:160]); subprocess.run(list(map(str, cmd)), check=True, cwd=ROOT)


def main():
    run(sys.executable, 'werkzeuge/timeline.py')
    video = ROOT / 'render/video_ohne_ton.mp4'
    if '--nur-ton' not in sys.argv:
        run('node', 'werkzeuge/render.js', video, '--worker', '4')
    run(sys.executable, 'werkzeuge/geraeusche.py')
    tl = json.loads((ROOT / 'daten/timeline.json').read_text())
    total = tl['TOTAL']
    sfx = ROOT / 'audio/geraeuschspur.wav'

    # 1) mit Geräuschen
    run('ffmpeg', '-y', '-v', 'error', '-i', video, '-i', sfx, '-map', '0:v', '-map', '1:a', '-c:v', 'copy',
        '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-t', total, '-movflags', '+faststart', OUT / f'{NAME}.mp4')
    # 2) stumm (stille Tonspur, damit jeder Player/Schnittprogramm sie problemlos öffnet)
    run('ffmpeg', '-y', '-v', 'error', '-i', video, '-f', 'lavfi', '-t', total, '-i', 'anullsrc=r=48000:cl=stereo',
        '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '128k', '-t', total, '-movflags', '+faststart', OUT / f'{NAME}_stumm.mp4')

    # 3) mit Stimmen, falls Aufnahmen vorhanden
    bl = [s for s in tl['segmente'] if s.get('audio')]
    vorschau = sfx
    if bl:
        inputs, filt = ['-i', sfx], []
        for k, s in enumerate(bl, 1):
            inputs += ['-i', ROOT / s['audio']]
            ms = int(round(s['sprechstart'] * 1000))
            filt.append(f'[{k}:a]aformat=sample_rates=48000:channel_layouts=stereo,loudnorm=I=-17:TP=-1.5:LRA=9,aresample=48000,adelay=delays={ms}:all=1[v{k}]')
        mixin = ''.join(f'[v{k}]' for k in range(1, len(bl) + 1))
        filt.append(f'{mixin}amix=inputs={len(bl)}:normalize=0[stimmen]')
        filt.append('[0:a]volume=0.6[g]')
        filt.append('[stimmen][g]amix=inputs=2:normalize=0:duration=longest[mix]')
        mix = ROOT / 'audio/mix_stimmen.wav'
        run('ffmpeg', '-y', '-v', 'error', *inputs, '-filter_complex', ';'.join(filt), '-map', '[mix]', '-ar', '48000', '-t', total, mix)
        run('ffmpeg', '-y', '-v', 'error', '-i', video, '-i', mix, '-map', '0:v', '-map', '1:a', '-c:v', 'copy',
            '-c:a', 'aac', '-b:a', '192k', '-t', total, '-movflags', '+faststart', OUT / f'{NAME}_mit-Stimmen.mp4')
        vorschau = mix
    # Ton für die Browser-Vorschau (film.html)
    run('ffmpeg', '-y', '-v', 'error', '-i', vorschau, '-c:a', 'flac', ROOT / 'audio/vorschau_mix.flac')
    # Geräuschspur verlustfrei und klein (FLAC) für Schnittprogramme
    run('ffmpeg', '-y', '-v', 'error', '-i', sfx, '-c:a', 'flac', ROOT / 'audio/geraeuschspur.flac')
    run(sys.executable, 'werkzeuge/sprecherblatt.py')
    print('fertig.')


if __name__ == '__main__':
    main()

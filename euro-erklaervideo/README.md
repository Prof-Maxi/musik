# Mit zwei Euro nach Paris
**Der Euro – von der D-Mark bis zur Klassenfahrt.** Animiertes Erklärvideo der Gruppe 2 (Klasse 10) zum Thema „Meilensteine der europäischen Integration“.

> Leitfrage: Warum ist es ein Meilenstein der europäischen Einigung, dass wir in Cochem und Paris mit derselben Münze bezahlen können?

## Die drei Ergebnisse

| Datei | Wofür |
|---|---|
| `Mit-zwei-Euro-nach-Paris_1080p.mp4` | Film zum Ansehen und Einsprechen: 1920 × 1080, 30 fps, H.264, mit dezenten Geräuschen, ohne Stimmen |
| `Mit-zwei-Euro-nach-Paris_1080p_stumm.mp4` | Dasselbe Bild mit komplett stiller Tonspur, zum Live-Sprechen im Unterricht |
| `Sprecherblatt.html` | Sprechertexte für Person 1–5 mit Zeitfenstern, Einsatzbildern, Regiehinweisen, geprüften Zahlen und Quellen. Am Handy oder iPad öffnen |
| `projekt/` | Das bearbeitbare Animationsprojekt (siehe unten) |

## Ablauf (Richtzeiten bei ruhigem Lesetempo)

| Zeit | Abschnitt | Was man sieht |
|---|---|---|
| 0:00 | Einstieg, ohne Text | Cochem (Mosel, Reichsburg): Die 2-€-Münze kommt ins Portemonnaie. Die Route nach Paris, die Bäckerei. Die Hand reicht die Münze über die Theke, und das Bild friert ein |
| 0:11 | **Person 1**: Eine Klassenfahrt vor dem Euro | Standbild, Rückspulen auf 1998, Straßenkarte und Reiseplan, D-Mark, Wechselstube, Schaufenster mit „20 F“, viele Währungen |
| 0:55 | **Person 2**: Erst auf dem Konto, dann in der Hand | Zeitleiste 1999 mit 11 Ländern. Links wird auf dem Kontoauszug in Euro gebucht, rechts liegt D-Mark. Sprung auf 2002: Die Kasse öffnet sich und zeigt Euro-Bargeld. Beide Bilder stehen nebeneinander |
| 1:37 | **Person 3**: Zehn Mark werden zu 5,11 Euro | Ball auf der Theke, das Preisschild dreht sich von 10,00 DM auf 5,11 €, Kurs 1,95583, Gedankenblase „Ist das jetzt viel?“ |
| 2:16 | **Person 4**: Vergleichen, bestellen, planen | Handy mit 14 € und 16 €. Der Reiseführer wandert in den Versandkarton. Bestellung, Rechnung und Überweisung laufen in Euro, Rechnung = Überweisung |
| 3:06 | **Person 5**: Was die Münze mit Einigung zu tun hat | Münze groß, Europakarte mit 21 Euro-Ländern, EZB, europäische und deutsche Münzseite. Zurück in die Bäckerei: Die Münze landet auf der Theke |
| 3:56 | Schluss | Kassenbon mit 1999 / 2002 / 2026 |
| 4:00 | Quellenkarte | bis 4:10 |

Die genauen Zeiten jedes Satzes stehen im Sprecherblatt.

## Projekt bearbeiten (`projekt/`)

```
projekt/
  film.html              Animation (im Browser öffnen = Vorschau mit Schieberegler, Leertaste = Play)
  src/grundlagen.js      Farben, Zeit- und Zeichenhelfer
  src/objekte.js         Münze (beide Seiten), Hand, Portemonnaie, Geldscheine, Cochem, Bäckerei, Karten
  src/szenen.js          die Szenen: Einstieg, Person 1–5, Schluss, Quellen, Geräusch-Zeitpunkte
  src/film.js            Ablauf, Überblendungen, Vorschau
  daten/skript.json      ★ Sprechertexte, Regiehinweise, Einsatzbilder (eine Quelle für Film und Sprecherblatt)
  daten/timeline.json    automatisch berechnete Zeiten (nicht von Hand ändern)
  daten/karten.js        Kartenpfade aus Natural Earth (erzeugt von werkzeuge/karten_bauen.js)
  assets/fonts/          Inter, Source Serif 4, DejaVu Sans Mono (freie Lizenzen)
  audio/geraeusche/      die einzelnen Geräusche (selbst synthetisiert, rechtefrei)
  audio/geraeuschspur.flac alle Geräusche als eigene Spur (verlustfrei), separat regelbar
  audio/aufnahmen/       ★ hier kommen eure fünf Aufnahmen hinein
  werkzeuge/             timeline.py, render.js, geraeusche.py, sprecherblatt.py, bauen.py …
```

**Neu bauen** (Node 18+, Playwright mit Chromium, ffmpeg, Python 3 mit numpy):
```
cd projekt
npm install                 # Kartendaten (world-atlas, d3-geo, topojson)
npm install playwright && npx playwright install chromium   # falls Playwright fehlt
python3 werkzeuge/bauen.py          # alles: Zeitleiste, Bild, Ton, MP4s, Sprecherblatt
python3 werkzeuge/bauen.py --nur-ton   # nur Ton neu, Bild bleibt
```

## Wo eure Aufnahmen hinkommen

Legt die fünf Dateien als `projekt/audio/aufnahmen/person1.wav` bis `person5.wav` ab (auch `.m4a`, `.mp3`, `.aac` und `.flac` gehen). Eine Datei pro Person mit dem ganzen Block. Danach `python3 werkzeuge/bauen.py` ausführen:

1. `timeline.py` misst jede Aufnahme. Der Block wird genau so lang wie eure Aufnahme, plus 0,8 s Vorlauf und 1,6 s Schnittreserve. Alle späteren Szenen rücken automatisch nach.
2. Die Beats (Bildwechsel) innerhalb eines Blocks werden proportional zu eurem Sprechtempo verteilt. Für exaktes Timing tragt ihr die Startsekunde jedes Satzes eurer Aufnahme in `daten/beats_aufnahme.json` ein, zum Beispiel:
   ```json
   { "p2": { "start": 0.0, "buchgeld": 9.4, "jahr2002": 24.1, "vergleich": 30.8 } }
   ```
3. Es entsteht zusätzlich `Mit-zwei-Euro-nach-Paris_1080p_mit-Stimmen.mp4`. Die Stimmen werden normalisiert, die Geräusche leiser gemischt.

Zahlen und Beschriftungen erscheinen an festen Anteilen ihres Satzes. Sie wandern deshalb mit, wenn ihr schneller oder langsamer sprecht.

## Fachliche Prüfung
- Abgleich mit dem Schulbuch, S. 333, „Gruppe 2 – Der Euro“, Auszug aus BMF „20 Jahre Euro: Eine erfolgreiche Währung“ vom 11.01.2019: 1999 zuerst elektronische Buchungen, 2002 Bargeld, „Der Wechsel von der D-Mark zum Euro fiel vielen nicht leicht“. Das alles kommt im Film vor. Die Buchangaben „19 Länder“ und „340 Millionen“ sind Stand 2019 und wurden durch den Stand 2026 ersetzt. Grenzen, Schengen und Binnenmarkt gehören zu Gruppe 1 und 3 und bleiben bewusst draußen.
- 1. 1. 1999: Euro als Buchgeld in 11 EU-Ländern. 1. 1. 2002: Scheine und Münzen (EZB).
- 1 € = 1,95583 DM (VO (EG) Nr. 2866/98). 10 DM = 5,1129 € ≈ **5,11 €**.
- 1998: 1 DM ≈ 3,35 F (aus den festen Kursen 6,55957 / 1,95583). 20 F ≈ 6 DM.
- Euroraum seit 1. 1. 2026: **21 von 27 EU-Ländern**, zuletzt Bulgarien (EZB-Pressemitteilung „Bulgarien führt den Euro ein“). Die Angabe aus dem Buch (19 Länder, 2019) ist veraltet und kommt im Film nicht vor.
- Europakarte: Natural Earth 1:50 Mio. Alle 21 Euro-Länder und die 6 EU-Länder ohne Euro sind per ISO-Code eingefärbt und automatisch geprüft (`werkzeuge/karten_bauen.js`). Der Nordteil Zyperns bleibt grau, weil der Euro dort im Alltag nicht gilt.
- Münze: 2 € mit silberfarbenem Kern und goldfarbenem Ring. Gemeinsame Seite seit 2007 mit Europakarte, großer „2“, „EURO“ und Linien mit Sternen. Deutsche Seite mit Bundesadler, 12 Sternen, Jahr und Prägezeichen „A“. Beide sind vereinfacht gezeichnet.
- Beispielpreise (20 F, 14 €/16 €, 200 €, Kassenbeträge) sind ausgedacht und im Film als Beispiel gekennzeichnet.

## Rechte
Grafik, Animation und Geräusche sind selbst erstellt. Kartendaten: Natural Earth, gemeinfrei. Schriften: SIL Open Font License (Inter, Source Serif 4) und Bitstream Vera/DejaVu.

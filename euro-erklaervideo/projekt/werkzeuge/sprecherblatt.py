"""Erzeugt das Sprecherblatt (HTML, fürs Handy/iPad) aus skript.json + timeline.json.

Aufruf: python3 werkzeuge/sprecherblatt.py   ->  euro-erklaervideo/Sprecherblatt.html
"""
import html, json, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT.parent / 'Sprecherblatt.html'

QUELLEN = [
    ('Schulbuch, S. 332–333, Methode „Erklärvideos zu den Meilensteinen der europäischen Integration“, Gruppe 2 „Der Euro“ (S. 333)', None, 'Ausgangsmaterial des Arbeitsauftrags. Der Buchtext stammt aus: Bundesministerium der Finanzen, „20 Jahre Euro: Eine erfolgreiche Währung“, 11.01.2019. Die Zahlen dort („19 Länder“, „340 Millionen“) sind Stand 2019 und kommen im Film nicht vor. Der QR-Code auf dem Foto ist nicht lesbar.'),
    ('Bundesministerium der Finanzen: 20 Jahre Euro – Eine erfolgreiche Währung (11.01.2019)', 'https://www.bundesfinanzministerium.de/Content/DE/Standardartikel/Themen/Europa/Euro/bedeutung-des-euro.html', 'Quelle des Schulbuchtextes. Der Link führt zur Themenseite „Bedeutung des Euro“ des BMF; den Originalartikel findet man dort unter Europa/Euro.'),
    ('Rat der EU: Beitritt zum Euro-Raum', 'https://www.consilium.europa.eu/de/policies/join-the-euro-area/', 'Wie ein Land den Euro einführt; Beschluss zu Bulgarien vom 8. Juli 2025.'),
    ('EZB: Bulgarien führt den Euro ein (Pressemitteilung, 1. Januar 2026)', 'https://www.ecb.europa.eu/press/pr/date/2026/html/ecb.pr260101~c830245e42.de.html', 'Bulgarien ist seit 1. Januar 2026 im Euroraum; damit nutzen 21 EU-Staaten den Euro.'),
    ('EZB: Einführung des Euro', 'https://www.ecb.europa.eu/euro/intro/html/index.de.html', '1. Januar 1999 Buchgeld, 1. Januar 2002 Bargeld.'),
    ('EZB: Euro-Bargeldumstellung 2002', 'https://www.ecb.europa.eu/euro/changeover/2002/html/index.de.html', 'Scheine und Münzen ab 1. Januar 2002; ab 1. März 2002 alleiniges Bargeld.'),
    ('Verordnung (EG) Nr. 2866/98 des Rates vom 31. Dezember 1998 (Umrechnungskurse)', 'https://eur-lex.europa.eu/eli/reg/1998/2866/oj', '1 Euro = 1,95583 DM; 1 Euro = 6,55957 französische Franc.'),
    ('Deutsche Bundesbank: Euro-Münzen Deutschland', 'https://www.bundesbank.de/de/aufgaben/bargeld/euro-muenzen/regulaere-umlaufmuenzen/deutschland-599308', 'Deutsche 1- und 2-Euro-Münze: Bundesadler, Kranz aus zwölf Sternen, Prägezeichen A, D, F, G, J.'),
    ('EZB: Die 2-Euro-Münze', 'https://www.ecb.europa.eu/euro/coins/2euro/html/index.de.html', 'Gemeinsame Seite mit Europakarte (seit 2007), Entwurf Luc Luycx.'),
    ('Natural Earth (Kartengrundlage, gemeinfrei)', 'https://www.naturalearthdata.com/', 'Ländergrenzen 1:50 Mio. für Routen- und Europakarte.'),
]

FAKTEN = [
    ('Start als Buchgeld', '1. Januar 1999, 11 EU-Länder', 'EZB'),
    ('Scheine und Münzen', '1. Januar 2002', 'EZB'),
    ('Fester Kurs D-Mark', '1 € = 1,95583 DM', 'VO 2866/98'),
    ('10 DM in Euro', '10 : 1,95583 = 5,1129 ≈ 5,11 €', 'Rechnung'),
    ('20 Franc in D-Mark (1998)', '20 : 3,35 ≈ 5,97 ≈ 6 DM', 'aus VO 2866/98: 6,55957 : 1,95583 = 3,354'),
    ('Euroraum heute', '21 von 27 EU-Ländern, zuletzt Bulgarien am 1. Januar 2026', 'EZB, Rat der EU'),
    ('EU-Länder ohne Euro', 'Dänemark, Polen, Rumänien, Schweden, Tschechien, Ungarn', 'Rat der EU'),
]

EXTRA = [
    ('Wer hat das beschlossen?', 'Die Wirtschafts- und Währungsunion wurde 1992 im Vertrag von Maastricht vereinbart. Wirtschafts- und Währungsunion heißt: Die Länder stimmen ihre Wirtschaftspolitik ab, und wer die Bedingungen erfüllt, bekommt eine gemeinsame Währung.'),
    ('Warum elf und nicht zwölf?', 'Griechenland kam 2001 als zwölftes Land dazu. Beim Bargeld 2002 waren also schon zwölf Länder dabei.'),
    ('Wie lange ging noch D-Mark?', 'In Geschäften wurde die D-Mark noch bis Ende Februar 2002 angenommen. Bei der Bundesbank kann man D-Mark bis heute unbefristet in Euro umtauschen.'),
    ('Witziger Zufall', 'Auch beim bulgarischen Lew lautet der feste Kurs 1 € = 1,95583 Lew, genau wie bei der D-Mark. Der Lew war früher an die D-Mark gekoppelt.'),
    ('Die Münze genauer', 'Bei der 2-Euro-Münze ist der Kern silberfarben und der Ring goldfarben. Auf dem Rand der deutschen Münze steht „Einigkeit und Recht und Freiheit“. Im Film ist die Münze vereinfacht gezeichnet.'),
]


def mmss(s):
    s = max(0, s); return f'{int(s // 60)}:{int(round(s % 60)):02d}' if round(s % 60) < 60 else f'{int(s // 60) + 1}:00'


def e(s): return html.escape(s, quote=True)


def main():
    sk = json.loads((ROOT / 'daten/skript.json').read_text())
    tl = json.loads((ROOT / 'daten/timeline.json').read_text())
    seg = {s['id']: s for s in tl['segmente']}
    total = tl['TOTAL']
    farben = {'intro': '#8C96AA', 'p1': '#E4572E', 'p2': '#D6AE52', 'p3': '#3E7CB1', 'p4': '#5E9C6A', 'p5': '#9B6BB0', 'schluss': '#8C96AA', 'quellen': '#5A6378'}
    namen = {'intro': 'Einstieg ohne Text', 'schluss': 'Kassenbon', 'quellen': 'Quellen'}
    band = ''.join(
        f'<a class="seg" href="#{s["id"]}" style="flex:{s["dauer"]:.2f};background:{farben[s["id"]]}" title="{e(namen.get(s["id"], s.get("person", "")))}">'
        f'<span>{e(s.get("person", "").replace("Person ", "P") or "")}</span></a>' for s in tl['segmente'])
    ticks = ''.join(f'<span style="left:{m * 60 / total * 100:.2f}%">{m}:00</span>' for m in range(0, int(total // 60) + 1))

    karten = []
    bl = sk['bloecke']
    for i, b in enumerate(bl):
        s = seg[b['id']]
        nxt = bl[i + 1]['einsatzbild'] if i + 1 < len(bl) else 'Der Kassenbon schiebt sich ins Bild – danach kommt die Quellenkarte.'
        worte = sum(len(re.findall(r'[\wÄÖÜäöüß\-,]+', x['text'])) for x in b['beats'])
        beats = []
        for k, x in enumerate(b['beats']):
            bt = s['beats'][k]
            beats.append(f'<div class="beat"><div class="bz">{mmss(bt["start"] if k else s["sprechstart"])}</div>'
                         f'<div class="bt"><p class="regie">[{e(x["regie"])}]</p><p class="sprech">{e(x["text"])}</p></div></div>')
        karten.append(f'''
<section class="person" id="{b['id']}" style="--pf:{farben[b['id']]}">
  <header class="ph">
    <h2><span class="nr">{i + 1}</span>{e(b['person'])} <small>{e(b['thema'])}</small></h2>
    <p class="fenster"><b>{mmss(s['sprechstart'])} – {mmss(s['sprechstart'] + s['sprechdauer'])}</b> · ca. {round(s['sprechdauer'])} s · {worte} Wörter</p>
  </header>
  <p class="einsatz"><b>Dein Einsatz:</b> {e(b['einsatzbild'])}</p>
  {''.join(beats)}
  <p class="ende"><b>Danach:</b> {e(nxt)}</p>
</section>''')

    fakten = ''.join(f'<tr><td>{e(a)}</td><td>{e(b)}</td><td>{e(c)}</td></tr>' for a, b, c in FAKTEN)
    extra = ''.join(f'<details><summary>{e(a)}</summary><p>{e(b)}</p></details>' for a, b in EXTRA)
    quellen = ''.join(f'<li><b>{e(t)}</b><br>' + (f'<a href="{e(u)}">{e(u)}</a><br>' if u else '') + f'<span>{e(n)}</span></li>' for t, u, n in QUELLEN)
    aufnahme = ''.join(f'<li><code>projekt/audio/aufnahmen/person{i}.wav</code> – {e(b["person"])}, {mmss(seg[b["id"]]["sprechstart"])}–{mmss(seg[b["id"]]["sprechstart"] + seg[b["id"]]["sprechdauer"])}</li>' for i, b in enumerate(bl, 1))

    doc = f'''<!doctype html>
<html lang="de"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="claude:viewport-fit-sides" content="cover">
<title>Sprecherblatt Euro-Video</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;800&family=Source+Serif+4:wght@400;600&display=swap" rel="stylesheet">
<style>
/* VOICE everyday: ein Sprechzettel für fünf Zehntklässler
   IDEA die Sprechkarte aus dem Tonstudio, im Look des Films (Tintenblau, Papier, Messing)
   PICTURE das Zeitband des ganzen Films, maßstäblich, jede Person in ihrer Farbe
   COLOUR Papierweiß-Grund, Tintenblau-Schrift, Messing und Orange als Marker
   TYPE Inter für Zeiten und Hinweise, Source Serif 4 groß für den Sprechtext
   LAYOUT Titel und Zeitband oben, darunter fünf Karten untereinander; auf dem Handy dasselbe, einspaltig */
:root{{color-scheme:light dark;--bg:light-dark(#F5EFE2,#0F1830);--card:light-dark(#FFFDF7,#18244A);--ink:light-dark(#14213D,#F1EBDD);--mute:light-dark(#5B6680,#A9B2C8);--line:light-dark(#DDD3BE,#2C3A63);--acc:#E4572E;--brass:#B48A2E}}
:root[data-theme=light]{{color-scheme:light}}:root[data-theme=dark]{{color-scheme:dark}}
*{{box-sizing:border-box;min-width:0}}
body{{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 Inter,system-ui,sans-serif;overflow-x:clip}}
.wrap{{max-width:860px;margin:0 auto;padding-block:28px 64px;padding-left:max(5vw,16px,env(safe-area-inset-left,0px));padding-right:max(5vw,16px,env(safe-area-inset-right,0px))}}
h1{{font-size:clamp(32px,6vw,46px);line-height:1.05;letter-spacing:-.02em;margin:0 0 8px}}
.lead{{font-size:17px;margin:0 0 6px}}
.leit{{font-family:"Source Serif 4",Georgia,serif;font-size:19px;font-style:italic;margin:14px 0 22px;padding-left:14px;border-left:4px solid var(--brass)}}
.band{{display:flex;height:58px;border-radius:12px;overflow:hidden;gap:2px}}
.seg{{display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800;font-size:15px;text-decoration:none}}
.ticks{{position:relative;height:22px;font-size:13px;color:var(--mute);margin-top:4px}}
.ticks span{{position:absolute;transform:translateX(-50%)}}.ticks span:first-child{{transform:none}}
.nav{{display:flex;flex-wrap:wrap;gap:8px;margin:18px 0 8px}}
.nav a{{padding:10px 16px;border-radius:999px;background:var(--card);border:1px solid var(--line);color:var(--ink);text-decoration:none;font-weight:600;white-space:nowrap}}
.hinweis{{color:var(--mute);font-size:15px;margin:8px 0 0}}
.person{{background:var(--card);border:1px solid var(--line);border-top:8px solid var(--pf);border-radius:16px;padding:20px clamp(16px,4vw,28px);margin-top:28px;scroll-margin-top:12px}}
.ph h2{{margin:0;font-size:26px;line-height:1.15;display:flex;flex-wrap:wrap;align-items:baseline;gap:6px 12px}}
.ph h2 small{{font-size:17px;font-weight:600;color:var(--mute)}}
.nr{{display:inline-grid;place-items:center;width:38px;height:38px;border-radius:50%;background:var(--pf);color:#fff;font-size:20px;align-self:center}}
.fenster{{margin:10px 0 0;font-size:17px}}.fenster b{{font-size:20px;white-space:nowrap}}
.einsatz,.ende{{margin:14px 0;padding:12px 14px;border-radius:10px;background:color-mix(in srgb,var(--pf) 14%,transparent);font-size:16px}}
.ende{{background:transparent;border:1px dashed var(--line);color:var(--mute)}}
.beat{{display:grid;grid-template-columns:52px minmax(0,1fr);gap:10px;padding:12px 0;border-top:1px solid var(--line)}}
.bz{{font-weight:800;color:var(--mute);font-size:15px;padding-top:4px;white-space:nowrap}}
.regie{{margin:0 0 6px;font-size:15px;color:var(--mute)}}
.sprech{{margin:0;font-family:"Source Serif 4",Georgia,serif;font-size:clamp(21px,3.2vw,25px);line-height:1.5}}
h3{{font-size:24px;margin:44px 0 10px}}
.scroll{{overflow-x:auto}}
table{{border-collapse:collapse;width:100%;font-size:15px}}th,td{{text-align:left;padding:8px 10px;border-bottom:1px solid var(--line);vertical-align:top}}th{{font-weight:800}}
details{{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px 16px;margin:8px 0}}summary{{font-weight:600;cursor:pointer}}
ol.q{{padding-left:20px}}ol.q li{{margin:0 0 14px}}ol.q a{{overflow-wrap:anywhere;color:var(--acc)}}ol.q span{{color:var(--mute);font-size:15px}}
ul.a li{{margin:6px 0}}code{{font-size:14px;overflow-wrap:anywhere}}
@media(max-width:600px){{.beat{{grid-template-columns:1fr;gap:2px}}.band{{height:46px}}.seg span{{font-size:13px}}table{{font-size:13px}}th,td{{padding:6px 4px}}}}
</style></head><body><div class="wrap">
<h1>Sprecherblatt: {e(sk['titel'])}</h1>
<p class="lead">{e(sk['untertitel'])} · Gruppe 2 · Film {mmss(total)} min · ein Aufnahmeblock pro Person</p>
<p class="leit">{e(sk['leitfrage'])}</p>
<nav class="band" aria-label="Zeitleiste des Films">{band}</nav>
<div class="ticks">{ticks}</div>
<div class="nav">{''.join(f'<a href="#{b["id"]}">{e(b["person"])}</a>' for b in bl)}<a href="#quellen">Quellen</a></div>
<p class="hinweis">Gesprochen wird nur der große Text. In [eckigen Klammern] steht, was gerade im Bild passiert. Die Zeiten sind Schätzungen bei ruhigem Lesetempo; eure Aufnahmen dürfen ein paar Sekunden abweichen, die Animation wird danach angepasst.</p>
{''.join(karten)}
<h3 id="aufnahme">Aufnehmen und abgeben</h3>
<ul class="a">
<li>Jede Person nimmt ihren Block in <b>einer</b> Datei auf, mit einer Sekunde Stille am Anfang und am Ende.</li>
<li>Ruhiger Raum, Handy etwa 20 cm vor dem Mund, nicht direkt hineinpusten. Lieber langsam und mit Pausen an den Punkten.</li>
<li>Wenn ihr euch versprecht: kurz Pause, den ganzen Satz neu sprechen. Den Fehler schneiden wir raus.</li>
<li>Formate: WAV, M4A oder MP3 gehen. Dateinamen:</li>
</ul>
<ul class="a">{aufnahme}</ul>
<p class="hinweis">Zum Live-Sprechen im Unterricht gibt es die stumme Fassung des Films (<code>…_stumm.mp4</code>). Wer startet, sieht seinen Einsatz am Einsatzbild.</p>
<h3>Geprüfte Zahlen</h3>
<div class="scroll"><table><thead><tr><th>Was</th><th>Wert im Film</th><th>Quelle</th></tr></thead><tbody>{fakten}</tbody></table></div>
<p class="hinweis">Ausgedachte Beispiele, im Film gekennzeichnet: 20 F für die Schneekugel, 14 € und 16 € für den Reiseführer, 200 € Rechnung, Kassenbeträge.</p>
<h3>Falls die Klasse nachfragt</h3>
{extra}
<h3 id="quellen">Quellen mit Links</h3>
<ol class="q">{quellen}</ol>
<p class="hinweis">Stand der Angaben: Dezember 2026.</p>
</div></body></html>
'''
    OUT.write_text(doc)
    print('Sprecherblatt:', OUT)


if __name__ == '__main__':
    main()

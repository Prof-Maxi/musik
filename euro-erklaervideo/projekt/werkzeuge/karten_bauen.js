// Erzeugt daten/karten.js aus Natural Earth (Paket world-atlas 2.0.2, 1:50 Mio.).
// Alle Pfade sind fertig projiziert (Pixelkoordinaten im jeweiligen Rahmen).
// Aufruf: node werkzeuge/karten_bauen.js
const fs = require('fs'), path = require('path');
const topo = require('topojson-client');
const d3 = require('d3-geo');
const world = require('world-atlas/countries-50m.json');
const land = require('world-atlas/land-50m.json');

const countries = topo.feature(world, world.objects.countries).features;
const landF = topo.feature(land, land.objects.land);
const r = (x) => Math.round(x * 10) / 10;

// Euroraum, Stand 1. Januar 2026 (21 Staaten), ISO-3166-numerisch
const EURO = {
  '040': 'Österreich', '056': 'Belgien', '100': 'Bulgarien', '191': 'Kroatien', '196': 'Zypern',
  '233': 'Estland', '246': 'Finnland', '250': 'Frankreich', '276': 'Deutschland', '300': 'Griechenland',
  '372': 'Irland', '380': 'Italien', '428': 'Lettland', '440': 'Litauen', '442': 'Luxemburg',
  '470': 'Malta', '528': 'Niederlande', '620': 'Portugal', '703': 'Slowakei', '705': 'Slowenien', '724': 'Spanien'
};
// EU-Mitglieder ohne Euro (6)
const EU_OHNE = { '203': 'Tschechien', '208': 'Dänemark', '348': 'Ungarn', '616': 'Polen', '642': 'Rumänien', '752': 'Schweden' };

function pathsFor(projection, filter) {
  const gp = d3.geoPath(projection).digits(1);
  const out = [];
  for (const f of countries) {
    if (filter && !filter(f)) continue;
    const d = gp(f);
    if (!d) continue;
    out.push({ id: f.id || null, name: f.properties.name, d });
  }
  return out;
}

function frame(lon0, lon1, lat0, lat1) {
  const pts = [];
  for (let i = 0; i <= 20; i++) {
    const lo = lon0 + (lon1 - lon0) * i / 20, la = lat0 + (lat1 - lat0) * i / 20;
    pts.push([lo, lat0], [lo, lat1], [lon0, la], [lon1, la]);
  }
  return { type: 'MultiPoint', coordinates: pts };
}

const ORTE = { Cochem: [7.1667, 50.1469], Paris: [2.3522, 48.8566], Frankfurt: [8.6821, 50.1109] };

// 1) Routenkarte Cochem – Paris (Rahmen 1300 × 820)
const W1 = 1300, H1 = 820;
const pr1 = d3.geoConicConformal().parallels([47, 51]).rotate([-5, 0])
  .fitExtent([[0, 0], [W1, H1]], frame(-0.6, 10.6, 46.6, 52.4))
  .clipExtent([[0, 0], [W1, H1]]);
const route = {
  w: W1, h: H1,
  laender: pathsFor(pr1, (f) => ['250', '276', '056', '442', '528', '756', '040', '380', '826', '208', '203'].includes(f.id)).map((x) => ({ ...x, de: { '250': 'Frankreich', '276': 'Deutschland', '056': 'Belgien', '442': 'Lux.', '528': 'Niederlande', '756': 'Schweiz' }[x.id] || null })),
  land: d3.geoPath(pr1).digits(1)(landF),
  orte: Object.fromEntries(Object.entries(ORTE).map(([k, v]) => [k, pr1(v).map(r)])),
  labelpos: {
    Frankreich: pr1([2.0, 47.6]).map(r), Deutschland: pr1([9.3, 51.3]).map(r),
    Belgien: pr1([4.6, 50.55]).map(r), Niederlande: pr1([5.6, 52.2]).map(r)
  }
};

// 2) Europakarte Euroraum (Rahmen 1240 × 980), flächentreu (wie ETRS89-LAEA)
const W2 = 1240, H2 = 980;
const pr2 = d3.geoAzimuthalEqualArea().rotate([-12, -52])
  .fitExtent([[0, 0], [W2, H2]], frame(-11, 33, 34.5, 70.5))
  .clipExtent([[0, 0], [W2, H2]]);
const europa = {
  w: W2, h: H2,
  laender: pathsFor(pr2).map((x) => ({
    ...x, typ: EURO[x.id] ? 'euro' : EU_OHNE[x.id] ? 'eu' : 'andere', de: EURO[x.id] || EU_OHNE[x.id] || null
  })).filter((x) => x.d.length > 0),
  orte: Object.fromEntries(Object.entries(ORTE).map(([k, v]) => [k, pr2(v).map(r)])),
  bulgarien: pr2([25.3, 42.7]).map(r),
  anzahl: { euro: Object.keys(EURO).length, eu_ohne: Object.keys(EU_OHNE).length }
};
// Kontrolle: alle 21 Euro-Länder und 6 EU-Länder gefunden?
for (const [ids, label] of [[EURO, 'Euro'], [EU_OHNE, 'EU ohne Euro']]) {
  const found = Object.keys(ids).filter((id) => europa.laender.some((l) => l.id === id));
  console.log(label, found.length, 'von', Object.keys(ids).length, Object.keys(ids).filter((i) => !found.includes(i)));
}

// 3) Europa-Silhouette für die gemeinsame Seite der Münze (ohne Island, bis Bosporus)
const pr3 = d3.geoAzimuthalEqualArea().rotate([-14, -52])
  .fitExtent([[0, 0], [400, 400]], frame(-10, 32, 35, 71))
  .clipExtent([[0, 0], [400, 400]]);
const ohneIsland = { type: 'FeatureCollection', features: countries.filter((f) => f.id !== '352' && f.id !== '304') };
const muenze = { w: 400, h: 400, land: d3.geoPath(pr3).digits(1)(ohneIsland) };

const out = 'window.KARTEN = ' + JSON.stringify({ route, europa, muenze,
  quelle: 'Natural Earth 1:50 Mio. (Public Domain) über world-atlas 2.0.2' }) + ';\n';
fs.writeFileSync(path.join(__dirname, '..', 'daten', 'karten.js'), out);
console.log('karten.js', (out.length / 1024).toFixed(0), 'KB', 'Cochem', route.orte.Cochem, 'Paris', route.orte.Paris);

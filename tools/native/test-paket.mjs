#!/usr/bin/env node
// Probe „gleiche Dateien nur einmal“ (0.9.70): das zusammengelegte Paket gegen dasselbe Paket ohne Zusammenlegen. Jeder Pfad muss über die Umleitung denselben Inhalt liefern.
//   node tools/native/test-paket.mjs             Web-Paket (ohne die App-Seite von Private Brain; geht ohne Netz)
//   node tools/native/test-paket.mjs --android   das Paket der APK, nach „npm run sync:android“ (nimmt www/ und .cache/privat-brain-pro-www)
//   node tools/native/test-paket.mjs --apk <datei>   nur die Größe der APK gegen die Grenze
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { bauen, WURZEL } from './web-paket.mjs';
import { AB, alleDateien, istFest, LISTE, listeLesen, summe } from './gleiche-dateien.mjs';

/** Die APK 0.9.69 hatte 322,6 MB. Ziel sind unter 160; die Grenze lässt Luft für den nächsten Stand von Private Brain (HS-WPP 25.12.2026). */
export const APK_GRENZE = 170_000_000;
let gruen = 0, rot = 0; const soll = (n, b, m = '') => { if (b) { gruen++; console.log('  ✓ ' + n); } else { rot++; console.log('  ✗ ROT: ' + n + (m ? ' – ' + String(m).slice(0, 600) : '')); } };
const ende = () => { console.log(`Paket: ${gruen} grün · ${rot} ROT`); process.exit(rot ? 1 : 0); };
const apk = process.argv.indexOf('--apk');
if (apk > 0) { const n = statSync(process.argv[apk + 1]).size; soll(`APK ${(n / 1e6).toFixed(1)} MB, höchstens ${APK_GRENZE / 1e6}`, n <= APK_GRENZE); soll('Gegenprobe: 0.9.69 wäre zu groß', 322_599_163 > APK_GRENZE); ende(); }

const android = process.argv.includes('--android'), tmp = mkdtempSync(join(tmpdir(), 'pa-paket-'));
try {
  const brain = join(WURZEL, '.cache/privat-brain-pro-www'); if (android && !(existsSync(brain) && existsSync(join(WURZEL, 'www', LISTE)))) throw new Error('erst npm run sync:android');
  const voll = bauen(join(tmp, 'voll'), { android, brain: android ? brain : null, zusammen: false }), knapp = android ? join(WURZEL, 'www') : bauen(join(tmp, 'knapp'), { zusammen: true });
  const alles = alleDateien(voll), da = new Set(alleDateien(knapp)), liste = listeLesen(readFileSync(join(knapp, LISTE), 'utf8')), statt = new Map(liste.map((x) => [x.weg, x.da])), summen = new Map(alles.map((p) => [p, summe(join(voll, p))]));
  const pruefen = (umleitung) => alles.filter((p) => { const z = umleitung.get(p) || p; return !(da.has(z) && summe(join(knapp, z)) === summen.get(p)); });
  soll(`Jeder der ${alles.length} Pfade liefert denselben Inhalt wie vorher, ${liste.length} davon über die Umleitung`, liste.length > 50 && !pruefen(statt).length, pruefen(statt).slice(0, 5).join(', '));
  soll('Summe und Größe in der Liste stimmen, kein ausgelassener Pfad liegt noch im Paket, kein Ziel ist selbst ausgelassen', liste.every((x) => summen.get(x.weg) === x.sha256 && statSync(join(voll, x.weg)).size === x.bytes && !da.has(x.weg) && da.has(x.da) && !statt.has(x.da)));
  soll('Nichts ist dazugekommen außer der Liste', [...da].filter((p) => !summen.has(p)).join() === LISTE, [...da].filter((p) => !summen.has(p)).join());
  soll('Was Java selbst öffnet, liegt an seinem Platz', alles.filter(istFest).every((p) => da.has(p)));
  { const je = new Map(); for (const p of da) if (statSync(join(knapp, p)).size >= AB && !istFest(p)) je.set(summen.get(p), [...(je.get(summen.get(p)) || []), p]); const d = [...je.values()].filter((l) => l.length > 1); soll(`Keine doppelte Datei ab ${AB / 1000} kB mehr`, !d.length, JSON.stringify(d.slice(0, 3))); }
  soll('Gegenprobe: ohne Umleitung fehlen genau die ausgelassenen Pfade', pruefen(new Map()).length === liste.length);
  { const falsch = new Map(statt), [a, b] = [liste[0], liste.find((x) => x.sha256 !== liste[0].sha256)]; falsch.set(a.weg, b.da); soll('Gegenprobe: ein falsches Ziel fällt auf', pruefen(falsch).join() === a.weg); }
  // Java: jede Stelle, die selbst aus dem Paket liest, muss in FEST stehen. Neue Stellen kommen mit einem Klon herein – dann hier prüfen und FEST ergänzen.
  const java = (o) => existsSync(o) ? readdirSync(o, { recursive: true }).map(String).filter((n) => n.endsWith('.java')).map((n) => join(o, n)) : [];
  const BEKANNT = [/open\("public\/native\/" \+ name\)/, /open\(PINS\)/, /assets\.open\(ASSET_DIR \+ name\)/, /paket\.open\(LISTE\)/], quellen = [join(WURZEL, 'android/app/src/main/java'), ...['familienakte', 'privat-brain-pro', 'datei-organizer'].map((k) => join(WURZEL, 'klone', k, 'android/app/src/main/java'))].flatMap(java);
  const lesen = (texte) => texte.flatMap(([n, t]) => { if (!/AssetManager|getAssets\(\)|android_asset/.test(t)) return []; return t.split('\n').filter((z) => /(?:getAssets\(\)|[aA]ssets|paket|\bam)\s*\.\s*open(?:Fd|NonAssetFd)?\(|android_asset/.test(z) && !BEKANNT.some((r) => r.test(z))).map((z) => n + ': ' + z.trim()); }), texte = quellen.map((n) => [n, readFileSync(n, 'utf8')]);
  soll(`Java: alle direkten Zugriffe aufs Paket sind bekannt (${quellen.length} Dateien)`, quellen.length > 50 && !lesen(texte).length, lesen(texte).join(' | '));
  soll('Java: Gegenprobe – ein neuer Zugriff fällt auf', lesen([['Neu.java', 'import android.content.res.AssetManager;\n x = getAssets().open("public/klone/neu.bin");']]).length === 1);
  { const pins = texte.flatMap(([, t]) => [...t.matchAll(/(?:PINS|ASSET_DIR|LISTE)\s*=\s*"public\/([^"]+)"/g)].map((m) => m[1])).filter((p) => p !== LISTE); soll('Java: die Pfade dieser Stellen stehen alle in FEST', pins.length >= 5 && pins.every((p) => istFest(p.endsWith('/') ? p + 'x' : p)), pins.join()); }
  const main = readFileSync(join(WURZEL, 'android/app/src/main/java/de/familyprojekt/privateakte/MainActivity.java'), 'utf8'), an = (t) => { const i = t.indexOf('bridgeBuilder.setRouteProcessor(GleicheDateien.ausPaket(getAssets()));'), j = t.indexOf('super.onCreate(state);'); return i > 0 && j > i; };
  soll('Hülle: die Umleitung steht vor dem Aufbau der Brücke', an(main) && !an(main.replace('bridgeBuilder.setRouteProcessor', '// ')));
} finally { rmSync(tmp, { recursive: true, force: true }); }
ende();

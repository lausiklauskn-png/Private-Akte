// Gegenprobe als gewöhnlicher Schritt (HS5 22.12.2026): startet eine Probe mit eingebautem Fehler und erwartet, dass sie ihn merkt.
//   node tests/gegenprobe.mjs <probe> [Nummer …]     z. B. node tests/gegenprobe.mjs pdf-rein-0960 1 2 3 4 5   (je Nummer ein Lauf mit GEGEN=<Nummer>)
//   ohne Nummer: ein Lauf ohne GEGEN – für einen Fehler, der von Hand eingebaut ist
// Code 0 = die Probe wurde jedes Mal rot, wie sie soll. Code 1 = Fehler: sie blieb grün oder ist abgebrochen, statt etwas Falsches zu finden.
// Die Proben selbst kennen nur eine Bedeutung: Code 1 = etwas ist rot.
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const [name, ...nummern] = process.argv.slice(2), datei = ['.cjs', '.mjs'].map((e) => fileURLToPath(new URL(`./${name}${e}`, import.meta.url))).find((d) => existsSync(d));
if (!name || !datei) { console.error('🔴 Aufruf: node tests/gegenprobe.mjs <probe> [Nummer …]'); process.exit(1); }
let falsch = 0;
for (const n of nummern.length ? nummern : ['']) {
  const r = spawnSync(process.execPath, [datei], { env: { ...process.env, GEGEN: n }, encoding: 'utf8', maxBuffer: 1 << 28, timeout: 600000 }), text = `${r.stdout}\n${r.stderr}`, wer = `${name}${n ? ` GEGEN=${n}` : ''}`;
  const abbruch = r.status !== 1 && r.status !== 0 ? `Code ${r.status ?? r.signal}` : (/^(?!🟢).*abgebrochen.*$/mu.exec(text) /* eine grüne Zeile darf das Wort aus der App zitieren */ || /Gegenprobe greift nicht.*/.exec(text) /* der Fehler war gar nicht eingebaut (30.12.2026: zählte als „bemerkt“) */ || /^\s+at .+:\d+:\d+\)?$/m.exec(text) || /net::ERR_CONNECTION_\w+/.exec(text) || [])[0], rote = text.split('\n').filter((z) => /^\s*(🔴|✗|- SOLL|ROT|SOLL|- )/.test(z));
  // ein Teil, der nur abstürzt („… läuft durch“), hat nichts gefunden (22.12.2026: ein nicht erreichbarer Server galt als „Fehler bemerkt“)
  const gefunden = rote.filter((z) => !/läuft durch/.test(z));
  if (r.status === 1 && !abbruch && gefunden.length) console.log(`🟢 ${wer}: Fehler bemerkt (${rote.length} rot), z. B. „${gefunden[0].trim().slice(0, 140)}“`);
  else { falsch++; console.log(`🔴 ${wer}: ${abbruch ? `abgebrochen statt rot – ${abbruch.trim()}`   : rote.length ? 'nur Abstürze, kein gefundener Fehler' : 'blieb grün – die Probe merkt den Fehler nicht'}`); console.log(text.split('\n').slice(-25).join('\n')); }
}
process.exit(falsch ? 1 : 0);

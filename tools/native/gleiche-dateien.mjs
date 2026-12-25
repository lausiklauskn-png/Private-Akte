// Gleiche Dateien nur einmal im Android-Paket (0.9.70, HS-WPP 25.12.2026: die APK 0.9.69 hatte 323 MB, gut die Hälfte davon doppelte Dateien – Filme, Texterkennung, Lesekern je Klon).
// Der Bau erkennt sie an der SHA-256, behält ein Exemplar und schreibt die übrigen Pfade in `gleiche-dateien.txt`. In der App fragt GleicheDateien.java (Capacitors RouteProcessor) diese
// Liste und öffnet das behaltene Exemplar; Adresse, Dateityp und Teilabrufe bleiben, wie sie waren. Die Klone im Repo bleiben byte-gleich. Windows und Web-App unverändert.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, rmdirSync, statSync, unlinkSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

export const LISTE = 'gleiche-dateien.txt';
/** Erst ab dieser Größe: kleinere brächten zusammen weniger als ein halbes MB. */
export const AB = 20_000;
/** Was Java selbst aus dem Paket öffnet (`getAssets().open("public/…")`), läuft nicht über die Umleitung und bleibt immer an seinem Platz. `test-native` sucht in den Java-Quellen nach weiteren Stellen. */
export const FEST = ['vendor/transformers-2.17.2/', 'native/', 'semantic-model.json', 'meaning-models.json', 'caption-model.json', 'translation-models.json'];
export const istFest = (p) => FEST.some((f) => f.endsWith('/') ? p.startsWith(f) : p === f);

export function alleDateien(ort, vor = '') {
  const aus = []; for (const e of readdirSync(join(ort, vor), { withFileTypes: true })) { const p = vor ? `${vor}/${e.name}` : e.name; if (e.isDirectory()) aus.push(...alleDateien(ort, p)); else aus.push(p); } return aus;
}
export const summe = (datei) => createHash('sha256').update(readFileSync(datei)).digest('hex');
/** Legt gleiche Dateien zusammen und gibt die Liste zurück: [{ weg, da, sha256, bytes }]. */
export function zusammenlegen(ort, { ab = AB } = {}) {
  const nachGroesse = new Map(), je = new Map(), liste = [];
  for (const p of alleDateien(ort)) { const n = statSync(join(ort, p)).size; if (n >= ab) nachGroesse.set(n, [...(nachGroesse.get(n) || []), p]); }
  for (const [n, l] of nachGroesse) if (l.length > 1) for (const p of l) { const h = summe(join(ort, p)); if (!je.has(h)) je.set(h, { n, l: [] }); je.get(h).l.push(p); }
  for (const [sha256, { n, l }] of je) { if (l.length < 2) continue;
    // Behalten wird, was Java selbst braucht, sonst der kürzeste Pfad (bei gleicher Länge der erste) – bei jedem Bau dieselbe Wahl
    const sortiert = [...l].sort((a, b) => Number(istFest(b)) - Number(istFest(a)) || a.length - b.length || (a < b ? -1 : 1)), da = sortiert[0];
    for (const weg of sortiert.slice(1)) { if (istFest(weg)) continue; if (/[\t\n\r]/.test(weg + da)) throw new Error('Pfad mit Tabulator oder Zeilenumbruch: ' + weg); unlinkSync(join(ort, weg)); liste.push({ weg, da, sha256, bytes: n });
      for (let d = dirname(weg); d !== '.' && !readdirSync(join(ort, d)).length; d = dirname(d)) rmdirSync(join(ort, d)); } }
  liste.sort((a, b) => (a.weg < b.weg ? -1 : 1));
  writeFileSync(join(ort, LISTE), liste.map((x) => [x.weg, x.da, x.sha256, x.bytes].join('\t')).join('\n') + (liste.length ? '\n' : ''));
  return liste;
}
export const listeLesen = (text) => text.split('\n').filter(Boolean).map((z) => { const [weg, da, sha256, bytes] = z.split('\t'); return { weg, da, sha256, bytes: Number(bytes) }; });

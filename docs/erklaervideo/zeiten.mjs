// Gemeinsame Zeitrechnung für Schnitt und Musik: liest _roh/<name>/zeiten.json und rechnet
// die echten Zeitstempel der Aufnahme in Filmzeit um (Sekunden ab dem ersten Bild).
// `schnitte` ([{von, bis}] in echter Zeit) wären Wartezeiten, die nicht in den Film kommen;
// dieses Drehbuch braucht keine, die Rechnung kann es trotzdem.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const HIER = path.dirname(fileURLToPath(import.meta.url));

export function lade(name) {
  const ROH = path.join(HIER, '_roh', name);
  const Z = JSON.parse(fs.readFileSync(path.join(ROH, 'zeiten.json'), 'utf8'));
  const b = Z.bilder; if (!b || b.length < 2) throw new Error('keine Bilder in ' + ROH);
  const t0 = b[0].t;
  const schnitte = (Z.schnitte || []).slice().sort((a, c) => a.von - c.von);
  const v = t => { let weg = 0; for (const s of schnitte) { if (s.von >= t) break; weg += Math.min(t, s.bis) - s.von; } return t - t0 - weg; };
  const imSchnitt = t => schnitte.some(s => t > s.von && t < s.bis);
  const dauer = v(b[b.length - 1].t) + 0.04;
  const marken = (Z.marken || []).map(m => ({ n: m.n, t: v(m.t) }));
  const marke = n => { const m = marken.find(m => m.n === n); return m ? m.t : null; };
  const klicks = (Z.klicks || []).filter(k => !imSchnitt(k)).map(v).filter(k => k >= 0 && k < dauer);
  return { ROH, Z, v, imSchnitt, dauer, marken, marke, klicks, fassung: Z.fassung };
}

// Probe Abgleich mit der Fingerabdruck-Liste der Familienakte (lib/akte-abgleich.ts; Format „fingerabdruecke“ Fassung 1, Plan Private Akte
// 03.12.2026 „Verteilung“). Gestellte Liste, erfundene Dateien. Gegenprobe: mit `--gegenprobe` wird ein Kern ohne Abgleich eingesetzt –
// dann müssen die Prüfungen ROT sein (zeigt, dass die Probe etwas misst).
import assert from "node:assert/strict";
import { akteAbgleichen as echt, listeLesen, listenZusammen, titelAehnlich, behaltenSchluessel, haeltAkteZurueck, LISTE_NAME, LISTE_FACH } from "../lib/akte-abgleich.ts";

const gegenprobe = process.argv.includes("--gegenprobe");
const akteAbgleichen = gegenprobe ? (d) => d : echt;
let n = 0, rot = 0;
const ok = (name, bed, mehr = "") => { if (gegenprobe) { if (bed) console.log(`🟢 ${name}`); else { rot++; console.log(`🔴 ${name}`); } n++; return; } assert.ok(bed, `${name}${mehr ? ` – ${mehr}` : ""}`); n++; console.log(`🟢 ${name}`); };

const hex = (c) => c.repeat(64);
const liste = {
  format: "fingerabdruecke", fassung: 1, app: "familienakte", geraet: "g-7f3a", stand: "2026-12-03T14:00:00Z", neuesFeld: { egal: 1 },
  eintraege: [
    { sha256: hex("a"), pdfKennung: "0123456789ABCDEF0123", absender: "Stadtwerke Musterstadt", datum: "2026-11-02", titel: "Abschlagsrechnung November", groesse: 1000, zusatz: "unbekannt" },
    { sha256: hex("b"), pdfKennung: null, absender: "Beispiel Versicherung AG", datum: "2026-10-15", titel: "Beitragsrechnung Kfz 2027", groesse: 2000 },
    { sha256: "kaputt", pdfKennung: null, absender: null, datum: null, titel: null, groesse: 1 },
  ],
};
const datei = (pfad, mehr = {}) => ({ pfad, name: pfad.split("/").pop(), groesse: 100, geaendert: 1, stufe: 5, felder: {}, ...mehr });
const w = (wert, sicher = true) => ({ wert, sicher, grund: "Probe", quelle: "regel" });
const dateien = [
  datei("Eingang/gleich.pdf", { sha256: hex("a") }),
  datei("Eingang/GLEICH-gross.pdf", { sha256: hex("A") }),
  datei("Eingang/fassung.pdf", { sha256: hex("c"), innen: { befunde: [], pdfKennung: { herkunft: "0123456789abcdef0123", fassung: "ff" } } }),
  datei("Eingang/Beitragsrechnung Kfz.pdf", { sha256: hex("d"), felder: { absender: w("Beispiel Versicherung AG"), datum: w("2026-10-15") } }),
  datei("Eingang/Beitragsrechnung Kfz anderes Datum.pdf", { sha256: hex("e"), felder: { absender: w("Beispiel Versicherung AG"), datum: w("2026-10-16") } }),
  datei("Eingang/Brief.pdf", { sha256: hex("f"), felder: { absender: w("Beispiel Versicherung AG"), datum: w("2026-10-15") } }),
  datei("Eingang/Beitragsrechnung Kfz unsicher.pdf", { sha256: hex("9"), felder: { absender: w("Beispiel Versicherung AG"), datum: w("2026-10-15", false) } }),
  datei("Eingang/gesperrt.exe", { sha256: hex("a"), auffaellig: "Programm" }),
  datei("Eingang/fremd.pdf", { sha256: hex("8") }),
];

const r = listeLesen(JSON.stringify(liste));
ok("Liste Fassung 1 gelesen, unbekannte Felder übergangen", r.ok && r.liste.eintraege.length === 2);
ok("Name und Fach wie im Format festgelegt", LISTE_NAME === "fingerabdruecke-familienakte.json" && LISTE_FACH === "familienakte");
ok("Fassung 2 wird nicht benutzt (Hinweis)", !listeLesen(JSON.stringify({ ...liste, fassung: 2 })).ok && /neuer/.test(listeLesen(JSON.stringify({ ...liste, fassung: 2 })).hinweis));
ok("kaputte Liste: Hinweis statt Absturz", !listeLesen("{nicht json").ok && !listeLesen(JSON.stringify({ format: "anders", fassung: 1, eintraege: [] })).ok);
const L = r.ok ? r.liste : null;
const m = new Map(akteAbgleichen(dateien, L).map((d) => [d.pfad, d.inAkte]));
ok("gleiche Prüfsumme → „schon in der Akte“", m.get("Eingang/gleich.pdf")?.art === "gleich");
ok("Prüfsumme in Großbuchstaben → trotzdem gleich", m.get("Eingang/GLEICH-gross.pdf")?.art === "gleich");
ok("gleiche PDF-Kennung, andere Prüfsumme → ähnlich", m.get("Eingang/fassung.pdf")?.art === "aehnlich" && /PDF-Kennung/.test(m.get("Eingang/fassung.pdf")?.grund || ""));
ok("gleicher Absender + Datum + ähnlicher Titel → ähnlich", m.get("Eingang/Beitragsrechnung Kfz.pdf")?.art === "aehnlich" && m.get("Eingang/Beitragsrechnung Kfz.pdf")?.titel === "Beitragsrechnung Kfz 2027");
ok("anderes Datum → keine Marke", !m.get("Eingang/Beitragsrechnung Kfz anderes Datum.pdf"));
ok("anderer Titel → keine Marke", !m.get("Eingang/Brief.pdf"));
ok("unsicheres Datum (nur Änderungsdatum) → keine Marke", !m.get("Eingang/Beitragsrechnung Kfz unsicher.pdf"));
ok("gesperrte Datei bleibt unberührt", !m.get("Eingang/gesperrt.exe"));
{ // 0.4.52: die Akte trägt die Prüfsumme der bereinigten Kopie
  const brief = [datei("Stapel/Brief.pdf", { sha256: hex("1") })], q = (e, s) => akteAbgleichen(brief, { ...L, eintraege: [{ sha256: hex("2"), pdfKennung: null, absender: null, datum: null, titel: "Bescheid", groesse: 1, ...e }] }, new Set(), s)[0].inAkte;
  ok("bereinigte Kopie liegt in der Akte → „schon in der Akte“", q({}, new Map([[hex("1"), hex("2")]]))?.art === "gleich" && /bereinigte Kopie/.test(q({}, new Map([[hex("1"), hex("2")]]))?.grund || ""));
  ok("Liste nennt bereinigtVon → „schon in der Akte“, auch ohne eigene Rechnung", q({ bereinigtVon: hex("1") })?.art === "gleich");
  ok("andere bereinigte Kopie oder nichts zu bereinigen → keine Marke", !q({}, new Map([[hex("1"), hex("3")]])) && !q({}, new Map([[hex("1"), ""]])));
  const mit = listeLesen(JSON.stringify({ ...liste, eintraege: [{ sha256: hex("2"), bereinigtVon: hex("A") }, { sha256: hex("3"), bereinigtVon: "kaputt" }] }));
  ok("bereinigtVon aus der Liste gelesen (klein), Ungültiges übergangen", mit.ok && mit.liste.eintraege[0].bereinigtVon === hex("a") && !("bereinigtVon" in mit.liste.eintraege[1]));
}
ok("fremde Datei → keine Marke", !m.get("Eingang/fremd.pdf"));
ok("„schon in der Akte“ und ähnlich gehen nicht mit", haeltAkteZurueck({ inAkte: m.get("Eingang/gleich.pdf") }) && haeltAkteZurueck({ inAkte: m.get("Eingang/fassung.pdf") }) && !haeltAkteZurueck({}));
const beh = new Set([behaltenSchluessel(dateien[2])]);
const m2 = new Map(akteAbgleichen(dateien, L, beh).map((d) => [d.pfad, d.inAkte]));
ok("„Beide behalten“: Marke ähnlich weg, „gleich“ bleibt", !m2.get("Eingang/fassung.pdf") && m2.get("Eingang/gleich.pdf")?.art === "gleich");
const markiert = akteAbgleichen(dateien, L);
ok("ohne Liste wie heute: alte Marken fallen weg", gegenprobe ? false : echt(markiert, null).every((d) => !d.inAkte));
// Feste Kennung (Scanner): über 20 Einträge der Akte teilen sie → übergangen
const fest = { ...liste, eintraege: Array.from({ length: 21 }, (_, i) => ({ sha256: i.toString(16).padStart(64, "0"), pdfKennung: "feste-kennung-123456", absender: null, datum: null, titel: null, groesse: 1 })) };
const lf = listeLesen(JSON.stringify(fest));
ok("feste PDF-Kennung (über 20 in der Akte) wird übergangen", lf.ok && !akteAbgleichen([datei("x.pdf", { sha256: hex("7"), innen: { befunde: [], pdfKennung: { herkunft: "feste-kennung-123456", fassung: "1" } } })], lf.liste)[0].inAkte && !!akteAbgleichen([datei("x.pdf", { sha256: hex("7"), innen: { befunde: [], pdfKennung: { herkunft: "0123456789abcdef0123", fassung: "1" } } })], L)[0].inAkte);
const zwei = listenZusammen([L, { app: "familienakte", stand: "2026-12-03T15:00:00Z", eintraege: [{ sha256: hex("5"), pdfKennung: null, absender: null, datum: null, titel: null, groesse: 3 }] }]);
ok("zwei Geräte: Listen zusammen", zwei.eintraege.length === 3 && zwei.stand === "2026-12-03T15:00:00Z" && akteAbgleichen([datei("y.pdf", { sha256: hex("5") })], zwei)[0].inAkte?.art === "gleich");
ok("Titel-Ähnlichkeit: Wörter, nicht Zufall", titelAehnlich("Beitragsrechnung Kfz", "Beitragsrechnung Kfz 2027") && !titelAehnlich("Brief", "Beitragsrechnung Kfz 2027") && titelAehnlich("Rechnung Strom November 2026", "Strom Rechnung November"));
ok("Liste trägt keinen Text (nur festgelegte Felder gelesen)", r.ok && r.liste.eintraege.every((e) => Object.keys(e).sort().join() === "absender,datum,groesse,pdfKennung,sha256,titel"));

if (gegenprobe) { console.log(`Gegenprobe: ${rot} von ${n} ROT`); if (rot < 8) { console.error("Gegenprobe misst nichts"); process.exit(1); } }
else console.log(`Akte-Abgleich: ${n} grün`);

// Probe Backup des Organizers (lib/organizer-sicherung.ts um die gepinnten Bausteine der Familienakte in lib/sicherung/).
// Erfundener Stand. Gegenprobe: mit `--gegenprobe` werden ein Aufräumen ohne Marke und ein Einspielen, das Gelerntes ersetzt, eingesetzt –
// dann müssen Prüfungen ROT sein (zeigt, dass die Probe etwas misst).
import assert from "node:assert/strict";
import * as S from "../lib/organizer-sicherung.ts";

const gegenprobe = process.argv.includes("--gegenprobe");
const aufzuraeumen = gegenprobe ? (v, _k, neu) => v.map((x) => x.name).filter((n) => n !== neu && S.istSicherungsName(n)) : S.aufzuraeumen;
const regelnZusammen = gegenprobe ? (_h, b) => b : S.regelnZusammen;
// Gegenprobe „Einspielen ersetzt“ (wie bis 0.4.36): der Stand des Backups gewinnt, nichts wird abgeglichen.
const standZusammen = gegenprobe ? (_h, b) => ({ dateien: [...b.dateien], verlauf: [...b.verlauf], neuDateien: b.dateien.length, schonDa: 0, neuVerlauf: b.verlauf.length }) : S.standZusammen;
let n = 0, rot = 0;
const ok = (name, bed, mehr = "") => { n++; if (gegenprobe) { if (bed) console.log(`🟢 ${name}`); else { rot++; console.log(`🔴 ${name}`); } return; } assert.ok(bed, `${name}${mehr ? ` – ${mehr}` : ""}`); console.log(`🟢 ${name}`); };
const wirft = async (f, code) => { try { await f(); return false; } catch (e) { return !code || e.message === code; } };

const regel = (absender, dann, anzahl) => ({ wenn: { absender }, feld: "kategorie", dann, anzahl });
const stand = {
  fassung: 1, ordnerName: "Eingang", quelle: "test", stufe: 5, zeit: "2026-12-03T09:00:00.000Z",
  dateien: [{ pfad: "Eingang/Stromrechnung_Musterwerke.pdf", name: "Stromrechnung_Musterwerke.pdf", stufe: 5, felder: { absender: { wert: "Musterwerke Beispielstadt", sicher: true, grund: "Probe", quelle: "regel" } } }],
  verlauf: [{ zeit: "2026-12-02T10:00:00Z", pfad: "Eingang/Stromrechnung_Musterwerke.pdf", feld: "kategorie", von: "Unklar", zu: "Wohnen" }],
  regeln: [regel("Musterwerke Beispielstadt", "Wohnen", 3)],
  speicher: { "do-eigene-kategorien": JSON.stringify(["Garten"]), "do-lehrfaelle": JSON.stringify([{ fassung: 1, zeit: "z1", bestaetigt: "Wohnen" }]) },
};

// 1–4 Verschlüsseln, Passwort, Notfallschlüssel, gemerkter Schlüssel
const zugang = await S.zugangAnlegen("Probe-Passwort-123", "0.4.36", "2026-12-03T09:00:00.000Z");
ok("Passwort unter 10 Zeichen wird abgelehnt", await wirft(() => S.zugangAnlegen("kurz", "0.4.36", "2026-12-03T09:00:00Z")));
const text = await S.sicherungSchreiben(stand, zugang, { appVersion: "0.4.36", erstellt: "2026-12-03T09:00:00.000Z" });
ok("Backup verrät keinen Inhalt (Dateiname, Absender, Kategorie)", !/Stromrechnung|Musterwerke|Garten|Wohnen/.test(text));
ok("Schlüsselkopf: PBKDF2 600000, Hinweis nennt den Organizer", zugang.kopf.kdf.iterations === 600000 && /Datei-Organizer/.test(zugang.kopf.hinweis));
const mitPw = await S.sicherungOeffnen(text, { passwort: "Probe-Passwort-123" });
ok("Backup → einspielen mit Passwort → gleicher Stand", JSON.stringify(mitPw.stand) === JSON.stringify(stand));
ok("falsches Passwort scheitert (PASSWORT_FALSCH)", await wirft(() => S.sicherungOeffnen(text, { passwort: "Falsches-Passwort-1" }), "PASSWORT_FALSCH"));
const mitNf = await S.sicherungOeffnen(text, { notfall: zugang.notfall.toLowerCase().replace(/0/g, "o") });
ok("Notfallschlüssel öffnet (Kleinschreibung, O statt 0)", JSON.stringify(mitNf.stand) === JSON.stringify(stand));
ok("falscher Notfallschlüssel scheitert", await wirft(() => S.sicherungOeffnen(text, { notfall: "0".repeat(52) }), "PASSWORT_FALSCH"));
ok("gemerkter Schlüssel dieses Geräts öffnet ohne Passwort", JSON.stringify((await S.sicherungOeffnen(text, { schluessel: zugang.schluessel })).stand) === JSON.stringify(stand));
const fremd = await S.zugangAnlegen("Anderes-Passwort-9", "0.4.36", "2026-12-03T09:00:00Z");
ok("Schlüssel eines anderen Geräts scheitert", await wirft(() => S.sicherungOeffnen(text, { schluessel: fremd.schluessel }), "PASSWORT_FALSCH"));
{ const kaputt = text.replace(/("daten":"[A-Za-z0-9_-]{60})([A-Za-z0-9_-])/, (m, x, y) => x + (y === "A" ? "B" : "A"));
  ok("verändertes Byte bei richtigem Passwort: „beschädigt“, nicht „Passwort falsch“", await wirft(() => S.sicherungOeffnen(kaputt, { passwort: "Probe-Passwort-123" }), "Das Backup ist beschädigt – ein Teil lässt sich nicht entschlüsseln. Bitte ein anderes Backup wählen.")); }
ok("fremde Datei wird erkannt", await wirft(() => S.sicherungOeffnen(JSON.stringify({ format: "familienakte-vollsicherung-verschluesselt" }), { passwort: "x" })));

// 5 Kopf vom Anfang lesen
const kennung = "probe-kennung-0001";
const mitMarke = await S.sicherungSchreiben(stand, zugang, { appVersion: "0.4.36", erstellt: "2026-12-03T09:00:00.000Z", marke: { kennung } });
const k = S.kopfLesen(mitMarke.slice(0, S.KOPF_LESEN));
ok("Kopf und Marke stehen in den ersten 16 KB (daten zuletzt)", !!k && k.marke?.kennung === kennung && k.marke.ziel === "zweit" && !("daten" in k) && mitMarke.indexOf('"daten"') > mitMarke.indexOf('"marke"'));
ok("Datei mit Marke öffnet wie jede andere", JSON.stringify((await S.sicherungOeffnen(mitMarke, { passwort: "Probe-Passwort-123" })).stand) === JSON.stringify(stand));
ok("Dateiname passt zum Muster (auch mit Zähler)", S.istSicherungsName(S.sicherungsName("2026-12-03T09:00:00.000Z")) && S.istSicherungsName(S.sicherungsName("2026-12-03T09:00:00.000Z", 2)) && !S.istSicherungsName("organizer-index.json"));

// 6 Auto-Backup räumt nur eigene ältere auf
const eigen = (zeit) => ({ name: S.sicherungsName(zeit), anfang: `{"format":"${S.FORMAT}","version":1,"appVersion":"0.4.36","erstellt":"${zeit}","marke":${JSON.stringify({ format: "familienakte-zweiter-ort", kennung, ziel: "zweit", erstellt: zeit, appVersion: "0.4.36", verschluesselt: true, hinweis: "" })},"kopf":{},"daten":"…` });
const vorhanden = [
  eigen("2026-11-28T09:00:00.000Z"), eigen("2026-11-29T09:00:00.000Z"), eigen("2026-11-30T09:00:00.000Z"), eigen("2026-12-01T09:00:00.000Z"), eigen("2026-12-03T09:00:00.000Z"),
  { name: S.sicherungsName("2026-11-01T09:00:00.000Z"), anfang: eigen("2026-11-01T09:00:00.000Z").anfang.replace(kennung, "andere-kennung-0002") },
  { name: S.sicherungsName("2026-11-02T09:00:00.000Z"), anfang: null },
  { name: "Familienakte_Vollsicherung_2026-11-01T09-00-00Z", anfang: null },
  { name: "Steuer 2025.pdf", anfang: null },
];
const weg = aufzuraeumen(vorhanden, kennung, S.sicherungsName("2026-12-03T09:00:00.000Z"));
ok("Aufräumen: die zwei ältesten eigenen gehen, drei bleiben (die neue zählt mit)", JSON.stringify(weg.sort()) === JSON.stringify([S.sicherungsName("2026-11-28T09:00:00.000Z"), S.sicherungsName("2026-11-29T09:00:00.000Z")]), weg.join());
ok("Aufräumen: fremde Kennung, Datei ohne Marke, Familienakte und andere Dateien bleiben", !weg.some((x) => /11-01|11-02|Steuer|Familienakte/.test(x)));

// 7–8 Einspielen: Gelerntes nur ergänzen
const hier = [regel("Musterwerke Beispielstadt", "Wohnen", 5), regel("Beispiel Versicherung AG", "Versicherung", 2)];
const zus = regelnZusammen(hier, [regel("Musterwerke Beispielstadt", "Wohnen", 3), regel("Beispiel Bank eG", "Finanzen", 1)]);
ok("Gelerntes wird nie gelöscht, nur ergänzt (stärkere Regel bleibt)", zus.length === 3 && zus.some((r) => r.dann === "Versicherung") && zus.find((r) => r.dann === "Wohnen")?.anzahl === 5);
const sp = S.speicherZusammen({ "do-eigene-kategorien": JSON.stringify(["Hobby"]), "do-lehrfaelle": null, "datei-organizer-doppelt-wahl": JSON.stringify({ a: "1" }) }, { ...stand.speicher, "datei-organizer-doppelt-wahl": JSON.stringify({ b: "2" }) });
ok("eigene Kategorien und Lehrfälle vereinigt, Wahl bei Doppelten ergänzt", JSON.parse(sp["do-eigene-kategorien"]).join() === "Hobby,Garten" && JSON.parse(sp["do-lehrfaelle"]).length === 1 && JSON.parse(sp["datei-organizer-doppelt-wahl"]).a === "1");
// 0.4.60: höchste Archivnummer je Jahr – beim Einspielen zählt je Jahr die höhere, Unlesbares fällt weg
const an = (h, b) => S.speicherZusammen({ "do-archivnummer-hoechste": h }, b === null ? {} : { "do-archivnummer-hoechste": b })["do-archivnummer-hoechste"];
const gleich = (t, o) => JSON.stringify(Object.entries(JSON.parse(t)).sort()) === JSON.stringify(Object.entries(o).sort());
ok("höchste Archivnummer: je Jahr gilt die höhere, aus beiden Richtungen", gleich(an('{"2026":7,"2025":40}', '{"2026":19,"2025":12}'), { 2025: 40, 2026: 19 }) && gleich(an('{"2026":19,"2025":12}', '{"2026":7,"2025":40}'), { 2025: 40, 2026: 19 }));
ok("höchste Archivnummer: nur auf einer Seite da oder unlesbar", [an(null, '{"2026":3}'), an('{"2026":3}', null), an('{"2026":3}', "kaputt")].every((t) => gleich(t, { 2026: 3 })));

// 8a Einspielen ohne Doppelungen (Ein Arbeitsplatz, Klaus 03.12.2026): feste Kennung, nur ergänzen
{
  const d = (pfad, sha, stufe = 3) => ({ pfad, name: pfad.split("/").pop(), groesse: 10, geaendert: 0, sha256: sha, stufe, felder: {} });
  const k = (zeit, pfad, zu) => ({ zeit, pfad, feld: "kategorie", von: "Unklar", zu, bestaetigt: false });
  const hierS = { dateien: [d("Eingang/a.pdf", "aa", 5), d("Eingang/b.pdf", "bb")], verlauf: [k("2026-12-01T09:00:00Z", "Eingang/a.pdf", "Wohnen")] };
  const backupS = { dateien: [d("Scan/a-kopie.pdf", "aa", 1), d("Eingang/b.pdf", "b2"), d("Eingang/c.pdf", "cc"), d("Eingang/ohne.txt", undefined)],
    verlauf: [k("2026-12-01T09:00:00Z", "Eingang/a.pdf", "Wohnen"), k("2026-11-30T09:00:00Z", "Eingang/c.pdf", "Finanzen")] };
  const z1 = standZusammen(hierS, backupS);
  ok("Einspielen: gleicher Inhalt (SHA-256) kommt nicht doppelt, auch unter anderem Namen", z1.dateien.filter((x) => x.sha256 === "aa").length === 1);
  ok("Einspielen: was hier ist, bleibt unverändert (Stufe 5 von a.pdf bleibt)", z1.dateien.find((x) => x.sha256 === "aa")?.stufe === 5 && z1.dateien.find((x) => x.pfad === "Eingang/b.pdf")?.sha256 === "bb");
  ok("Einspielen: Fehlendes kommt dazu (c.pdf, Datei ohne Prüfsumme über den Pfad)", z1.neuDateien === 2 && z1.dateien.some((x) => x.pfad === "Eingang/c.pdf") && z1.dateien.some((x) => x.pfad === "Eingang/ohne.txt") && z1.schonDa === 2);
  ok("Einspielen: Verlauf ohne doppelte Einträge, nach Zeit geordnet", z1.verlauf.length === 2 && z1.neuVerlauf === 1 && z1.verlauf[0].zeit < z1.verlauf[1].zeit);
  const z2 = standZusammen({ dateien: z1.dateien, verlauf: z1.verlauf }, backupS);
  ok("Einspielen: dasselbe Backup zweimal ändert beim zweiten Mal nichts", z2.neuDateien === 0 && z2.neuVerlauf === 0 && z2.dateien.length === z1.dateien.length && z2.verlauf.length === z1.verlauf.length);
  const z3 = standZusammen({ dateien: [], verlauf: [] }, { dateien: [d("A/x.pdf", "xx"), d("B/x-kopie.pdf", "xx")], verlauf: [] });
  ok("Einspielen auf ein leeres Gerät: inhaltsgleiche Dateien des Backups (je eigener Pfad) gehen nicht verloren", z3.dateien.length === 2 && z3.neuDateien === 2);
  ok("Backup-Ordner hat einen festen Namen", S.BACKUP_ORDNER === "Datei-Organizer-Backup");
}

// 9 Leiste „Erste Schritte“
const e = { arbeit: null, backupNoetig: true, autoMoeglich: true, auto: false, tresor: null, sprache: false, weg: {} };
const l = S.organizerSchritte(e);
ok("Basic: Backup rot, Auto-Backup rot, kein Arbeitsordner, kein Pro-Tresor, Spracherkennung grau", l.map((s) => `${s.id}:${s.stand}`).join() === "backup:rot,auto:rot,sprache:grau");
const pro = S.organizerSchritte({ ...e, arbeit: true, tresor: false, backupNoetig: false, auto: true, sprache: true });
ok("Pro: Arbeitsordner grün, Pro-Tresor rot, Backup grün", pro.map((s) => `${s.id}:${s.stand}`).join() === "arbeit:gruen,backup:gruen,auto:gruen,tresor:rot,sprache:gruen");
ok("heute nicht: Backup-Pille weg, aber nicht „alles bereit“", (() => { const z = S.organizerZeigen(l, false, true); return !z.pillen.some((p) => p.id === "backup") && !z.alleBereit; })());
ok("fertig: danach nur noch fehlende Pflicht (Backup)", S.organizerZeigen(l, true, false).pillen.map((p) => p.id).join() === "backup");
ok("alles grün → alle bereit", S.organizerZeigen(S.organizerSchritte({ ...e, backupNoetig: false, auto: true }), false, false).alleBereit);
ok("Backup nötig: nie gesichert und geändert; frisch gesichert nicht", S.backupNoetig(null, "2026-12-03T09:00:00Z") && !S.backupNoetig("2026-12-02T09:00:00Z", "2026-12-03T09:00:00Z", Date.parse("2026-12-03T10:00:00Z")) && !S.backupNoetig(null, null));
ok("beim Schließen fragen nur ohne Auto-Backup", S.beimSchliessenFragen({ backupNoetig: true, auto: false, heuteNicht: false }) && !S.beimSchliessenFragen({ backupNoetig: true, auto: true, heuteNicht: false }));
ok("Notfallblatt nennt den Organizer und den Schlüssel, nie das Passwort", (() => { const t = S.notfallblattText({ notfall: zugang.notfall, erstellt: "2026-12-03T09:00:00Z", appVersion: "0.4.36" }); return t.includes("DATEI-ORGANIZER") && t.includes(zugang.notfall) && !t.includes("Probe-Passwort-123"); })());

if (gegenprobe) { console.log(`Gegenprobe: ${rot} von ${n} ROT`); if (rot < 2) { console.error("Gegenprobe zu schwach – die Probe misst nichts"); process.exit(1); } }
else console.log(`Sicherung: ${n} Prüfungen grün`);

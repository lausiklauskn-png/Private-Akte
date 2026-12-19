// Erzeugt aus Datei-Organizer lib/vorbild.ts (scripts/kern-js.mjs). Nicht von Hand ändern.
import { bankAusBlz, blzSchreibweise } from "./blz.js";
const VORBILD_FELDER = ["absender", "betrifft", "kategorie", "schriftstueck"];
const VORBILD_GRUND = "wie best\xE4tigtes Dokument";
const WEITER = {
  Konto: ["absender", "betrifft", "kategorie", "schriftstueck"],
  Personalnummer: ["absender", "betrifft", "kategorie", "schriftstueck"],
  Kundennummer: ["absender", "betrifft", "kategorie"],
  Vertragsnummer: ["absender", "betrifft", "kategorie"],
  // Messung Prüfstapel 19.12.: Einladung und Beitragsrechnung desselben Vereins gehören in verschiedene Bereiche
  Mitgliedsnummer: ["absender", "betrifft"],
  // die eigene Steuernummer steht auch auf Rechnungen, die du schreibst, und Steuerbüro wie Finanzamt nennen sie → nur die Person
  Steuernummer: ["betrifft"],
  Z\u00E4hlernummer: ["absender", "betrifft", "kategorie"],
  // ein Amt zitiert das Aktenzeichen eines anderen (Finanzamt ↔ Nachlassgericht) → nie der Absender
  Aktenzeichen: ["betrifft", "kategorie"],
  // ein Auto fahren mehrere (Halter ≠ Fahrer) → nur der Bereich, und nur bei genau einem Kennzeichen im Dokument
  Kennzeichen: ["kategorie"]
};
const WORT = {
  Konto: "Konto",
  Personalnummer: "Personalnummer",
  Kundennummer: "Kundennummer",
  Vertragsnummer: "Vertrags-/Versicherungsnummer",
  Mitgliedsnummer: "Mitgliedsnummer",
  Steuernummer: "Steuernummer",
  Z\u00E4hlernummer: "Z\xE4hlernummer",
  Aktenzeichen: "Aktenzeichen",
  Kennzeichen: "Kennzeichen"
};
const norm = (s) => s.toUpperCase().replace(/[\s.\-/]/g, "");
const BUCHUNG = /^\s*\d{1,2}\.\d{1,2}\.(?:\d{2,4})?(?:\s|$)/;
const VERWECHSEL = { O: ["0"], "0": ["O", "8", "6"], I: ["1"], L: ["1"], "1": ["7", "I"], S: ["5"], "5": ["S", "6"], B: ["8"], "8": ["B", "0", "3"], Z: ["2"], "2": ["Z"], G: ["6"], "6": ["G", "5", "8"], "3": ["8"], "7": ["1"], "4": ["9"], "9": ["4"] };
function ibanGueltig(iban) {
  const s = iban.replace(/\s/g, "").toUpperCase();
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(s)) return false;
  const r = s.slice(4) + s.slice(0, 4);
  let rest = 0;
  for (const ch of r) {
    const v = /\d/.test(ch) ? ch : String(ch.charCodeAt(0) - 55);
    for (const z of v) rest = (rest * 10 + Number(z)) % 97;
  }
  return rest === 1;
}
function ibanBerichtigen(roh) {
  const s = roh.replace(/\s/g, "").toUpperCase();
  if (ibanGueltig(s)) return s;
  const treffer = /* @__PURE__ */ new Set();
  for (let i = 2; i < s.length; i++) for (const e of VERWECHSEL[s[i]] || []) {
    const t = s.slice(0, i) + e + s.slice(i + 1);
    if (ibanGueltig(t)) treffer.add(t);
  }
  return treffer.size === 1 ? [...treffer][0] : null;
}
function kontoKennung(text) {
  const kopf = [];
  for (const z of text.split(/\r?\n/)) {
    if (BUCHUNG.test(z) && kopf.length > 2) break;
    kopf.push(z);
    if (kopf.length > 40) break;
  }
  const k = kopf.join("\n");
  for (const m of k.matchAll(/IBAN[ \t]*:?[ \t]*([A-Z]{2} ?\d{2}(?: ?[A-Z0-9]{2,4}){3,8})/gi)) {
    const iban = ibanBerichtigen(m[1]);
    if (!iban) continue;
    if (iban.startsWith("DE") && iban.length === 22) return { art: "Konto", wert: `DE|${iban.slice(4, 12)}|${iban.slice(12).replace(/^0+/, "")}` };
    return { art: "Konto", wert: iban };
  }
  const blz = /\b(?:BLZ|Bankleitzahl)\s*:?\s*(\d{3}\s?\d{3}\s?\d{2})\b/i.exec(k)?.[1]?.replace(/\s/g, "");
  const nr = /\b(?:Konto(?:-?nr\.?|nummer)?|Kto\.?(?:-?Nr\.?)?)\s*:?\s*(\d[\d ]{3,12}\d)\b/i.exec(k)?.[1]?.replace(/\s/g, "");
  if (nr && blz) return { art: "Konto", wert: `DE|${blz}|${nr.replace(/^0+/, "")}` };
  if (nr) return { art: "Konto", wert: `NR|${nr.replace(/^0+/, "")}` };
  return null;
}
function kontoinhaber(text) {
  const m = /Konto(?:inhaber(?:in)?|inh\.)[ \t]*:?[ \t]*([A-ZÄÖÜ][\p{L}'-]+(?:[ \t]+[A-ZÄÖÜ][\p{L}'-]+){1,3})/u.exec(text.split(/\r?\n/).slice(0, 40).join("\n"));
  return m ? m[1].trim() : null;
}
function kennungenVon(d) {
  const aus = [];
  const kz = (d.felder.nummern || []).filter((n) => n.art === "Kennzeichen").length;
  for (const n of d.felder.nummern || []) if (WEITER[n.art] && n.art !== "Konto") {
    const w = norm(n.wert);
    if (w.length < 3 || !/\d/.test(w) || /^(.)\1+$/.test(w) || n.art === "Kennzeichen" && kz !== 1) continue;
    aus.push({ art: n.art, wert: w });
  }
  if (/kontoauszug/i.test(d.felder.schriftstueck?.wert || "")) {
    const k = kontoKennung(d.volltext || d.kopfText || "");
    if (k) aus.push(k);
  }
  return aus;
}
function kennungHash(k) {
  const s = `${k.art}|${k.wert}`;
  let a = 2166136261, b = 16777619 ^ 1540483477;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    a = Math.imul(a ^ c, 16777619) >>> 0;
    b = Math.imul(b ^ c, 16777619 + 2) >>> 0;
  }
  return a.toString(16).padStart(8, "0") + b.toString(16).padStart(8, "0");
}
const kurzWert = (k) => {
  const z = k.wert.replace(/[^0-9A-Z]/g, "");
  return z.length > 4 ? `\u2026${z.slice(-4)}` : z;
};
const vonHand = (w) => !!w && w.quelle === "du" && /^von dir (?:korrigiert|geändert|beim Trennen|gesetzt)/.test(w.grund || "");
const bestaetigtVorgabe = (d, f) => !!d.felder[f]?.wert && (!!d.bestaetigt?.[f] || d.felder[f].quelle === "du" || d.felder[f].quelle === "ki");
const blzAlt = () => !!globalThis.__blzAlt;
const istVorbildWert = (w) => !!w && (w.grund || "").startsWith(VORBILD_GRUND);
const leerWert = (v) => !v || /^(?:unbekannt|unklar|keine?|ohne|n\/a|-+|—|\?+)$/i.test(v.trim());
function vorbilderSammeln(dateien, o = {}) {
  var _a, _b;
  const best = o.bestaetigt || bestaetigtVorgabe, jetzt = o.jetzt ?? Date.now();
  const neu = {};
  for (const d of dateien) {
    for (const k of kennungenVon(d)) {
      for (const f of WEITER[k.art]) {
        const w = d.felder[f];
        if (!w?.wert || leerWert(w.wert) || istVorbildWert(w)) continue;
        const ja = best(d, f), kopf = !ja && k.art === "Konto" && w.sicher && w.quelle === "regel";
        if (!ja && !kopf) continue;
        const h = kennungHash(k), e = neu[h] || (neu[h] = { felder: {}, kopf: {}, von: d.name, art: k.art });
        if (ja) {
          if (!e.felder[f]?.size) e.von = d.name;
          ((_a = e.felder)[f] || (_a[f] = /* @__PURE__ */ new Set())).add(w.wert);
        } else ((_b = e.kopf)[f] || (_b[f] = /* @__PURE__ */ new Set())).add(w.wert);
      }
    }
  }
  const aus = { ...o.speicher || {} };
  for (const [h, e] of Object.entries(neu)) {
    const felder = {}, streit = [];
    for (const f of VORBILD_FELDER) {
      const v = e.felder[f]?.size ? e.felder[f] : e.kopf[f];
      if (v && v.size === 1) felder[f] = [...v][0];
      else if (e.felder[f] && e.felder[f].size > 1) streit.push(f);
    }
    if (Object.keys(felder).length || streit.length) aus[h] = { felder, von: e.von, art: e.art, zeit: jetzt, ...streit.length ? { streit } : {} };
    else delete aus[h];
  }
  return aus;
}
const MITTEL_ARTEN = /^(?:Gehaltsabrechnung|Entgeltabrechnung|Lohnabrechnung|Lohnsteuerbescheinigung)$/i;
const mittelSchluessel = (d) => {
  const a = d.felder.absender, s = d.felder.schriftstueck;
  return a?.wert && a.sicher && s?.wert && s.sicher && MITTEL_ARTEN.test(s.wert) ? `${a.wert.toLocaleLowerCase("de").replace(/\s+/g, " ").trim()}|${s.wert}` : null;
};
const MITTEL_GRUND = /· gleicher Absender und gleiche Art$/;
function vorbildAbgleich(dateien, o = {}) {
  if (globalThis.__vorbildAlt) return { dateien, geaendert: 0, speicher: o.speicher || {} };
  const best = o.bestaetigt || bestaetigtVorgabe;
  const speicher = vorbilderSammeln(dateien, o);
  const mittel = {};
  for (const d of dateien) {
    const m = mittelSchluessel(d);
    if (!m) continue;
    const e = mittel[m] || (mittel[m] = { betrifft: /* @__PURE__ */ new Set(), kategorie: /* @__PURE__ */ new Set(), von: d.name });
    if (best(d, "betrifft") && !istVorbildWert(d.felder.betrifft) && !leerWert(d.felder.betrifft?.wert)) e.betrifft.add(d.felder.betrifft.wert);
    if (best(d, "kategorie") && !istVorbildWert(d.felder.kategorie) && !leerWert(d.felder.kategorie?.wert)) e.kategorie.add(d.felder.kategorie.wert);
  }
  let geaendert = 0;
  const aus = dateien.map((d) => {
    let neu = null;
    const setze = (f, w) => {
      const alt = (neu || d).felder[f];
      if (alt && alt.wert === w.wert && alt.sicher === w.sicher && alt.grund === w.grund) return;
      neu = { ...neu || d, felder: { ...(neu || d).felder, [f]: w } };
    };
    const darf = (f) => {
      const w = (neu || d).felder[f];
      if (best(d, f) || vonHand(w) || /bitte prüfen/.test(w?.grund || "")) return false;
      return !w?.wert || !w.sicher || istVorbildWert(w);
    };
    for (const k of kennungenVon(d)) {
      const e2 = speicher[kennungHash(k)];
      if (!e2) continue;
      for (const f of WEITER[k.art]) {
        const v = e2.felder[f], w = (neu || d).felder[f];
        if (!v && e2.streit?.includes(f) && istVorbildWert(w) && w.sicher && darf(f)) {
          setze(f, { ...w, sicher: false, grund: `${VORBILD_GRUND}: best\xE4tigte Dokumente mit gleicher ${WORT[k.art] || k.art} ${kurzWert(k)} sagen Verschiedenes` });
          continue;
        }
        if (!v) continue;
        if (!darf(f)) {
          if (f === "betrifft" && w?.wert && w.sicher && w.quelle === "regel" && w.wert !== v && !/ – nicht übernommen$/.test(w.grund || ""))
            setze(f, { ...w, grund: `${w.grund} \xB7 Vorbild \u201E${e2.von}\u201C sagt \u201E${v}\u201C \u2013 nicht \xFCbernommen` });
          continue;
        }
        setze(f, { wert: v, sicher: true, quelle: "gelernt", grund: `${VORBILD_GRUND} \u201E${e2.von}\u201C \xB7 gleiche ${WORT[k.art] || k.art} ${kurzWert(k)}` });
      }
    }
    if (/kontoauszug/i.test((neu || d).felder.schriftstueck?.wert || "") && darf("absender") && !istVorbildWert((neu || d).felder.absender) && !blzAlt()) {
      const k = kontoKennung(d.volltext || d.kopfText || ""), blz = k?.wert.startsWith("DE|") ? k.wert.split("|")[1] : "";
      const bank = blz ? bankAusBlz(blz) : null, w = (neu || d).felder.absender;
      if (bank?.eindeutig && (!w?.wert || !w.sicher)) setze("absender", { wert: bank.name, sicher: true, quelle: "regel", grund: `Bank aus der Bankleitzahl ${blzSchreibweise(blz)} (Verzeichnis der Bundesbank)` });
    }
    const m = mittelSchluessel(neu || d), e = m ? mittel[m] : void 0;
    if (e && e.von !== d.name) {
      for (const f of ["betrifft", "kategorie"]) {
        const werte = e[f];
        if (werte.size !== 1 || !darf(f)) continue;
        const w = (neu || d).felder[f];
        if (w?.wert && w.sicher && !(istVorbildWert(w) && MITTEL_GRUND.test(w.grund || ""))) continue;
        setze(f, { wert: [...werte][0], sicher: true, quelle: "gelernt", grund: `${VORBILD_GRUND} \u201E${e.von}\u201C \xB7 gleicher Absender und gleiche Art` });
      }
    }
    if (/kontoauszug/i.test((neu || d).felder.schriftstueck?.wert || "") && darf("betrifft") && !(neu || d).felder.betrifft?.wert) {
      const ki = kontoinhaber(d.volltext || d.kopfText || "");
      if (ki) setze("betrifft", { wert: ki, sicher: false, quelle: "regel", grund: "Kontoinhaber im Kopf" });
    }
    if (neu) geaendert++;
    return neu || d;
  });
  return { dateien: aus, geaendert, speicher };
}
function vorbildZeile(d, speicher) {
  const v = vorbilderFuer(d, speicher)[0];
  if (!v) return "";
  const t = [];
  if (v.felder.absender) t.push(`Absender: ${v.felder.absender}`);
  if (v.felder.betrifft) t.push(`Person: ${v.felder.betrifft}`);
  if (v.felder.kategorie) t.push(`Bereich: ${v.felder.kategorie}`);
  if (v.felder.schriftstueck) t.push(`Art: ${v.felder.schriftstueck}`);
  return t.length ? `[Vorbild (von mir best\xE4tigt, ${v.kennung}): ${t.join(" \xB7 ")}]
` : "";
}
function vorbilderFuer(d, speicher) {
  const aus = [];
  for (const k of kennungenVon(d)) {
    const e = speicher[kennungHash(k)];
    if (e) aus.push({ kennung: `gleiche ${WORT[k.art] || k.art}`, felder: e.felder });
  }
  return aus;
}
export {
  VORBILD_FELDER,
  VORBILD_GRUND,
  ibanBerichtigen,
  ibanGueltig,
  kennungHash,
  kennungenVon,
  kontoKennung,
  kontoinhaber,
  vorbildAbgleich,
  vorbildZeile,
  vorbilderFuer,
  vorbilderSammeln
};

// Erzeugt aus Datei-Organizer lib/vorbild.ts (scripts/kern-js.mjs). Nicht von Hand ändern.
import { bankAusBlz, blzSchreibweise } from "./blz.js";
import { erkenneNummern, istTabellenkopf } from "./erkennen.js";
import { istGehaltsabrechnung } from "./gehalt.js";
import { absenderFuerKontoauszug, kontoKennung, kontoinhaber } from "./konto.js";
const VORBILD_FELDER = ["absender", "betrifft", "kategorie", "schriftstueck"];
const VORBILD_GRUND = "wie best\xE4tigtes Dokument";
const WEITER = {
  Konto: ["absender", "betrifft", "kategorie", "schriftstueck"],
  Personalnummer: ["absender", "betrifft", "kategorie", "schriftstueck"],
  // 0.4.57: die Betriebsnummer nennt den Arbeitgeber, steht aber auch in Briefen der Krankenkasse und bei jedem Kollegen → von selbst nur der Bereich, den Rest fragt die Karte (`gleicheFuerFeld`)
  Betriebsnummer: ["kategorie"],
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
  Betriebsnummer: "Betriebsnummer",
  Kundennummer: "Kundennummer",
  Vertragsnummer: "Vertrags-/Versicherungsnummer",
  Mitgliedsnummer: "Mitgliedsnummer",
  Steuernummer: "Steuernummer",
  Z\u00E4hlernummer: "Z\xE4hlernummer",
  Aktenzeichen: "Aktenzeichen",
  Kennzeichen: "Kennzeichen"
};
const norm = (s) => s.toUpperCase().replace(/[\s.\-/]/g, "");
import { ibanGueltig, ibanBerichtigen, kontoKennung as kontoKennung2, kontoinhaber as kontoinhaber2 } from "./konto.js";
const AUS_TEXT = /* @__PURE__ */ new WeakMap();
function ausText(d) {
  let v = AUS_TEXT.get(d);
  if (v) return v;
  const t = d.volltext || d.kopfText || "";
  v = /pers|mitarbeiter|betriebs/i.test(t) ? erkenneNummern(t).filter((n) => n.art === "Personalnummer" || n.art === "Betriebsnummer") : [];
  AUS_TEXT.set(d, v);
  return v;
}
function kennungGilt(k, arbeitgeber, d) {
  if (k.art !== "Personalnummer" || k.wert.length >= 6 || !arbeitgeber) return true;
  const glatt = (s) => s.toLocaleLowerCase("de").replace(/ä/g, "a").replace(/ö/g, "o").replace(/ü/g, "u").replace(/ß/g, "ss");
  const wort = glatt(arbeitgeber).split(/[^a-z0-9]+/).filter((w) => w.length >= 3).sort((a, b) => b.length - a.length)[0];
  return !wort || glatt(d.volltext || d.kopfText || "").includes(wort);
}
function kennungenVon(d) {
  const aus = [];
  const nummern = [...d.felder.nummern || []], kz = nummern.filter((n) => n.art === "Kennzeichen").length;
  nummern.push(...ausText(d).filter((n) => !nummern.some((x) => x.art === n.art)));
  for (const n of nummern) if (WEITER[n.art] && n.art !== "Konto") {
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
const leerWert = (v) => !v || istTabellenkopf(v) || /^(?:unbekannt|unklar|keine?|ohne|n\/a|-+|—|\?+)$/i.test(v.trim());
function vorbilderSammeln(dateien, o = {}) {
  var _a, _b, _c;
  const best = o.bestaetigt || bestaetigtVorgabe, jetzt = o.jetzt ?? Date.now();
  const neu = {};
  for (const d of dateien) {
    for (const k of kennungenVon(d)) {
      for (const f of WEITER[k.art]) {
        const w = d.felder[f];
        if (!w?.wert || leerWert(w.wert) || istVorbildWert(w)) continue;
        if (f === "absender" && absenderFuerKontoauszug(w.wert, d.volltext || d.kopfText || "", d.felder.schriftstueck?.wert) !== void 0) continue;
        const ja = best(d, f), kopf = !ja && k.art === "Konto" && w.sicher && w.quelle === "regel";
        if (!ja && !kopf) continue;
        const h = kennungHash(k), e = neu[h] || (neu[h] = { hand: {}, felder: {}, kopf: {}, von: d.name, art: k.art });
        if (ja) {
          if (!e.felder[f]?.size) e.von = d.name;
          ((_a = e.felder)[f] || (_a[f] = /* @__PURE__ */ new Set())).add(w.wert);
          if (vonHand(w)) {
            if (!e.hand[f] && e.felder[f].size > 1) e.von = d.name;
            ((_b = e.hand)[f] || (_b[f] = /* @__PURE__ */ new Set())).add(w.wert);
          }
        } else ((_c = e.kopf)[f] || (_c[f] = /* @__PURE__ */ new Set())).add(w.wert);
      }
    }
  }
  const aus = { ...o.speicher || {} };
  for (const [h, e] of Object.entries(neu)) {
    const felder = {}, streit = [];
    for (const f of VORBILD_FELDER) {
      const v = e.hand[f]?.size ? e.hand[f] : e.felder[f]?.size ? e.felder[f] : e.kopf[f];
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
  const roh = [];
  if (!globalThis.__zahlendreherAlt)
    for (const d of dateien) {
      const p = d.felder.betrifft;
      if (!p?.wert || leerWert(p.wert) || !best(d, "betrifft") || istVorbildWert(p)) continue;
      for (const k of kennungenVon(d)) roh.push({ art: k.art, wert: k.wert, person: p.wert, von: d.name });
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
      if (!e2 || !kennungGilt(k, e2.felder.absender, d)) continue;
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
        if (f === "absender" && absenderFuerKontoauszug(v, d.volltext || d.kopfText || "", (neu || d).felder.schriftstueck?.wert) !== void 0) continue;
        setze(f, { wert: v, sicher: true, quelle: "gelernt", grund: `${VORBILD_GRUND} \u201E${e2.von}\u201C \xB7 gleiche ${WORT[k.art] || k.art} ${kurzWert(k)}` });
      }
    }
    if (roh.length) for (const k of kennungenVon(d)) {
      if (speicher[kennungHash(k)]) continue;
      const c = roh.find((r) => r.art === k.art && r.von !== d.name && zahlendreher(k.wert, r.wert));
      if (!c) continue;
      const w = (neu || d).felder.betrifft;
      if (w?.wert && w.wert === c.person) continue;
      if (/^bitte prüfen/.test(w?.grund || "")) continue;
      setze("betrifft", { wert: w?.wert || "unbekannt", sicher: false, quelle: w?.quelle || "regel", grund: `bitte pr\xFCfen: ${WORT[k.art] || k.art} \u2026${k.wert.slice(-4)} fast wie \u2026${c.wert.slice(-4)} bei \u201E${c.von}\u201C (${c.person}) \u2013 Zahlendreher?` });
      break;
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
function gleicheFuerFeld(d, f, von, dateien, bestaetigt = bestaetigtVorgabe) {
  const zu = d.felder[f]?.wert;
  if (!zu || leerWert(zu)) return [];
  const klein = (s) => (s || "").toLocaleLowerCase("de").replace(/\s+/g, " ").trim(), lohn = (x) => istGehaltsabrechnung(x.volltext || x.kopfText || "");
  const eigene = kennungenVon(d).filter((k) => k.art === "Betriebsnummer" || WEITER[k.art].includes(f)), selbst = eigene.filter((k) => WEITER[k.art].includes(f)), ag = f === "absender" ? von : d.felder.absender?.wert, meinLohn = lohn(d);
  return dateien.flatMap((x) => {
    const w = x.felder[f];
    if (x.pfad === d.pfad || w?.wert === zu || vonHand(w)) return [];
    if (!bestaetigt(x, f) && !/bitte prüfen/.test(w?.grund || "") && (!w?.wert || !w.sicher || istVorbildWert(w)) && selbst.length) {
      if (kennungenVon(x).some((k2) => selbst.some((e) => e.art === k2.art && e.wert === k2.wert))) return [];
    }
    const k = kennungenVon(x).find((n) => eigene.some((e) => e.art === n.art && e.wert === n.wert) && kennungGilt(n, f === "absender" ? zu : ag, x));
    if (k && !(k.art === "Betriebsnummer" && f === "betrifft" && verschiedeneNummer(d, x))) return [{ pfad: x.pfad, alt: w?.wert || "", grund: `gleiche ${WORT[k.art] || k.art} ${kurzWert(k)}` }];
    if (meinLohn && f !== "schriftstueck" && klein(ag) && klein(x.felder.absender?.wert) === klein(ag) && lohn(x) && !(f === "betrifft" && verschiedeneNummer(d, x))) return [{ pfad: x.pfad, alt: w?.wert || "", grund: "gleicher Arbeitgeber" }];
    return [];
  });
}
const verschiedeneNummer = (a, b) => {
  const n = (d) => kennungenVon(d).find((k) => k.art === "Personalnummer")?.wert, x = n(a), y = n(b);
  return !!x && !!y && x !== y;
};
function zahlendreher(a, b) {
  a = norm(a);
  b = norm(b);
  if (a === b || a.length !== b.length || a.length < 6 || (a.match(/\d/g) || []).length < 5) return false;
  const anders = [...a].map((ch, i) => ch !== b[i] ? i : -1).filter((i) => i >= 0);
  if (anders.length === 1) return /\d/.test(a[anders[0]]) && /\d/.test(b[anders[0]]);
  return anders.length === 2 && anders[1] === anders[0] + 1 && a[anders[0]] === b[anders[1]] && a[anders[1]] === b[anders[0]];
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
    if (e && kennungGilt(k, e.felder.absender, d)) aus.push({ kennung: `gleiche ${WORT[k.art] || k.art}`, felder: e.felder });
  }
  return aus;
}
export {
  VORBILD_FELDER,
  VORBILD_GRUND,
  gleicheFuerFeld,
  ibanBerichtigen,
  ibanGueltig,
  kennungHash,
  kennungenVon,
  kontoKennung2 as kontoKennung,
  kontoinhaber2 as kontoinhaber,
  vorbildAbgleich,
  vorbildZeile,
  vorbilderFuer,
  vorbilderSammeln,
  zahlendreher
};

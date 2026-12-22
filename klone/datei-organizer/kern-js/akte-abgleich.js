// Erzeugt aus Datei-Organizer lib/akte-abgleich.ts (scripts/kern-js.mjs). Nicht von Hand ändern.
import { namensStamm } from "./aehnlich.js";
const LISTE_NAME = "fingerabdruecke-familienakte.json";
const LISTE_FACH = "familienakte";
const text = (v) => typeof v === "string" && v.trim() ? v.trim() : null;
const HEX64 = /^[0-9a-f]{64}$/;
function listeLesen(roh) {
  let o;
  try {
    o = JSON.parse(roh.replace(/^﻿/, ""));
  } catch {
    return { ok: false, hinweis: "Die Liste der Akte ist nicht lesbar." };
  }
  const r = o;
  if (!r || typeof r !== "object" || r.format !== "fingerabdruecke" || !Array.isArray(r.eintraege)) return { ok: false, hinweis: "Die Liste der Akte hat ein unbekanntes Format." };
  if (typeof r.fassung !== "number" || r.fassung < 1) return { ok: false, hinweis: "Die Liste der Akte hat keine g\xFCltige Fassung." };
  if (r.fassung > 1) return { ok: false, hinweis: "Die Liste der Akte ist neuer als dieser Organizer \u2013 bitte den Organizer aktualisieren. Bis dahin wird nicht mit der Akte abgeglichen." };
  const eintraege = [];
  for (const e of r.eintraege) {
    if (!e || typeof e !== "object") continue;
    const sha = text(e.sha256)?.toLowerCase();
    if (!sha || !HEX64.test(sha)) continue;
    const dat = text(e.datum), bv = text(e.bereinigtVon)?.toLowerCase();
    eintraege.push({
      sha256: sha,
      pdfKennung: text(e.pdfKennung)?.replace(/\s+/g, "").toLowerCase() || null,
      absender: text(e.absender),
      datum: dat && /^\d{4}-\d{2}-\d{2}$/.test(dat) ? dat : null,
      titel: text(e.titel),
      groesse: typeof e.groesse === "number" && e.groesse >= 0 ? e.groesse : null,
      ...bv && HEX64.test(bv) ? { bereinigtVon: bv } : {}
    });
  }
  return { ok: true, liste: { app: text(r.app) || "familienakte", stand: text(r.stand) || "", eintraege } };
}
function listenZusammen(listen) {
  if (!listen.length) return null;
  const m = /* @__PURE__ */ new Map();
  for (const l of listen) for (const e of l.eintraege) if (!m.has(e.sha256)) m.set(e.sha256, e);
  return { app: listen[0].app, stand: listen.map((l) => l.stand).sort().pop() || "", eintraege: [...m.values()] };
}
const klein = (s) => s.toLocaleLowerCase("de").replace(/[^a-z0-9äöüß]+/g, " ").trim();
const woerter = (s) => new Set(klein(s).split(" ").filter((w) => w.length > 1));
function titelAehnlich(a, b) {
  const x = klein(a), y = klein(b);
  if (x.length < 3 || y.length < 3) return false;
  if (x === y || Math.min(x.length, y.length) >= 6 && (x.includes(y) || y.includes(x))) return true;
  const wa = woerter(a), wb = woerter(b);
  if (!wa.size || !wb.size) return false;
  let gleich = 0;
  for (const w of wa) if (wb.has(w)) gleich++;
  return gleich >= 2 && gleich / Math.min(wa.size, wb.size) >= 0.5;
}
const titelVon = (d) => [namensStamm(d.name), d.innen?.titel, d.email?.betreff].filter((t) => !!t && t.trim().length >= 3);
const anzeige = (e) => e.titel || [e.absender, e.datum].filter(Boolean).join(", ") || "einer Datei";
const behaltenSchluessel = (d) => `${d.pfad}|${d.sha256 || ""}`;
function akteAbgleichen(dateien, liste, behalten = /* @__PURE__ */ new Set(), sauber = /* @__PURE__ */ new Map()) {
  if (!liste || !liste.eintraege.length) return dateien.map((d) => d.inAkte ? { ...d, inAkte: void 0 } : d);
  const nachSha = new Map(liste.eintraege.map((e) => [e.sha256, e]));
  const nachVorher = new Map(liste.eintraege.flatMap((e) => e.bereinigtVon ? [[e.bereinigtVon, e]] : []));
  const kennZahl = /* @__PURE__ */ new Map();
  for (const e of liste.eintraege) if (e.pdfKennung) kennZahl.set(e.pdfKennung, (kennZahl.get(e.pdfKennung) || 0) + 1);
  const nachKennung = /* @__PURE__ */ new Map();
  for (const e of liste.eintraege) if (e.pdfKennung && (kennZahl.get(e.pdfKennung) || 0) <= 20 && !nachKennung.has(e.pdfKennung)) nachKennung.set(e.pdfKennung, e);
  const nachAbsDatum = /* @__PURE__ */ new Map();
  for (const e of liste.eintraege) if (e.absender && e.datum && e.titel) {
    const k = `${klein(e.absender)}|${e.datum}`;
    const l = nachAbsDatum.get(k) || [];
    l.push(e);
    nachAbsDatum.set(k, l);
  }
  return dateien.map((d) => {
    let marke;
    const sha = d.sha256?.toLowerCase();
    const gleich = sha ? nachSha.get(sha) : void 0, kopie = sha && !gleich ? nachVorher.get(sha) || nachSha.get(sauber.get(sha) || "") : void 0;
    if (d.auffaellig) marke = void 0;
    else if (gleich) marke = { art: "gleich", titel: anzeige(gleich), grund: `gleicher Inhalt wie \u201E${anzeige(gleich)}\u201C in der Familienakte (Byte f\xFCr Byte)` };
    else if (kopie) marke = { art: "gleich", titel: anzeige(kopie), grund: `liegt als bereinigte Kopie \u201E${anzeige(kopie)}\u201C schon in der Familienakte` };
    else if (!behalten.has(behaltenSchluessel(d))) {
      const k = d.innen?.pdfKennung?.herkunft?.toLowerCase();
      const ueberKennung = k ? nachKennung.get(k) : void 0;
      if (ueberKennung) marke = { art: "aehnlich", titel: anzeige(ueberKennung), grund: `gleiche PDF-Kennung wie \u201E${anzeige(ueberKennung)}\u201C in der Familienakte \u2013 aus derselben Datei entstanden (andere Fassung)` };
      else {
        const abs = d.felder.absender?.wert, dat = d.felder.datum?.sicher !== false ? d.felder.datum?.wert?.slice(0, 10) : void 0;
        const kand = abs && dat ? nachAbsDatum.get(`${klein(abs)}|${dat}`) : void 0;
        const titel = kand ? titelVon(d) : [];
        const e = kand?.find((x) => titel.some((t) => titelAehnlich(t, x.titel)));
        if (e) marke = { art: "aehnlich", titel: anzeige(e), grund: `gleicher Absender, gleiches Datum und \xE4hnlicher Titel wie \u201E${anzeige(e)}\u201C in der Familienakte` };
      }
    }
    if (!marke) return d.inAkte ? { ...d, inAkte: void 0 } : d;
    return d.inAkte?.art === marke.art && d.inAkte.grund === marke.grund ? d : { ...d, inAkte: marke };
  });
}
const haeltAkteZurueck = (d) => !!d.inAkte;
export {
  LISTE_FACH,
  LISTE_NAME,
  akteAbgleichen,
  behaltenSchluessel,
  haeltAkteZurueck,
  listeLesen,
  listenZusammen,
  titelAehnlich
};

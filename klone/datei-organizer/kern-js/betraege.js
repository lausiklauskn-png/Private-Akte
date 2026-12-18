// Erzeugt aus Datei-Organizer lib/betraege.ts (scripts/kern-js.mjs). Nicht von Hand ändern.
const BETRAG_ROLLEN = ["auszahlung", "zu-zahlen", "erstattung", "nachzahlung", "offen", "brutto", "netto", "verpflegung", "retoure", "mwst", "gebuehr", "beitrag", "sonstiges"];
const ROLLE_ANZEIGE = {
  auszahlung: "Auszahlung",
  "zu-zahlen": "Zu zahlen",
  erstattung: "Erstattung",
  nachzahlung: "Nachzahlung",
  offen: "Offener Betrag",
  brutto: "Brutto",
  netto: "Netto",
  verpflegung: "Verpflegung",
  retoure: "Retoure",
  mwst: "MwSt",
  gebuehr: "Geb\xFChr",
  beitrag: "Beitrag",
  sonstiges: "Sonstiges"
};
const rolleAnzeige = (r) => ROLLE_ANZEIGE[r] || r;
function rolleAus(v) {
  const t = (v || "").trim().toLowerCase();
  const k = BETRAG_ROLLEN.find((r) => r === t) || Object.entries(ROLLE_ANZEIGE).find(([, a]) => a.toLowerCase() === t)?.[0];
  return k || null;
}
const ROLLEN = [
  { rolle: "verpflegung", muster: /verpflegung/i },
  { rolle: "retoure", muster: /retoure|gutschrift|erstattet\b|r(?:ü|ue)ckerstattung/i },
  { rolle: "erstattung", muster: /(?<!\p{L})(?:erstattung(?:sbetrag)?|zu erstatten|guthaben)(?!\p{L})/iu },
  { rolle: "nachzahlung", muster: /(?<!\p{L})(?:nachzahlung|nachzuzahlen|nachforderung)(?!\p{L})/iu },
  { rolle: "offen", muster: /offener betrag|noch offen|offen(?:er)? (?:posten|summe)|r(?:ü|ue)ckstand|f(?:ä|ae)lliger betrag/i },
  { rolle: "auszahlung", muster: /(?<!\p{L})(?:auszahlung(?:sbetrag)?|ausgezahlt)(?!\p{L}|\s+an\b)/iu },
  { rolle: "mwst", muster: /mwst|ust\b|umsatzsteuer|mehrwertsteuer/i },
  { rolle: "brutto", muster: /gesamt-?brutto|brutto-?bez(?:ü|ue)ge|brutto(?:betrag|lohn|gehalt)?\b/i, erste: true },
  { rolle: "netto", muster: /netto-?verdienst|netto-?bez(?:ü|ue)ge|netto(?:betrag|lohn|gehalt)?\b/i, erste: true },
  { rolle: "zu-zahlen", muster: /zu zahlen(?:der betrag)?|zahlbetrag|endbetrag|rechnungsbetrag|gesamtbetrag|gesamtsumme|noch zu zahlen/i }
];
const BETRAG = /(\d{1,3}(?:[.\s]\d{3})*,\d{2})(?!\d)/g;
const cent = (s) => Math.round(Number(s.replace(/[.\s]/g, "").replace(",", ".")) * 100);
const centText = (c) => `${(c / 100).toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} \u20AC`;
const centAus = (wert) => {
  const m = /(\d{1,3}(?:[.\s]\d{3})*,\d{2})/.exec(wert || "");
  return m ? cent(m[1]) : null;
};
function hauptRolle(art, betraege, gehalt = false) {
  const hat = (r) => betraege.some((b) => b.rolle === r);
  const a = (art || "").toLowerCase();
  if (gehalt || /abrechnung/.test(a) && hat("auszahlung")) return hat("auszahlung") ? "auszahlung" : void 0;
  if (/mahnung|zahlungserinnerung/.test(a)) return hat("offen") ? "offen" : hat("zu-zahlen") ? "zu-zahlen" : void 0;
  if (/bescheid/.test(a)) return hat("erstattung") ? "erstattung" : hat("nachzahlung") ? "nachzahlung" : hat("zu-zahlen") ? "zu-zahlen" : void 0;
  if (/rechnung|beleg|quittung|kassenbon/.test(a)) return hat("zu-zahlen") ? "zu-zahlen" : void 0;
  return void 0;
}
function betraegeLesen(text) {
  const funde = /* @__PURE__ */ new Map();
  (text || "").replace(/\r/g, "").split("\n").forEach((z, idx) => {
    if (/^\s*[|\s]*\d{1,2}\.\d{1,2}\.(?:\d{2,4})?\s/.test(z)) return;
    for (const m of z.matchAll(BETRAG)) {
      const vor = z.slice(Math.max(0, (m.index || 0) - 45), m.index || 0);
      const nach = z.slice((m.index || 0) + m[0].length, (m.index || 0) + m[0].length + 6);
      if (/\*\*/.test(vor.slice(-14)) || /^\s*DM\b/i.test(nach)) continue;
      let best = null;
      for (const r of ROLLEN) {
        const all = [...vor.matchAll(new RegExp(r.muster.source, r.muster.flags.includes("u") ? "giu" : "gi"))];
        const l = all[all.length - 1];
        if (l && (!best || (l.index || 0) > best.pos)) best = { r, pos: l.index || 0 };
      }
      if (!best) continue;
      if (/\d,\d{2}/.test(vor.slice(best.pos))) continue;
      const c = cent(m[1]);
      if (!c) continue;
      const alt = funde.get(best.r.rolle);
      if (!alt || !best.r.erste) funde.set(best.r.rolle, { cent: c, zeile: z.trim().slice(0, 80), idx });
    }
  });
  return [...funde.entries()].map(([rolle, f]) => ({ rolle, cent: f.cent, quelle: "regel", sicher: true, grund: `\u201E${f.zeile}\u201C` }));
}
export {
  BETRAG_ROLLEN,
  ROLLE_ANZEIGE,
  betraegeLesen,
  centAus,
  centText,
  hauptRolle,
  rolleAnzeige,
  rolleAus
};

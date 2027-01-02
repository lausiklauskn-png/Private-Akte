// Erzeugt aus Datei-Organizer lib/gehalt.ts (scripts/kern-js.mjs). Nicht von Hand ändern.
import { betragFunde, textFunde } from "./betraege.js";
const MON = ["januar", "februar", "m\xE4rz", "april", "mai", "juni", "juli", "august", "september", "oktober", "november", "dezember"];
const zeile = (t, wort) => {
  const re = new RegExp(`^\\s*(?:\\d{3,4}\\s+)?${wort}`, "i");
  const zeilen = t.split("\n"), alle = textFunde(t);
  for (let i = 0; i < zeilen.length; i++) {
    const z = zeilen[i], m = re.exec(z);
    if (!m) continue;
    const f = alle.filter((x) => x.zeile === i).find((x) => x.index >= m[0].length && !x.ohneCent);
    if (!f || !/^[^\d]{0,40}$/.test(z.slice(m[0].length, f.index))) continue;
    return f.sicher ? f.text : void 0;
  }
  return void 0;
};
const LOHN_TITEL = /(?:lohn|gehalts|entgelt|bezüge|bezuege|verdienst)[\p{L}]*\s*-?\s*(?:ab|be)rechnung|verdienst(?:bescheinigung|nachweis)|abrechnung der (?:brutto|bezüge|lohn|gehalts)/iu;
const DARLEHEN_TITEL = /^(?:[\p{L}-]+\s+){0,2}[\p{L}-]*(?:darlehens?|kredit|finanzierungs?)[\s-]*(?:vertrag|antrag|angebot|zusage|bestätigung|kündigung|abrechnung)/iu;
const darlehenTitel = (text) => {
  for (const z of text.split("\n").map((x) => x.trim()).filter(Boolean).slice(0, 10)) {
    const m = DARLEHEN_TITEL.exec(z);
    if (m && !/\b(bitte|senden|reichen|legen|ihre?n?)\b/i.test(m[0])) return m[0];
  }
  return null;
};
function nieLohn(text) {
  if (globalThis.__artLohnAlt) return false;
  const zeilen = text.split("\n").map((x) => x.trim()).filter(Boolean).slice(0, 12), titel = zeilen.findIndex((z, i) => LOHN_TITEL.test(z) && !/\b(bitte|letzten?|senden|reichen|legen|vorlage|prüfung)\b/i.test(z) && !(!echtAlt() && inAufzaehlung(zeilen, i)));
  if (darlehenTitel(text)) return true;
  if (titel >= 0) return false;
  if (zeilen.some((z) => z.length <= 80 && /^(?:[\p{L}-]+\s+){0,2}[\p{L}-]*bescheid\b/iu.test(z))) return true;
  if (!echtAlt() && kreditBrief(text)) return true;
  const t = text.toLowerCase(), nurKredit = /(?:effektiver?|gebundener)\s+(?:jahreszins|sollzins)|sollzins|darlehensnehmer|kreditnehmer|nettodarlehen/.test(t);
  return nurKredit && [/darlehen|kredit/, /tilgung/, /\braten?\b|ratenzahlung/, /jahreszins/, /sollzins/, /restschuld/, /(?:darlehens|kredit)(?:nehmer|betrag|summe)/].filter((r) => r.test(t)).length >= 3;
}
const echtAlt = () => !!globalThis.__echteLohnAlt;
const LOHN_PAPIER = /(?:gehalts|lohn|entgelt|verdienst|bezüge|lohn- und gehalts)-?\s?(?:abrechnung(?:en)?|nachweise?|bescheinigung(?:en)?|zettel)/iu;
const ANDERES_PAPIER = /personalausweis|reisepass|kontoausz[uü]g|selbstauskunft|schufa|arbeitsvertrag|mietvertrag|steuerbescheid|lohnsteuerbescheinigung|meldebescheinigung|mietschuldenfreiheit|nachweise?\b|\bkopien?\b|kündigung|geburtsurkunde|vollmacht|grundbuch|exposé|ausweis\b|antrag\b|formular/iu;
const ANFORDERN = /anlagen?\b|unterlagen|bitte|benötig|brauchen|(?:ein|nach|vor)(?:zu)?reichen|reichen sie|beifügen|beigefügt|beilegen|vorlegen|vorzulegen|(?:zurück|zu|über|ein)?senden|schicken|hochladen|mitbringen|folgende|checkliste|erforderlich|fehl(?:t|en)\b|nachweis|letzten?\b|\bder (?:letzten|vergangenen)/iu;
function inAufzaehlung(z, i) {
  if (/^\s*(?:[-–•*·☐□○▢✓xX]\s|\[\s?[xX]?\s?\]|\d{1,2}[.)]\s|[a-h]\)\s)/.test(z[i]) || ANFORDERN.test(z[i]) || ANDERES_PAPIER.test(z[i].replace(LOHN_PAPIER, " "))) return true;
  const betrag = (x) => !!x && GELD.test(x);
  for (let k = i - 1; k >= 0 && k >= i - 5; k--) {
    if (betrag(z[k])) break;
    if (/(?:anlagen?|unterlagen|nachweise|checkliste|folgende\w*|benötig\w*|(?:ein|nach)(?:zu)?reichen|beifügen|vorlegen)\b[^.]{0,40}:?\s*$/iu.test(z[k])) return true;
  }
  if (/^\s*(?:fehl(?:t|en)|brauchen|benötigen|bitte\b.*\b(?:einreichen|senden|schicken|abgeben|vorlegen|nachreichen|beifügen|beilegen|mitbringen)|liegt|einreichen|vorlegen|nachreichen)\b/i.test(z[i + 1] || "")) return true;
  if (new RegExp(`(?<![\\p{L}])(?:nach|laut|gem\xE4\xDF|lt\\.?|ihrer|seiner|deiner|einer|jeder|n\xE4chsten)\\s+(?:\\p{L}+\\s+)?${LOHN_PAPIER.source}`, "iu").test(z[i])) return true;
  return nebenPapier(z, i);
}
function nebenPapier(z, i) {
  for (const k of [i - 1, i + 1, i + 2]) if (z[k] && z[k].length <= 70 && !GELD.test(z[k]) && /^\W*(?:\p{L}+\s+){0,2}(?:(?:gehalts|lohn|entgelt)abrechnungen|personalausweis|reisepass|kontoauszüge|selbstauskunft|schufa|arbeitsvertrag|mietvertrag|steuerbescheid|mietschuldenfreiheit|kündigung)/iu.test(z[k])) return true;
  return false;
}
const GELD = /(?<![\d.,])\d[\dOo]{0,2}(?:[., ]?[\dOo]{3})*\s?[.,]\s?[\dOo]{2}(?![\d])(?!\s?%)(?!\.\d)/;
const LOHN_ZEILEN = [
  /br[uü]tt[o0]|\bbrut\b|gr[o0]ss\s+(?:pay|earnings)|^\s*gross\b/i,
  /nett[o0]|net\s+pay|^\s*net\b/i,
  /l[o0]h[nr]\s?-?steuer(?!-?\s?(?:klasse|karte|besch|id))|\bLSt\b|kirchenst|solidarit|steuerrechtl|income\s+tax|federal\s+tax|\bPAYE\b|\btax\b/i,
  /(?:k[rn]a[nr]ke[nr]|re[nr]te[nr]|pflege|arbeitsl(?:ose[nr])?|s[o0]zial)[-.\s]?vers|\b[KRAP]V\b|\bSV\b|SV-?(?:rechtl|beitr|anteil)|national\s+insurance|social\s+security/i,
  /ausz[ao]hl|[uü]berweis|zahlbetrag|ausgezahlt|amount\s+paid/i,
  /grund(?:gehalt|lohn|verg)|stundenlohn|monatslohn|monatsgehalt|festlohn|aushilfslohn|tarifgehalt|tabellenentgelt|ausbildungsverg|vergütung|arbeitsentgelt|^\s*(?:\d{3,4}\s+)?(?:gehalt|lohn|entgelt)\b/i
];
function lohnZeilen(z) {
  const nurBetrag = (x) => !!x && /^\s*[-+]?[\dOo.,\s]+(?:EUR|€|DM)?\s*$/i.test(x) && GELD.test(x), spalte = /* @__PURE__ */ new Set();
  for (let i = 0; i < z.length; i++) if (nurBetrag(z[i]) && !nurBetrag(z[i - 1])) {
    let n = 1;
    while (nurBetrag(z[i + n])) n++;
    if (n >= 3) for (let k = i - 1; k >= 0 && k >= i - n && !GELD.test(z[k]); k--) spalte.add(k);
  }
  return LOHN_ZEILEN.map((r) => z.some((x, i) => {
    if (!r.test(x) || /anmeldung|beitragsnachweis|honorar/i.test(x)) return false;
    return GELD.test(x) || spalte.has(i) || /^\s*[-+]?\d/.test(z[i + 1] || "") && GELD.test(z[i + 1]);
  }));
}
const RECHNUNG_TITEL = /^\s*(?:rechnung|invoice)\b|(?<!ab)rechnung\s*(?:nr|nummer|-nr)|(?<!ab)rechnungsnummer|(?<!ab)rechnungsbetrag/im;
const STEUER_AUSWEIS = /(?<![\p{L}])(?:umsatzsteuer|ust|mwst)\.?\s+\d|\d\s?%\s*(?:umsatzsteuer|ust|mwst)/iu;
const lohnRechnung = (text, z = zeilenVon(text)) => {
  if (RECHNUNG_TITEL.test(text)) return true;
  if (!STEUER_AUSWEIS.test(text)) return false;
  const an = lohnZeilen(z);
  return /honorar|nettobetrag|endbetrag|zahlbar|zu zahlen|je (?:abrechnung|arbeitnehmer)/i.test(text) || !((an[2] && an[3] || an.filter(Boolean).length >= 5) && blattUeberschrift(z) >= 0);
};
const BRIEF_FORM = /sehr geehrte|^\s*(?:guten tag|hallo|liebe[rs]?)\b|mit freundlichen grüßen|freundliche grüße|viele grüße/im;
const ERSATZ_LEISTUNG = /(?:kranken|eltern|mutterschafts|übergangs|arbeitslosen|verletzten|pflegeunterstützungs|kurzarbeiter|insolvenz)geld|rentenanpassung|rentenbescheid|anpassung ihrer rente|regelentgelt|kontoauszug|kontostand|selbstauskunft|bewilligung/i;
function istEchteAbrechnung(text) {
  if (!text) return false;
  const alt = `${!!globalThis.__artLohnAlt}`;
  if (echtZuletzt?.text !== text || echtZuletzt.alt !== alt) echtZuletzt = { text, alt, w: echtLesen(text) };
  return echtZuletzt.w;
}
let echtZuletzt = null;
function echtLesen(text) {
  if (nieLohn(text) || istLohnsteuerBeleg(text) || istMeldebescheinigung(text)) return false;
  const z = zeilenVon(text), an = lohnZeilen(z), n = an.filter(Boolean).length;
  if (lohnRechnung(text, z)) return false;
  const brief = BRIEF_FORM.test(text), ti = blattUeberschrift(z);
  if (ti >= 0 && n >= 1 && monate(z[ti]).length > 0 && z[ti].trim().length <= 70 && z.slice(0, 25).some((x) => /pers(?:onal)?[.\s-]*(?:nr|nummer)/i.test(x))) return true;
  if (ti >= 0) return n >= (/\bihre[rn]?\b/i.test(z[ti]) ? 4 : brief ? 3 : 2) || n === 1 && !brief && z.slice(0, 40).some((x) => MONAT_ETIKETT.some((r) => r.test(x)) && monate(x, true).length > 0);
  if (n >= 3 && (an[2] || an[3]) && !brief && z.slice(0, 6).some((x) => /(?<![\p{L}])abrechnung\b/iu.test(x) && monate(x).length > 0)) return true;
  return n >= 4 && an[0] && (an[2] || an[3]) && (!brief || n >= 5 && an[1] && an[2] && an[3] && z.some((x) => LOHN_PAPIER.test(x) && monate(x).length > 0)) && !ERSATZ_LEISTUNG.test(z.slice(0, 12).join("\n"));
}
const lohnUeberschrift = (z) => z.slice(0, 25).findIndex((x, i) => (titelZeile(x) || /abrechnung\b.*(?:geringfügig|minijob|aushilfe)/i.test(x) && !SATZ.test(x)) && !inAufzaehlung(z, i));
const blattUeberschrift = (z) => {
  const k = lohnUeberschrift(z);
  if (k >= 0) return k;
  const ab = Math.max(25, z.length - 8), e = z.slice(ab).findIndex((x, i) => x.trim().length <= 60 && titelZeile(x) && [x, z[ab + i + 1] || ""].some((y) => monate(y).length > 0 || zeitraumMonat(y)) && !inAufzaehlung(z, ab + i));
  return e < 0 ? -1 : ab + e;
};
const traegtLohnUeberschrift = (text) => lohnUeberschrift(zeilenVon(text)) >= 0;
function lohnErwaehnungWeg(text, ganz = text) {
  if (echtAlt() || !LOHN_PAPIER.test(text) || istEchteAbrechnung(ganz) || istLohnsteuerBeleg(ganz)) return text;
  if (RECHNUNG_TITEL.test(ganz)) return text.replace(new RegExp(`(?:je|pro)\\s+abrechnung|${LOHN_PAPIER.source}`, "giu"), " ");
  if (lohnRechnung(ganz)) return text;
  const z = zeilenVon(ganz);
  if (!nieLohn(ganz) && lohnUeberschrift(z) >= 0 && (!BRIEF_FORM.test(ganz) || lohnZeilen(z).some(Boolean))) return text;
  return ohneListenpapiere(text).replace(new RegExp(LOHN_PAPIER.source, "giu"), " ");
}
function ohneListenpapiere(text) {
  const z = text.split("\n"), papier = /(?<![\p{L}])(?:kontoausz[uü]ge?n?|arbeitsvertr[aä]ge?s?|mietvertr[aä]ge?s?|kaufvertr[aä]ge?s?|\p{L}*bescheid(?:e[sn]?)?|(?:lohnsteuer|melde|arbeits|mietschuldenfreiheits)bescheinigung(?:en)?|grundbuchauszug|geburtsurkunde)(?![\p{L}])/giu;
  return z.map((x, i) => inAufzaehlung(z, i) ? x.replace(papier, " ") : x).join("\n");
}
const KREDIT_KOPF = /darlehen|(?<![\p{L}])(?:\p{L}+)?kredit(?!karte|orisch|or)|umschuldung|(?:bau|anschluss|immobilien|auto|kauf)?finanzierung|restschuld|ratenschutz|ratenkauf/iu;
function kreditBrief(text) {
  const z = text.split("\n").map((x) => x.trim()).filter(Boolean), m = KREDIT_KOPF.exec(z.slice(0, 14).filter((x) => !LOHN_ZEILEN.some((r) => r.test(x) && GELD.test(x))).join("\n"));
  if (!m) return null;
  const an = lohnZeilen(z);
  if (an[2] && an[3]) return null;
  const t = text.toLowerCase(), n = [/darlehens?|kredit(?!karte)/, /\b(?:monats|monatliche\s+|kredit|darlehens)?raten?\b/, /laufzeit/, /tilgung/, /zins/, /restschuld|ablöse/, /(?:darlehens|kredit|finanzierungs)(?:betrag|summe|nehmer|vertrag|antrag)|umschuldung/].filter((r) => r.test(t)).length;
  return n >= 3 ? m[0].trim() : null;
}
function nenntLohnwerte(text) {
  if (nieLohn(text)) return false;
  const t = text.toLowerCase(), kopf = t.split("\n").slice(0, 8).join("\n");
  if (/(kranken|eltern|mutterschafts|übergangs|arbeitslosen)geld/.test(kopf) && /bescheid|bewilligung/.test(kopf) || /\barbeitsvertrag\b|\banstellungsvertrag\b/.test(kopf)) return false;
  return /(brutto|bezüge|entgelt|bruttolohn)/.test(t) && /(netto|auszahlung)/.test(t) && /(lohnsteuer|rentenversicherung|krankenversicherung|sv-nummer|sozialversicherung)/.test(t);
}
function istGehaltsabrechnung(text) {
  if (echtAlt()) return nenntLohnwerte(text);
  return istEchteAbrechnung(text) && (nenntLohnwerte(text) || !/renten-?\s?abrechnung|pensionsabrechnung|versorgungs(?:abrechnung|bez(?:ü|ue)ge)/i.test(text.slice(0, 1500)));
}
function istLohnsteuerBeleg(text) {
  const kopf = text.split("\n").map((z) => z.trim()).filter(Boolean).slice(0, 15);
  return kopf.some((z) => /^(ausdruck der\s+)?(elektronischen?\s+)?lohn\s*steuer\s*-?\s*(b\s*e\s*s\s*c\s*h\s*e\s*i\s*n\s*i\s*g\s*u\s*n\s*g|k\s*a\s*r\s*t\s*e)(?![\p{L}])/iu.test(z) && !/\b(bitte|senden|reichen|fehlt|benötig)/i.test(z));
}
function istMeldebescheinigung(text) {
  const kopf = text.split("\n").map((z) => z.trim()).filter(Boolean).slice(0, 6);
  return kopf.some((z) => /^meldebescheinigung\s+zur\s+sozialversicherung\b/i.test(z) && !/\b(bitte|senden|reichen|fehlt|benötig)/i.test(z));
}
function meldeAbsender(text) {
  const ag = arbeitgeberZeile(text);
  if (ag) return ag;
  const z = text.split("\n").map((x) => x.trim()).filter(Boolean).slice(0, 12);
  const kk = z.find((x) => /\b(krankenkasse|AOK|BKK|IKK|DAK|Barmer|Techniker Krankenkasse|Ersatzkasse|Knappschaft)\b/i.test(x) && x.length <= 80 && !/^meldebescheinigung/i.test(x));
  return kk ? kk.replace(/\s+/g, " ").trim() : null;
}
function arbeitgeberZeile(text) {
  const z = text.split("\n").map((x) => x.trim()).filter(Boolean).slice(0, 12);
  const feld = z.map((x) => /\barbeitgeber\s*:\s*(.{3,80}?)(?=\s{2,}|\s*[,;·|]|\s+arbeitnehmer|$)/i.exec(x)?.[1]).find(Boolean);
  const mitForm = feld || z.find((x) => (/\b(gmbh|mbh|gbr)\b/i.test(x) || /\b(AG|KG|OHG|UG|SE|e\.\s?K\.|e\.\s?V\.)(?![\p{L}])/u.test(x)) && !/finanzamt|krankenkasse/i.test(x));
  if (!mitForm) return null;
  return mitForm.replace(/^\W*[\p{L}/-]*abrechnung\s+(?:\d{1,2}[\s/.-]+)?(?:\d{4}\s+)?(?=\p{L})/iu, "").replace(/(\b(?:gmbh|mbh|gbr|AG|KG|OHG|UG|SE|e\.\s?K\.|e\.\s?V\.))\s+[-–—\d].*$/iu, "$1").replace(/^.*?\barbeitgeber\s*:\s*/i, "").split(/\s*[,·|;]\s*|\s{2,}|\s+arbeitnehmer\b/i)[0].replace(/\s+/g, " ").trim().slice(0, 80) || null;
}
const LOHN_WORT = /\b(lohnsteuer|steuerklasse|sozialversicherung|rentenversicherung|arbeitslosenversicherung|pflegeversicherung|solidarit(ä|ae)tszuschlag|kirchensteuer|arbeitslohn|bruttolohn|nettolohn|bruttoarbeitslohn|monatslohn|stundenlohn|entgelt\w*|gehalt\w*|lohnabrechnung|arbeitgeber\w*|arbeitnehmer\w*|personalnummer|sv-?nummer|kinderfreibetr(a|ä)g\w*)\b/gi;
function lohnWoerter(text) {
  return new Set((text.match(LOHN_WORT) || []).map((w) => w.toLowerCase().replace(/ae/g, "\xE4"))).size;
}
const hatRechnungsMerkmal = (text) => /(umsatzsteuer|\bust\b|\bust[.-]|mwst|mehrwertsteuer|(?<!ab)rechnungsbetrag|(?<!ab)rechnung\s*(nr|nummer|-nr)|zzgl\.?)/i.test(text);
function rechnungIstLohn(text) {
  if (hatRechnungsMerkmal(text) || nieLohn(text)) return false;
  return lohnWoerter(text) >= 2 && /\b(lohnsteuer|steuerklasse|monatslohn|stundenlohn|bruttolohn|nettolohn|gehalt\b|gehaltsabrechnung|lohnabrechnung|entgeltabrechnung)\b/i.test(text);
}
const lohnDatumAlt = () => !!globalThis.__lohnDatumAlt;
const zwei = (n) => String(n).padStart(2, "0");
const monatsLetzter = (m) => `${m}-${zwei(new Date(Date.UTC(Number(m.slice(0, 4)), Number(m.slice(5, 7)), 0)).getUTCDate())}`;
const jahrVoll = (r) => {
  const n = Number(r);
  return r.length === 4 ? n : (n <= (/* @__PURE__ */ new Date()).getFullYear() % 100 + 1 ? 2e3 : 1900) + n;
};
const ziffernGerade = (z) => z.replace(/(?<![\p{L}])[\dOoIl|S]+(?:[./-][\dOoIl|S]+)+(?![\p{L}])|(?<![\p{L}\d])[12][\dOo]{3}(?![\p{L}\d])/gu, (t) => /\d/.test(t) ? t.replace(/[Oo]/g, "0").replace(/[Il|]/g, "1").replace(/S/g, "5") : t);
const falten = (w) => w.toLowerCase().replace(/ä/g, "a").replace(/ö/g, "o").replace(/ü/g, "u").replace(/ß/g, "ss").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/0/g, "o").replace(/[1l|!]/g, "i").replace(/5/g, "s").replace(/8/g, "b");
function etwa(text, wort, fehler) {
  if (text.includes(wort)) return true;
  if (!fehler) return false;
  const teil = Math.floor(wort.length / (fehler + 1));
  if (!Array.from({ length: fehler + 1 }, (_, i) => wort.slice(i * teil, i === fehler ? void 0 : (i + 1) * teil)).some((x) => text.includes(x))) return false;
  let v = Array.from({ length: wort.length + 1 }, (_, i) => i);
  for (const c of text) {
    const n = [0];
    for (let i = 1; i <= wort.length; i++) n[i] = Math.min(v[i] + 1, n[i - 1] + 1, v[i - 1] + (wort[i - 1] === c ? 0 : 1));
    if (n[wort.length] <= fehler) return true;
    v = n;
  }
  return false;
}
const MONAT_FORMEN = [
  ["januar", 1],
  ["jan", 1],
  ["janner", 1],
  ["january", 1],
  ["februar", 2],
  ["feb", 2],
  ["februari", 2],
  ["february", 2],
  ["marz", 3],
  ["maerz", 3],
  ["mrz", 3],
  ["mar", 3],
  ["march", 3],
  ["april", 4],
  ["apr", 4],
  ["mai", 5],
  ["may", 5],
  ["juni", 6],
  ["jun", 6],
  ["june", 6],
  ["juli", 7],
  ["jul", 7],
  ["july", 7],
  ["august", 8],
  ["aug", 8],
  ["september", 9],
  ["sept", 9],
  ["sep", 9],
  ["oktober", 10],
  ["okt", 10],
  ["october", 10],
  ["oct", 10],
  ["november", 11],
  ["nov", 11],
  ["dezember", 12],
  ["dez", 12],
  ["december", 12],
  ["dec", 12]
].map(([w, n]) => [falten(w), n]);
function monatZahl(roh) {
  const w = falten(roh.replace(/\.$/, ""));
  const g = MONAT_FORMEN.find(([f]) => f === w || f === w.replace(/rn/g, "m"));
  if (g) return g[1];
  return w.length < 6 ? 0 : MONAT_FORMEN.find(([f]) => f.length >= 6 && Math.abs(f.length - w.length) <= 1 && etwa(w, f, 1))?.[1] || 0;
}
const TITEL = [
  ["gehaltsabrechnung", 2],
  ["verdienstabrechnung", 2],
  ["entgeltabrechnung", 2],
  ["verg\xFCtungsabrechnung", 2],
  ["lohnabrechnung", 1],
  ["lohnundgehaltsabrechnung", 2],
  ["bez\xFCgeabrechnung", 0],
  ["besoldungsabrechnung", 1],
  ["versorgungsabrechnung", 1],
  ["rentenabrechnung", 0],
  ["pensionsabrechnung", 0],
  ["betriebsrentenabrechnung", 1],
  ["bez\xFCgemitteilung", 1],
  ["gehaltsmitteilung", 1],
  ["entgeltnachweis", 1],
  ["entgeltmitteilung", 1],
  ["abrechnungderausbildungsverg\xFCtung", 2],
  ["verdienstnachweis", 1],
  ["gehaltsnachweis", 1],
  ["lohnzettel", 0],
  ["gehaltszettel", 0],
  ["abrechnungderbruttonettobez\xFCge", 3],
  ["abrechnungderbez\xFCge", 1],
  ["abrechnungderversorgungsbez\xFCge", 2],
  ["lohngehaltsabrechnung", 2],
  ["entgeltberechnung", 0],
  ["payslip", 0],
  ["salarystatement", 1],
  ["earningsstatement", 1],
  ["paystatement", 0],
  ["payrollstatement", 1],
  ["paystub", 0]
].map(([w, n]) => [falten(w), n]);
const SATZ = /\b(?:bitte|anbei|senden|sende|reichen|einreichen|legen|vorlage|vorlegen|prüfung|prüfen|letzten?|erhalten|benötigen|beigefügt|anlagen?|erstellung|pauschale|je|pro|attached|please|guthaben|online)\b/i;
const KEIN_TITEL = /rentenbezugsmitteilung|^\s*(?:gez\b|i\.\s?[AV]\.)/i;
const titelZeile = (z) => {
  if (z.length > 120 || SATZ.test(z) || KEIN_TITEL.test(z)) return false;
  const f = falten(z).replace(/[^a-z]/g, "");
  return f.length >= 7 && TITEL.some(([w, n]) => etwa(f, w, n));
};
const LOHN_WORTE = [/brutto|\bgross\b/i, /netto|\bnet\s+pay\b/i, /auszahlung|überweisung|zahlbetrag|amount\s+paid/i, /lohnsteuer|\bLSt\b|income\s+tax|\bPAYE\b|\btax\b/i, /steuerklasse|st\.?\s?kl|tax\s+code|tax\s+class/i, /rentenvers|krankenvers|sozialvers|\bSV-|\bKV\b|pension|national\s+insurance|social\s+security/i, /pers(?:onal)?\.?[\s-]*(?:nr|nummer)|employee\s+(?:no|number|id)/i, /versorgungsbez|rentenbetrag|monatsrente/i];
const ART_LOHN = /^(?:lohn|gehalts|entgelt|verdienst|bez(?:ü|ue)ge|besoldungs|versorgungs|renten|pensions|lohn- und gehalts)-?\s?(?:abrechnung|mitteilung)\b/i;
const gueltig = (j, m, t) => j >= 1950 && j <= 2100 && m >= 1 && m <= 12 && t >= 1 && t <= new Date(Date.UTC(j, m, 0)).getUTCDate() ? `${j}-${zwei(m)}-${zwei(t)}` : null;
function tage(z) {
  const aus = [], dazu = (iso, m) => {
    const von = m.index, bis = von + m[0].length;
    if (iso && !aus.some((x) => von < x.bis && bis > x.von)) aus.push({ iso, von, bis });
  };
  for (const m of z.matchAll(/(?<![\d./-])(\d{4})-(\d{1,2})-(\d{1,2})(?!\d)/g)) dazu(gueltig(Number(m[1]), Number(m[2]), Number(m[3])), m);
  for (const m of z.matchAll(/(?<![\d])(\d{1,2})\s?([./-])\s?(\d{1,2})\s?\2\s?(\d{4}|\d{2})(?!\d)/g)) {
    const j = jahrVoll(m[4]);
    dazu(gueltig(j, Number(m[3]), Number(m[1])) || (m[2] === "/" ? gueltig(j, Number(m[1]), Number(m[3])) : null), m);
  }
  for (const m of z.matchAll(/(?<!\d)(\d{1,2})(?:\.|st|nd|rd|th)?\s?([\p{L}|01]{3,10})\.?,?\s(\d{4})(?!\d)/gu)) dazu(gueltig(Number(m[3]), monatZahl(m[2]), Number(m[1])), m);
  return aus.sort((a, b) => a.von - b.von);
}
const monatOk = (j, m) => m >= 1 && m <= 12 && j >= 1950 && j <= 2100 ? `${j}-${zwei(m)}` : null;
function monate(z, kurz = false) {
  const belegt = tage(z), aus = [], dazu = (w, von, lang) => {
    const bis = von + lang;
    if (w && !belegt.some((x) => von < x.bis && bis > x.von) && !aus.some((x) => von < x.bis && bis > x.von)) aus.push({ monat: w, von, bis });
  };
  for (const m of z.matchAll(kurz ? /(?<![\p{L}\d])([\p{L}][\p{L}01|]{2,9})\.?\s*[-/']?\s*((?:19|20)\d{2}|\d{2})(?![\d.,/-]\d|\d)/gu : /(?<![\p{L}\d])([\p{L}][\p{L}01|]{2,9})\.?\s*[-/]?\s*((?:19|20)\d{2})(?![\d.,/-]\d|\d)/gu)) {
    const n = monatZahl(m[1]);
    if (n) dazu(monatOk(jahrVoll(m[2]), n), m.index, m[0].length);
  }
  for (const m of z.matchAll(/(?<![\d.,/-])(\d{1,2})\s?[./-]\s?((?:19|20)\d{2})(?![\d]|[./,-]\d)/g)) dazu(monatOk(Number(m[2]), Number(m[1])), m.index, m[0].length);
  for (const m of z.matchAll(/(?<![\d.,/-])((?:19|20)\d{2})\s?[./-]\s?(\d{1,2})(?![\d]|[./,-]\d)/g)) dazu(monatOk(Number(m[1]), Number(m[2])), m.index, m[0].length);
  if (kurz) for (const m of z.matchAll(/(?<![\d.,/-])(\d{1,2})\s?[/]\s?(\d{2})(?![\d]|[./,-]\d)/g)) dazu(monatOk(jahrVoll(m[2]), Number(m[1])), m.index, m[0].length);
  if (kurz) for (const m of z.matchAll(/(?<![\d.,/-])((?:19|20)\d{2})(0[1-9]|1[0-2])(?![\d]|[./,-]\d)/g)) dazu(monatOk(Number(m[1]), Number(m[2])), m.index, m[0].length);
  return aus.sort((a, b) => a.von - b.von);
}
function zeitraumMonat(z) {
  const teil = z.replace(/(?<!\d)(\d{1,2})\.\s?(?:(\d{1,2})\.)?\s?(-|–|—|bis)\s?(\d{1,2})\.\s?(\d{1,2})\.\s?(\d{4})(?!\d)/gi, (_, t1, m1, _s, t2, m2, j) => {
    const jahr = m1 && Number(m1) > Number(m2) ? Number(j) - 1 : j;
    return `${t1}.${m1 || m2}.${jahr} - ${t2}.${m2}.${j}`;
  });
  const t = tage(teil);
  for (let i = 0; i + 1 < t.length; i++) if (/^\s*(?:-|–|—|~|bis(?:\s+zum)?|to|until|through):?\s*$/i.test(teil.slice(t[i].bis, t[i + 1].von))) {
    let a = t[i].iso, b = t[i + 1].iso;
    const us = (x) => gueltig(Number(x.slice(0, 4)), Number(x.slice(8)), Number(x.slice(5, 7)));
    if (a.slice(8) === "01" && b < a) continue;
    if (/\//.test(teil.slice(t[i].von, t[i].bis)) && a.slice(0, 7) !== b.slice(0, 7) && us(a)?.slice(0, 7) === b.slice(0, 7)) a = us(a);
    const tageLang = (Date.parse(b) - Date.parse(a)) / 864e5;
    if (tageLang >= 0 && tageLang <= 31) return b.slice(0, 7);
    b = "";
  }
  return null;
}
const NIE_WORT = String.raw`(?:e[il1|][nr]|aus)[\s./-]*(?:und\s+)?(?:aus)?tr[il1|]tts?(?:s?datum)?|eintr\.?|austr\.?|geb(?:urts?)?[\s.-]*(?:datum|tag|dat\.?)?|geboren(?:\s+am)?|g[üu]ltig(?:\s+(?:ab|seit|bis|von))?|tarif(?:lich)?(?:\s+(?:ab|seit|vom))?|(?:steuer|lohn|tarif|gehalts|entgelt)[\s-]?(?:klasse|gruppe|stufe)[^\d]{0,20}(?:ab|seit)|betriebszugeh[öo]rigkeit|besch[äa]ftigt\s+(?:ab|seit)|befristet|probezeit|jubil[äa]um\w*|st(?:eu)?er\s?karte|freibetrag|vertragsbeginn|rentenbeginn|beginn|stufenaufstieg|hire\s+date|start\s+date|date\s+of\s+(?:birth|joining|hire)|d\.?o\.?b\.?|joined|(?:ab|seit|since|from)`;
const NIE_DAVOR = new RegExp(String.raw`(?:^|[^\p{L}])(?:${NIE_WORT})[\s.:;|/*()-]*(?:am|dem|den|zum|vom|on)?[\s.:|]*$`, "iu"), NIE_KOPF = new RegExp(String.raw`(?:^|[^\p{L}])(?:e[il1|][nr]tr[il1|]tts?(?:datum)?|konzerneintritt|austritt(?:sdatum)?|geburts?[\s.-]*(?:datum|tag|dat\.?)|geb\.?[\s-]*dat\w*|g[üu]ltig\s+ab|tarif\s+ab|date\s+of\s+birth|hire\s+date|start\s+date)(?![\p{L}])`, "iu");
const ANDERER_MONAT = /r[üu]ckrechnung|nachberechnung|nachzahlung|nachverrechnung|korrektur|vormonat|aus\s+abrechnung|kumuliert|kumul|jahressumme|jahreswerte|resturlaub|urlaubsanspruch|lstb|lohnsteuer-?bescheinigung|year\s+to\s+date|\bytd\b/i;
const NEBEN = /(?:druck\w*|version|stand|formular\w*|erstellt(?:\s+am)?|(?<![\p{L}])datum|ausgabe)[\s.:/-]*$/iu;
function nieSpalte(z, i) {
  const wert = (x) => !!x && x.trim().length <= 24 && !/\p{L}{3}/u.test(x);
  if (!wert(z[i])) return false;
  let a = i, b = i;
  while (wert(z[a - 1])) a--;
  while (wert(z[b + 1])) b++;
  const n = b - a + 1, felder = z.slice(Math.max(0, a - n), a);
  if (!felder.length || felder.some((x) => x.length > 40)) return false;
  return NIE_KOPF.test(felder[i - a] || "") || felder.some((x) => NIE_KOPF.test(x)) && !felder.some((x) => /(?<!\p{L})(?:datum|zahltag|abrechnungs(?:tag|datum))/iu.test(x));
}
function nie(zeilen, i, von, monat = false) {
  const davor = zeilen[i].slice(Math.max(0, von - 48), von);
  if (NIE_DAVOR.test(davor) || /konzerneintritt\w*[\s.:|]*$/i.test(davor)) return true;
  if (!monat && !rechnungAlt() && nieSpalte(zeilen, i)) return true;
  const kopf = zeilen[i - 1] || "";
  return !/[\p{L}]{4,}[\s.:]*$/u.test(davor.trim()) && NIE_KOPF.test(kopf) && !tage(kopf).length && !monate(kopf).length && !/\b(?:abrechnungs(?:tag|datum)|zahl|auszahlungs)/i.test(kopf) && !(monat && MONAT_ETIKETT.some((r) => r.test(kopf)));
}
const LANGE = /(?<!\b(?:die|der|den|dem|das|[Ii]hre[rnms]?|[Dd]eine[rnms]?|meine[rnms]?|eine[rnms]?|zur|diese[rnms]?|letzte[rnms]?|und|von|mit|für|je|pro|als)\s)(?<=\s)(?=(?:Abrechnung der|Gehaltsabr|Lohnabr|Lohn- und|Entgeltabr|Verdienstabr|Bezügemitt|Personal|Pers\.|Eintritt|Geburts|Geb\.|Steuerklasse|Abrechnungs(?:monat|zeitraum)|Zeitraum|Zahltag|Lohnsteuer|Gesamt-?[Bb]rutto|Payslip|Pay (?:Slip|Period|Date)|Employee|Hire Date)\b|(?:Gehalts|Lohn|Entgelt|Verdienst)abrechnung\b)/g;
const zeilenVon = (text) => text.replace(/\r/g, "").split("\n").flatMap((z) => z.length > 120 ? z.split(LANGE) : [z]).map((z) => ziffernGerade(z.replace(/[\t\u00a0]+/g, " "))).filter((z) => z.trim());
const MONAT_ETIKETT = [
  /(?:abr(?:echnungs|\.|echn\.)?|lohn|gehalts|entgelt|verdienst|bez(?:ü|u|ue)ge|zahl|auszahlungs)[\s-]*mon(?:at)?\b\.?(?:\s*\/\s*jahr)?|pay(?:roll)?\s+month/i,
  /(?:abrechnungs|entgelt|lohn|bezugs|verdienst)[\s-]*(?:zeitraum|periode)|pay(?:roll)?\s+period|period\s+(?:covered|ending)|(?:^|[^\p{L}])zeitraum/iu,
  /(?:^|[^\p{L}])(?:für\s+(?:den\s+)?monat|monat(?:\s*\/\s*jahr)?|periode|month|period)(?![\p{L}])/iu
];
const ZAHLTAG = /(?:zahl(?:ungs)?tag|auszahlungs?(?:tag|datum)|ausgezahlt\s+am|auszahlung\s+(?:am|zum)|überweisung\s+(?:am|zum)|überwiesen\s+am|abrechnungs(?:tag|datum)|abrechnung\s+vom|valuta|wertstellung|pay(?:ment)?\s+date)[^\d]{0,24}$/i;
function lohnDatum(text, o = {}) {
  if (lohnDatumAlt() || !text || !/\d/.test(text)) return null;
  const art = o.art || "";
  if (zuletzt?.text !== text || zuletzt.art !== art) zuletzt = { text, art, w: lohnDatumLesen(text, art) };
  return zuletzt.w;
}
let zuletzt = null;
const nurErwaehnt = (text) => !globalThis.__lohnBriefAlt && (/sehr geehrte|guten tag|^\s*(?:hallo|liebe[rs]?)\b|mit freundlichen grüßen|viele grüße|^\s*(?:betreff|von|an|gesendet)\s*:(?!\s*\d)/im.test(text) || (text.match(/\d[.,]\d{2}(?![.\d])/g) || []).length < 2);
const rechnungAlt = () => !!globalThis.__lohnAnredeAlt;
function nurNieDatum(text, iso) {
  const z = zeilenVon(text), funde = z.flatMap((x, i) => tage(x).filter((t) => t.iso === iso).map((t) => nie(z, i, t.von)));
  return funde.length > 0 && funde.every(Boolean);
}
function lohnDatumLesen(text, art) {
  const z = zeilenVon(text), kopf = z.slice(0, 25), vorn = kopf.findIndex(titelZeile), ti = vorn >= 0 || rechnungAlt() ? vorn : blattUeberschrift(z), artLohn = ART_LOHN.test(art.trim());
  const etikettDa = () => z.slice(0, 40).some((x) => MONAT_ETIKETT[0].test(x) || /abrechnungszeitraum/i.test(x));
  if (ti < 0 && !artLohn && !(etikettDa() && istGehaltsabrechnung(text))) return null;
  if (nieLohn(text) || istLohnsteuerBeleg(text) || istMeldebescheinigung(text) || (rechnungAlt() ? hatRechnungsMerkmal(z.slice(0, 40).join("\n")) : lohnRechnung(text, z))) return null;
  if (!artLohn && nurErwaehnt(text) && (rechnungAlt() || /^\s*(?:betreff|gesendet)\s*:/im.test(text) || !istEchteAbrechnung(text))) return null;
  if (!artLohn && LOHN_WORTE.filter((r) => r.test(text)).length < 2) return null;
  const finden = () => {
    const aus = (i, kurz, ab = 0) => {
      if (i !== ti && ANDERER_MONAT.test(z[i])) return null;
      const r = zeitraumMonat(z[i].slice(ab));
      if (r) return { monat: r, stelle: z[i].trim() };
      const m = monate(z[i], kurz).find((x) => x.von >= ab && !nie(z, i, x.von, true) && !NEBEN.test(z[i].slice(0, x.von)));
      return m ? { monat: m.monat, stelle: z[i].trim() } : null;
    };
    const hoechstens = Math.min(z.length, 40);
    const etikett = (r) => {
      for (let i = 0; i < hoechstens; i++) {
        const m = r.exec(z[i]);
        if (!m || ANDERER_MONAT.test(z[i])) continue;
        const ab = m.index + m[0].length, hier = aus(i, true, ab);
        if (hier && monateNah(z[i], ab)) return hier;
        if (!/\d/.test(z[i].slice(ab)) && i + 1 < z.length) {
          const u = aus(i + 1, true);
          if (u && !ohneMonat(z[i + 1])) return u;
        }
      }
      return null;
    };
    const monateNah = (x, ab) => /^[^\d]{0,40}\d/.test(x.slice(ab));
    const ohneMonat = (x) => x.length > 160;
    const e = etikett(MONAT_ETIKETT[0]);
    if (e) return e;
    if (ti >= 0) {
      for (const i of [ti, ti + 1, ti + 2, ti - 1]) if (i >= 0 && i < z.length) {
        const r = aus(i, i === ti);
        if (r) return r;
      }
    }
    for (const r of MONAT_ETIKETT.slice(1)) {
      const x = etikett(r);
      if (x) return x;
    }
    for (const nur of [/(?:^|[^\p{L}])(?:für|for)\s+(?:den\s+)?(?:monat\s+)?$/iu, null]) for (let i = 0; i < hoechstens; i++) {
      if (ANDERER_MONAT.test(z[i])) continue;
      const m = monate(z[i]).find((x) => !nie(z, i, x.von, true) && !NEBEN.test(z[i].slice(0, x.von)) && (!nur || nur.test(z[i].slice(0, x.von))));
      if (m) return { monat: m.monat, stelle: z[i].trim() };
    }
    return null;
  };
  const f = finden(), zahltage = z.flatMap((x, i) => tage(x).filter((t) => ZAHLTAG.test(x.slice(0, t.von)) && !nie(z, i, t.von)).map((t) => ({ iso: t.iso, stelle: x.trim() })));
  if (f) return { monat: f.monat, datum: zahltage.find((t) => t.iso.slice(0, 7) === f.monat)?.iso || monatsLetzter(f.monat), stelle: f.stelle.replace(/\s+/g, " ").slice(0, 90) };
  const rest = z.slice(0, 40).flatMap((x, i) => tage(x).filter((t) => !nie(z, i, t.von)).map((t) => ({ iso: t.iso, stelle: x.trim(), beschriftet: /(?<![\p{L}])(?:datum|erstellt\s+am|druckdatum|date)[\s.:]*$/iu.test(x.slice(0, t.von)) })));
  const w = zahltage[0] || rest.find((t) => t.beschriftet) || rest[0];
  return { monat: null, datum: w?.iso || null, stelle: (w?.stelle || "").replace(/\s+/g, " ").slice(0, 90) };
}
function ersterMonat(t) {
  const z = t.split("\n"), re = new RegExp(`(${MON.join("|")})\\s+(20\\d{2})`, "gi");
  for (let i = 0; i < z.length; i++) for (const m of z[i].matchAll(re)) if (lohnDatumAlt() || !nie(z, i, m.index, true)) return m;
  return void 0;
}
function gehaltLesen(text, erwaehnt = false) {
  if (!istGehaltsabrechnung(text) && !(erwaehnt && nenntLohnwerte(text))) return null;
  const t = text.replace(/\r/g, "");
  const g = { bezuege: [] };
  const ld = lohnDatum(t), m1 = ld ? void 0 : ersterMonat(t), m2 = ld ? null : t.match(/abrechnungszeitraum\s*:?\s*(\d{2})\.(20\d{2})/i);
  if (ld?.monat) g.zeitraum = ld.monat;
  else if (m1) g.zeitraum = `${m1[2]}-${zwei(MON.indexOf(m1[1].toLowerCase()) + 1)}`;
  else if (m2) g.zeitraum = `${m2[2]}-${m2[1]}`;
  g.brutto = zeile(t, "(?:gesamt-brutto|bruttolohn gesamt|gesamtbrutto|brutto gesamt|bruttobez\xFCge)");
  g.netto = zeile(t, "(?:nettobez\xFCge|nettolohn|nettoverdienst|netto)");
  g.auszahlung = zeile(t, "(?:auszahlungsbetrag|auszahlung|\xFCberweisungsbetrag)");
  g.lohnsteuer = zeile(t, "lohnsteuer");
  g.kirchensteuer = zeile(t, "kirchensteuer");
  g.soli = zeile(t, "solidarit\xE4tszuschlag");
  g.kv = zeile(t, "krankenversicherung");
  g.rv = zeile(t, "rentenversicherung");
  g.av = zeile(t, "arbeitslosenversicherung");
  g.pv = zeile(t, "pflegeversicherung");
  g.steuerklasse = t.match(/(?:st\.?\s?kl\.?|steuerklasse)\s*:?\s*([1-6])\b/i)?.[1];
  const id = t.match(/(?:steuer-id|identifikationsnummer)[^\d\n]{0,20}((?:\d\s?){11})/i)?.[1];
  if (id) g.steuerId = id.replace(/\s/g, "");
  const sv = t.match(/(?:sv-nummer|sozialversicherungsnummer|versicherungsnummer)\s*:?\s*(\d{2}\s?\d{6}\s?[A-Z]\s?\d{3})/i)?.[1];
  if (sv) g.svNummer = sv.replace(/\s/g, "");
  g.krankenkasse = t.match(/krankenkasse\s*:?\s+([^\n]+?)(?:\s{2,}|$)/im)?.[1]?.trim();
  g.personalNr = t.match(/personal-?\s?(?:nr\.?|nummer)\s*:?\s*(\d{3,})/i)?.[1];
  const bis = t.search(/gesamt-brutto|bruttolohn gesamt|gesamtbrutto/i);
  for (const z of t.slice(0, bis > 0 ? bis : t.length).split("\n")) {
    const f = betragFunde(z).pop();
    if (!f || !f.sicher || f.ohneCent || !/^(?:\s*EUR)?\s*$/.test(z.slice(f.ende))) continue;
    const m = /^\s*(?:\d{4}\s+)?([A-Za-zÄÖÜäöüß][^:\d]{2,40}?)\s*:?\s+$/.exec(z.slice(0, f.index));
    if (m && !/steuer-id|personal|eintritt|sv-nummer|kinderfreibetrag/i.test(m[1])) g.bezuege.push({ bezeichnung: m[1].trim(), betrag: f.text });
  }
  return g;
}
export {
  arbeitgeberZeile,
  darlehenTitel,
  gehaltLesen,
  hatRechnungsMerkmal,
  istEchteAbrechnung,
  istGehaltsabrechnung,
  istLohnsteuerBeleg,
  istMeldebescheinigung,
  kreditBrief,
  lohnDatum,
  lohnErwaehnungWeg,
  lohnWoerter,
  meldeAbsender,
  monatsLetzter,
  nebenPapier,
  nenntLohnwerte,
  nieLohn,
  nurNieDatum,
  ohneListenpapiere,
  rechnungIstLohn,
  traegtLohnUeberschrift
};

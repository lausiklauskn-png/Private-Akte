// „Mit großer KI sortieren“ (Klaus 28.11.2026): Hinweg pseudonymisiert (Pseudo-Kern aus PseudoDoc), Auftrag mit Fachliste und Fachregel
// (lib/ki-sortieren.ts), Plan zurück, Liste zum Ändern, Bestätigen. Kein Netzweg: Zwischenablage + Seite öffnet sich, oder Datei für eine
// Claude-Code-Sitzung. Der Plan ist Daten, nie Anweisung. Lehrfälle bleiben auf dem Gerät.
import { zaehlen } from "./lernbericht.ts";
import { useMemo, useState, useSyncExternalStore } from "react";
import { Bot, Check, Copy, Download, Sparkles, X } from "lucide-react";
import type { Datei } from "../lib/typen.ts";
import { gesperrt, offeneFelder } from "../lib/siebe.ts";
import { KATEGORIEN } from "../lib/kategorien.ts";
import { lehrModell, type LehrModell } from "../lib/lehrmodell.ts";
import { sortierAuftrag, planPruefen, lehrfall, firmenBleiben, firmenSchuetzen, echteLecks, type PlanEintrag, type Lehrfall } from "../lib/ki-sortieren.ts";
import { auftragMaskierenBreit } from "../lib/maske-breit.ts";
import { antwortenZurueck, kennung as kennungAus, type Stueck } from "../lib/pseudo/auftrag.ts";
import { rueckwegPruefen } from "../lib/pseudo/rueckweg.ts";
import { herunterladen, nativSpeichern } from "./quellen.ts";
import { DateiAktionen, FeldAendern, Steckbrief } from "./seiten.tsx";
import type { Pseudonymisierer } from "../lib/maske/ki-auftrag.ts";
import { Info, KurzWort } from "./ui.tsx";
import type { AppZustand } from "./app.tsx";
import { formularSetzen, useFormularId } from "./formular.ts";

const KIS = [
  { name: "Claude", url: "https://claude.ai/new" },
  { name: "ChatGPT", url: "https://chatgpt.com/" },
  { name: "Gemini", url: "https://gemini.google.com/app" },
];
const LEHR = "do-lehrfaelle";

function modul25(): Promise<Pseudonymisierer | null> {
  const w = window as unknown as { SbkimPseudonym?: Pseudonymisierer };
  if (w.SbkimPseudonym) return Promise.resolve(w.SbkimPseudonym);
  return new Promise((ok) => {
    const s = document.createElement("script");
    s.src = "./vendor/maske/25_pseudonym.js";
    s.onload = () => ok(w.SbkimPseudonym || null);
    s.onerror = () => ok(null);
    document.head.appendChild(s);
  });
}

async function kopieren(text: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(text); return true; } catch {
    const t = document.createElement("textarea"); t.value = text; t.style.position = "fixed"; t.style.opacity = "0"; document.body.appendChild(t); t.select();
    const ok = document.execCommand("copy"); t.remove(); return ok;
  }
}

/** Lehrfälle nur auf diesem Gerät (Speicher der App), höchstens 2000, nie in ein Repo und nie hinaus. */
export function lehrfaelleMerken(neu: Lehrfall[]) {
  try { const alt = JSON.parse(localStorage.getItem(LEHR) || "[]") as Lehrfall[]; localStorage.setItem(LEHR, JSON.stringify([...alt, ...neu].slice(-2000))); } catch { /* ohne Speicher: nur nicht gemerkt */ }
}
/** Das Wortmodell aus den Lehrfällen dieses Geräts (neu gerechnet, wenn Lehrfälle dazukommen). Wirkt still im Hintergrund. */
let lehrStand: { n: number; m: LehrModell | null } = { n: -1, m: null };
export function lehrModellGeraet(): LehrModell | null {
  try {
    const roh = localStorage.getItem(LEHR) || "[]";
    if (roh.length !== lehrStand.n) lehrStand = { n: roh.length, m: lehrModell(JSON.parse(roh) as Lehrfall[]) };
  } catch { lehrStand = { n: -1, m: null }; }
  return lehrStand.m;
}
export function lehrfaelleZahl(): number { try { return (JSON.parse(localStorage.getItem(LEHR) || "[]") as unknown[]).length; } catch { return 0; } }

type Auftrag = { id: string; text: string; map: Record<string, string>; pfad: Record<string, string>; fassung: Record<string, string>; p: Pseudonymisierer };
type Zeile = PlanEintrag & { pfad: string; name: string; kern?: string; begruendungEcht: string; absenderEcht?: string; betrifftEcht?: string; vorgangEcht?: string; wahl: string; an: boolean; auge?: boolean; stift?: boolean };

const textVon = (d: Datei) => d.volltext || d.kopfText || "";
// Klaus 30.11. (Tablet stürzte ab 33 Dateien beim Pseudonymisieren ab): zum Sortieren reicht der Anfang jeder Datei, und ein Auftrag
// nimmt höchstens TEIL Dateien – offene zuerst; der Rest kommt mit dem nächsten Auftrag.
const KI_TEXT = 3000, TEIL = 20;

// KI je Zeile (Strang A3): „Mit KI einordnen“ an einer Zeile in „Sortieren“ setzt die Auswahl auf genau diese Datei.
// Auswahl für die KI (0.4.42, Klaus: viele Dateien auf einmal, z. B. 100): Haken in „Bitte prüfen“ → „Mit KI bearbeiten (n)“.
// Eine einzelne Datei (Stift › „Mit KI einordnen“) ist dasselbe mit einem Eintrag.
let kiNur: string[] | null = null; const kiNurHoerer = new Set<() => void>();
export function kiNurSetzen(pfad: string | null) { kiWahlSetzen(pfad ? [pfad] : null); }
export function kiWahlSetzen(pfade: string[] | null) { kiNur = pfade && pfade.length ? [...pfade] : null; kiNurHoerer.forEach((h) => h()); const pfad = kiNur; if (pfad) requestAnimationFrame(() => document.querySelector("[data-ki-sortieren]")?.scrollIntoView({ behavior: "smooth", block: "start" })); }
const useKiNur = () => useSyncExternalStore((h) => { kiNurHoerer.add(h); return () => { kiNurHoerer.delete(h); }; }, () => kiNur);
export function KiSortierenKarte({ z }: { z: AppZustand }) {
  const fid = useFormularId(); // 0.4.44: EIN Bearbeiten-Formular seitenweit
  const kandidaten = useMemo(() => z.dateien.filter((d) => !gesperrt(d) && !d.doppeltVon && textVon(d).trim().length > 20), [z.dateien]);
  const offenZahl = kandidaten.filter((d) => d.stufe < 5 || offeneFelder(d).length).length;
  const nur = useKiNur();
  const nurSet = useMemo(() => new Set(nur || []), [nur]);
  // Gewählt: alle gewählten mit Text gehen mit (in Teilen zu TEIL); gewählte ohne lesbaren Text stehen mit Namen da.
  const gewaehltMit = useMemo(() => (nur ? kandidaten.filter((d) => nurSet.has(d.pfad)) : []), [nur, kandidaten, nurSet]);
  const gewaehltOhne = useMemo(() => (nur ? z.dateien.filter((d) => nurSet.has(d.pfad) && !gesperrt(d) && !d.doppeltVon && textVon(d).trim().length <= 20) : []), [nur, z.dateien, nurSet]);
  const nurDatei = nur?.length === 1 ? gewaehltMit[0] || null : null;
  const teil = useMemo(() => { if (nur) return gewaehltMit; const o = kandidaten.filter((d) => d.stufe < 5 || offeneFelder(d).length); return (o.length ? o : kandidaten).slice(0, TEIL); }, [kandidaten, nur, gewaehltMit]);
  const ohneText = z.dateien.filter((d) => !gesperrt(d) && !d.doppeltVon).length - kandidaten.length;
  const [auftrag, setAuftrag] = useState<Auftrag | null>(null);
  // Große Mengen in Teilen (Klaus 14.12.: „Auftrag 2 von 8 kopiert“): alle Aufträge werden vorab gebaut; gelesen wird Teil für Teil.
  const [auftraege, setAuftraege] = useState<Auftrag[]>([]);
  const k = Math.max(0, auftraege.findIndex((a) => a.id === auftrag?.id));
  const [erkennen, setErkennen] = useState<{ n: number; gesamt: number } | null>(null);
  // Klaus 29.11. (Gerätetest): 9 von 12 Dateien gingen nicht an die KI, weil die Prüfung darin noch echte Angaben fand – zu sehen war
  // nur eine Zahl. Jetzt steht da, welche Dateien und welche Angabe; ein Tipp verdeckt diese Angaben auch und erstellt den Auftrag neu.
  const [zurueck, setZurueck] = useState<Array<{ name: string; wert: string }>>([]);
  const [verdeckenExtra, setVerdeckenExtra] = useState<string[]>([]);
  const [antwort, setAntwort] = useState("");
  const [zeilen, setZeilen] = useState<Zeile[]>([]);
  const [meldungen, setMeldungen] = useState<string[]>([]);
  const [info, setInfo] = useState<{ text: string; halt?: boolean } | null>(null);
  // Klaus 29.11. (Gerätetest): die KI schickte nach den Rückfragen nur 2 von vielen – die übrigen blieben gelb, ohne Hinweis, wie es weitergeht.
  // Gemerkt wird, welche Kennungen schon einen Plan hatten; was fehlt, lässt sich mit einem Tipp nachfordern.
  const [gelesen, setGelesen] = useState<Set<string>>(new Set());
  const [laeuft, setLaeuft] = useState(false);
  const [fragen, setFragen] = useState("");
  // Klaus 28.11.: die KI soll erst nachfragen, bevor der Plan zurückkommt. Ab Werk an, gemerkt.
  const [rueckfragen, setRueckfragen] = useState(() => { try { return localStorage.getItem("do-ki-rueckfragen") !== "aus"; } catch { return true; } });
  const rueckfragenSetzen = (b: boolean) => { setRueckfragen(b); try { localStorage.setItem("do-ki-rueckfragen", b ? "an" : "aus"); } catch { /* nur für diese Sitzung */ } };

  async function erstellen(extra: string[] = verdeckenExtra) { zaehlen("ki.gefragt");
    setLaeuft(true); setInfo(null); setZeilen([]); setMeldungen([]);
    const p = await modul25();
    if (!p) { setLaeuft(false); setInfo({ text: "Das Pseudonymisieren ließ sich nicht laden – es geht nichts hinaus.", halt: true }); return; }
    const alle: Auftrag[] = [], allesZurueck: Array<{ name: string; wert: string }> = []; let gingen = 0;
    const n = Math.max(1, Math.ceil(teil.length / TEIL));
    for (let t = 0; t < n; t++) {
      setInfo({ text: `Wird pseudonymisiert … Teil ${t + 1} von ${n}` });
      await new Promise((ok) => setTimeout(ok, 0));
      const r = einTeil(p, teil.slice(t * TEIL, (t + 1) * TEIL), t * TEIL, extra);
      alle.push(r.auftrag); allesZurueck.push(...r.zurueck); gingen += Object.keys(r.auftrag.fassung).length;
    }
    setZurueck(allesZurueck); setGelesen(new Set());
    setAuftraege(alle); setAuftrag(alle[0]);
    setLaeuft(false);
    setInfo({ text: `${gingen} Dateien pseudonymisiert${n > 1 ? ` in ${n} Aufträgen` : ""}${allesZurueck.length ? ` · ${allesZurueck.length} nicht an die KI gegangen (noch echte Angaben darin, Liste unten)${extra.length ? " – auch nach dem Verdecken; die bitte selbst prüfen" : ""}` : ""}. Firmen und Behörden bleiben lesbar.${!nur && offenZahl > teil.length ? ` Noch ${offenZahl - teil.length} offen – die kommen mit dem nächsten Auftrag.` : ""}` });
  }
  /** Ein Teil: pseudonymisieren, prüfen, Auftrag bauen. Kennungen laufen über alle Teile (D01 … D100), damit keine doppelt vorkommt. */
  function einTeil(p: Pseudonymisierer, stueckDateien: Datei[], ab: number, extra: string[]): { auftrag: Auftrag; zurueck: Array<{ name: string; wert: string }> } {
    const teil = stueckDateien;
    const pfad: Record<string, string> = {};
    let firmen = firmenBleiben(teil.map((d) => d.felder.absender?.wert));
    const bauen = (verdecken: string[]) => {
      const fs = firmenSchuetzen(firmen);
      const roh: Stueck[] = teil.map((d, i) => { const k = kennungAus(ab + i); pfad[k] = d.pfad; return { kennung: k, pfad: d.pfad, art: "text", text: fs.schuetzen(textVon(d).slice(0, KI_TEXT)), fassung: "", funde: 0, unsicher: [], leck: null, schon: false } as Stueck; });
      // Enge Maske der Familienakte + breite Ergänzung des Organizers (lib/maske-breit.ts): mögliche Namen werden mit verdeckt.
      const m0 = auftragMaskierenBreit(p, roh, { verdecken, bleibt: firmen });
      // Geprüft wird der Text, wie er hinausgeht (Firmen wieder lesbar). Firmen, Stellen und Berufe sind kein Leck (Klaus 29.11.:
      // „Bulex Rechtsanwalt“, „Rechtsanwalt“, „Allgemeine Vers“ hielten 10 von 12 Dateien zurück).
      const stuecke = m0.stuecke.map((s) => { const fassung = fs.zurueck(s.fassung); const l = s.text.trim() ? echteLecks(fassung, m0.map, firmen) : []; return { ...s, fassung, leck: l[0] ?? null, lecks: l }; });
      return { map: m0.map, stuecke };
    };
    // Klaus 29.11.: was die Prüfung nach dem Verdecken noch findet, wird gleich mit verdeckt und neu gerechnet (höchstens dreimal);
    // steht es in einer lesbaren Firma, verliert diese Firma ihren Schutz. Zurück bleibt nur, was danach noch durchscheint.
    let verdecken = [...extra], m = bauen(verdecken);
    for (let runde = 0; runde < 3; runde++) {
      const neu = [...new Set(m.stuecke.flatMap((s) => s.lecks))].filter((x) => !verdecken.includes(x) || firmen.some((f) => f.includes(x)));
      if (!neu.length) break;
      verdecken = [...new Set([...verdecken, ...neu])];
      firmen = firmen.filter((f) => !neu.some((n) => f.includes(n)));
      m = bauen(verdecken);
    }
    const leck = m.stuecke.filter((s) => s.leck);
    const gehen = m.stuecke.filter((s) => !s.leck);
    const nachPfad = new Map(teil.map((d) => [d.pfad, d.name]));
    const id = `S${Date.now().toString(36).toUpperCase()}${ab ? `-${ab / TEIL + 1}` : ""}`;
    const text = sortierAuftrag(gehen.map((s) => ({ kennung: s.kennung, text: s.fassung })), { heute: new Date().toISOString().slice(0, 10), auftragId: id, rueckfragen });
    return { auftrag: { id, text, map: m.map, pfad, fassung: Object.fromEntries(gehen.map((s) => [s.kennung, s.fassung])), p },
      zurueck: leck.map((s) => ({ name: nachPfad.get(s.pfad) || s.kennung, wert: String(s.leck) })) };
  }

  /** Klaus 14.12. (Testpunkt 5b): gewählte Dateien ohne lesbaren Text erst lesen (Texterkennung), danach gehen sie von selbst mit. */
  async function textErkennen() {
    const liste = gewaehltOhne.map((d) => d.pfad); if (!liste.length) return;
    setErkennen({ n: 0, gesamt: liste.length });
    const r = await z.textNeuErkennen(liste, (n) => setErkennen({ n, gesamt: liste.length })).catch(() => ({ mitText: 0 }));
    setErkennen(null);
    setInfo(r.mitText ? { text: `Text erkannt bei ${r.mitText} von ${liste.length} – sie gehen mit dem Auftrag mit.` } : { text: `In ${liste.length === 1 ? "dieser Datei" : "diesen Dateien"} ist kein Text zu erkennen (z. B. ein Foto ohne Schrift). Sie gehen nicht an die KI.`, halt: true });
  }

  async function zurKi(url?: string) {
    if (!auftrag) return;
    const ok = await kopieren(auftrag.text);
    // Kurze Bestätigung (Klaus 14.12., Testpunkt 5a): wohin einfügen, welcher Teil
    const ziel = KIS.find((x) => x.url === url)?.name;
    const teilText = auftraege.length > 1 ? ` ${k + 1} von ${auftraege.length}` : "";
    setInfo(ok ? { text: `Auftrag${teilText} kopiert – jetzt ${ziel ? `in ${ziel}` : "bei der KI"} einfügen und senden. Die Antwort unten einfügen.` } : { text: "Kopieren ging nicht. „Als Datei“ nehmen.", halt: true });
    if (url) window.open(url, "_blank", "noopener,noreferrer");
  }

  function alsDatei() {
    if (!auftrag) return;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([auftrag.text], { type: "text/markdown;charset=utf-8" }));
    a.download = `Sortieren-${auftrag.id}.md`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    setInfo({ text: "Datei gespeichert. In einer Claude-Code-Sitzung: „Sortiere nach dieser Datei und antworte nur mit dem JSON-Block.“" });
  }

  function lesen() {
    if (!auftrag) return;
    const r = planPruefen(antwort, Object.keys(auftrag.fassung), undefined, auftrag.id);
    const gesendet = Object.values(auftrag.fassung).join("\n");
    const rw = rueckwegPruefen(antwort, antwort, auftrag.map, gesendet).filter((x) => x.stufe === "achtung" && x.kennung !== "PLATZHALTER-UEBRIG");
    const nachPfad = new Map(z.dateien.map((d) => [d.pfad, d]));
    const neu: Zeile[] = r.eintraege.flatMap((e) => {
      const d = nachPfad.get(auftrag.pfad[e.kennung]); if (!d) return [];
      const zur = (t?: string) => (t ? antwortenZurueck(auftrag.p, [{ name: "b", text: t }], auftrag.map)[0].text.replace(/^⟦PSEUDONYMISIERT v1⟧\s*/, "").trim() : "");
      // Klaus 28.11.: die große KI übernimmt das Sortieren; nur was sie selbst „niedrig“ nennt, bleibt ab Werk zur Prüfung.
      return [{ ...e, pfad: d.pfad, name: d.name, kern: d.felder.kategorie?.wert, begruendungEcht: zur(e.begruendung), absenderEcht: zur(e.absender) || undefined,
        betrifftEcht: e.betrifft?.length ? zur(e.betrifft.join(", ")) : undefined, vorgangEcht: zur(e.vorgang) || undefined, wahl: e.fach, an: e.sicher !== "niedrig" }];
    });
    neu.sort((a, b) => (a.vorgangEcht || "\uffff").localeCompare(b.vorgangEcht || "\uffff") || a.kennung.localeCompare(b.kennung));
    // Ein Nachtrag ersetzt nur die Zeilen derselben Kennungen; schon gelesene, noch nicht übernommene bleiben stehen.
    const neuK = new Set(neu.map((x) => x.kennung));
    setZeilen((alt) => [...alt.filter((x) => !neuK.has(x.kennung)), ...neu]);
    const g = new Set([...gelesen, ...neuK]); setGelesen(g);
    const fehlt = Object.keys(auftrag.fassung).filter((k) => !g.has(k));
    setMeldungen([...r.meldungen, ...rw.map((x) => x.satz)]);
    // Teil vollständig gelesen: weiter mit dem nächsten Auftrag (Antwortfeld leer)
    const naechster = !fehlt.length && k + 1 < auftraege.length ? auftraege[k + 1] : null;
    if (naechster && neu.length) { setAuftrag(naechster); setAntwort(""); setInfo({ text: `${neu.length} Vorschläge aus Teil ${k + 1} von ${auftraege.length} gelesen. Jetzt Auftrag ${k + 2} von ${auftraege.length} kopieren.` }); return; }
    setInfo(neu.length ? { text: `${neu.length} Vorschläge gelesen${neu.some((x) => !x.an) ? `, ${neu.filter((x) => !x.an).length} davon unsicher (ohne Haken)` : ""}.${fehlt.length ? ` Noch ohne Plan: ${fehlt.length} – „Fehlende nachfordern“.` : ""}` } : { text: "Kein brauchbarer Sortierplan in der Antwort.", halt: true });
  }

  const fehlend = auftrag && gelesen.size ? Object.keys(auftrag.fassung).filter((k) => !gelesen.has(k)) : [];
  async function nachfordern() {
    if (!fehlend.length) return;
    const t = `Im Plan fehlen noch ${fehlend.length} Schriftstücke: ${fehlend.join(", ")}. Schicke bitte den Plan für genau diese Kennungen – nur ein JSON-Block wie oben, sonst nichts.`;
    const ok = await kopieren(t); setAntwort("");
    setInfo(ok ? { text: `Nachfrage kopiert (${fehlend.length} fehlen). Bei der KI einfügen und senden, die Antwort wieder unten einfügen und „Plan lesen“.` } : { text: t, halt: true });
  }

  function bestaetigen() {
    const gewaehlt = zeilen.filter((x) => x.an);
    if (!gewaehlt.length) return;
    const n = z.planUebernehmen(gewaehlt.map((x) => ({ pfad: x.pfad, kategorie: x.wahl, frist: x.fristen[0]?.datum, schriftstueck: x.artKern, absender: x.absenderEcht, betrifft: x.betrifftEcht, vorgang: x.vorgangEcht })));
    if (n && auftrag) lehrfaelleMerken(gewaehlt.map((x) => lehrfall(x, x.wahl, auftrag.fassung[x.kennung] || "", x.kern)));
    setZeilen(zeilen.filter((x) => !x.an));
    setLehrN(lehrfaelleZahl());
    if (n) setInfo({ text: `${n} ${n === 1 ? "Datei" : "Dateien"} fertig sortiert.${fehlend.length ? ` Noch ohne Plan: ${fehlend.length} – „Fehlende nachfordern“.` : ""}` });
  }

  // Lehrfälle als Datei (Klaus 28.11.: unten in der Karte, für scripts/fehlermuster.mjs). Die Datei bleibt bei Klaus, nie ins Repo.
  const [lehrN, setLehrN] = useState(lehrfaelleZahl);
  async function lehrSpeichern() {
    const name = `lehrfaelle-organizer-${new Date().toISOString().slice(0, 10)}.json`, text = localStorage.getItem(LEHR) || "[]";
    try {
      const g = await nativSpeichern(name, text);
      if (g === null) herunterladen(name, text);
      setInfo({ text: g === false ? "Nicht gespeichert." : `${name} gespeichert.` });
    } catch { setInfo({ text: "Nicht gespeichert.", halt: true }); }
  }

  const datei = (pfad: string) => z.dateien.find((d) => d.pfad === pfad);
  const setze = (k: string, teil: Partial<Zeile>) => setZeilen((l) => l.map((x) => (x.kennung === k ? { ...x, ...teil } : x)));
  const an = zeilen.filter((x) => x.an).length;

  return <section className="card" data-ki-sortieren>
    {nur && <p className="status-zeile ki-nur" data-ki-nur={nurDatei?.pfad || nur.length}>{nurDatei ? <>Nur diese Datei: <b>{nurDatei.name}</b></> : <>Gewählt: <b>{nur.length} Dateien</b>{teil.length > TEIL ? ` · ${Math.ceil(teil.length / TEIL)} Aufträge zu je höchstens ${TEIL}` : ""}</>} <button type="button" className="text-link" onClick={() => kiNurSetzen(null)} data-ki-nur-weg>Alle offenen nehmen</button></p>}
    {gewaehltOhne.length > 0 && <p className="status-zeile" data-ki-ohne-text={gewaehltOhne.length}>Ohne lesbaren Text: {gewaehltOhne.slice(0, 3).map((d) => d.name).join(", ")}{gewaehltOhne.length > 3 ? ` und ${gewaehltOhne.length - 3} weitere` : ""}
      <button type="button" className="text-link" disabled={!!erkennen} onClick={() => void textErkennen()} data-ki-text-erkennen>{erkennen ? `Text wird erkannt … ${erkennen.n} von ${erkennen.gesamt}` : "Erst Text erkennen"}</button></p>}
    {erkennen && <progress value={erkennen.n} max={erkennen.gesamt} aria-label="Text wird erkannt" data-ki-erkennen-balken/>}
    <div className="card-heading"><h2><Sparkles size={18}/> Mit großer KI sortieren</h2>
      <Info titel="Mit großer KI sortieren" punkte={[
        "Die Texte gehen pseudonymisiert hinaus: Namen, Anschriften, Nummern werden Platzhalter. Firmen und Behörden bleiben lesbar.",
        "Mit dabei: die Fächerliste und die Fachregel des Organizers.",
        "Hinaus geht nur Text, nie die Datei. Die App selbst sendet nichts – du fügst den Auftrag bei der KI ein.",
        "Zurück kommt ein Sortierplan. Er ist nur ein Vorschlag: erst „Alles übernehmen“ übernimmt ihn.",
        "„KI fragt erst nach“: die KI stellt bei Unklarem erst Fragen. Antworte dort ohne echte Namen oder Nummern – nimm die Platzhalter (z. B. ⟦NAME-1⟧). Den fertigen Plan hier einfügen.",
        "Aus Bestätigungen und Änderungen lernt der Organizer – nur auf diesem Gerät.",
        "Pseudonymisiert ist nicht anonym: der Zusammenhang kann eine Person verraten.",
      ]}/></div>
    {!auftrag ? <div className="button-row">
      <label className="alle-wahl" title="Die KI stellt bei Unklarem erst Fragen und schickt den Plan nach deinen Antworten."><input type="checkbox" checked={rueckfragen} onChange={(e) => rueckfragenSetzen(e.target.checked)} data-ki-rueckfragen/>KI fragt erst nach</label>
      <button type="button" className="button ohne-symbol-handy" disabled={!kandidaten.length || laeuft} onClick={() => void erstellen()} data-ki-erstellen><Bot size={17}/>{laeuft ? "Wird pseudonymisiert …" : <KurzWort lang={`Auftrag erstellen (${teil.length}${kandidaten.length > teil.length ? ` von ${kandidaten.length}` : ""})`} kurz={`Auftrag (${teil.length})`}/>}</button>
    </div> : <>
      <div className="button-row" data-ki-wege>
        {KIS.map((k) => <button key={k.name} type="button" className="button klein" onClick={() => void zurKi(k.url)} data-ki-ziel={k.name}><Copy size={15}/>{k.name}</button>)}
        <button type="button" className="button klein symbol-handy" aria-label="Nur kopieren" title="Nur kopieren" onClick={() => void zurKi()} data-ki-kopieren><Copy size={15}/><span className="knopf-wort">Nur kopieren</span></button>
        <button type="button" className="button klein symbol-handy" aria-label="Als Datei" title="Als Datei herunterladen" onClick={alsDatei} data-ki-datei><Download size={15}/><span className="knopf-wort">Als Datei</span></button>
        <button type="button" className="button klein" onClick={() => { zaehlen("ki.verworfen"); setAuftrag(null); setAuftraege([]); setZurueck([]); setGelesen(new Set()); setZeilen([]); setAntwort(""); setMeldungen([]); setInfo(null); }} aria-label="Verwerfen" title="Auftrag verwerfen" data-ki-verwerfen><X size={15}/></button>
      </div>
      {/* Klaus 28.11.: sehen können, was die KI bekommt (Sicherheit), zum Durchscrollen und Kopieren. Genau der Text, der kopiert wird. */}
      <div style={{ display: "flex", gap: 16, flexWrap: "wrap", alignItems: "flex-start", marginTop: 10 }}>
      <details className="leise" style={{ flex: "1 1 260px", minWidth: 0 }} data-ki-sieht>
        <summary>Was sieht die KI?</summary>
        <textarea readOnly rows={10} value={auftrag.text} onFocus={(e) => e.currentTarget.select()} aria-label="Das sieht die KI" style={{ width: "100%", boxSizing: "border-box", fontFamily: "ui-monospace, monospace", fontSize: 12, marginTop: 6 }} data-ki-sieht-text/>
      </details>
      {/* Klaus 28.11.: wissen, wer hinter ⟦NAME-1⟧ steht, um Rückfragen der KI zu beantworten. Nur hier auf dem Gerät, geht nie hinaus. */}
      {Object.keys(auftrag.map).length > 0 && <details className="leise" style={{ flex: "1 1 260px", minWidth: 0 }} data-ki-wer>
        <summary>Wer ist wer? ({Object.keys(auftrag.map).length})</summary>
        <ul style={{ margin: "6px 0", paddingLeft: 18 }}>{Object.entries(auftrag.map).sort(([a], [b]) => a.localeCompare(b, "de", { numeric: true })).map(([t, w]) => <li key={t}><code>{t}</code> = {w}</li>)}</ul>
        <label className="feld">Fragen der KI hier einfügen – sie erscheinen mit den echten Angaben<textarea rows={3} value={fragen} onChange={(e) => setFragen(e.target.value)} data-ki-fragen/></label>
        {fragen.trim() && <p style={{ whiteSpace: "pre-wrap" }} data-ki-fragen-klar>{antwortenZurueck(auftrag.p, [{ name: "f", text: fragen }], auftrag.map)[0].text.replace(/^⟦PSEUDONYMISIERT v1⟧\s*/, "")}</p>}
        <p>Bei der KI antwortest du mit den Platzhaltern, nicht mit den Namen.</p>
      </details>}
      </div>
      <label className="feld" style={{ marginTop: 10 }}>Antwort der KI<textarea rows={4} value={antwort} onChange={(e) => setAntwort(e.target.value)} placeholder="Antwort hier einfügen …" data-ki-antwort/></label>
      <div className="button-row"><button type="button" className="button primary" disabled={!antwort.trim()} onClick={lesen} data-ki-lesen>Plan lesen</button>
        {fehlend.length > 0 && <button type="button" className="button" onClick={() => void nachfordern()} title={fehlend.join(", ")} data-ki-nachfordern><Copy size={15}/>Fehlende nachfordern ({fehlend.length})</button>}</div>
    </>}
    {info && <p className={`status-zeile ${info.halt ? "halt" : ""}`} role="status" aria-live="polite" data-ki-info>{info.text}</p>}
    {auftrag && zurueck.length > 0 && <div className="meldung halt" data-ki-zurueck-liste>
      <strong>Nicht an die KI gegangen ({zurueck.length})</strong> – darin stand nach dem Verdecken noch eine echte Angabe. Die Liste bleibt auf diesem Gerät.
      <ul style={{ margin: "6px 0", paddingLeft: 18 }}>{zurueck.map((z, i) => <li key={i}>{z.name} – „{z.wert}“</li>)}</ul>
      <button type="button" className="button klein" disabled={laeuft} onClick={() => { const neu = [...new Set([...verdeckenExtra, ...zurueck.map((z) => z.wert)])]; setVerdeckenExtra(neu); void erstellen(neu); }} data-ki-auch-verdecken>Diese Angaben auch verdecken und neu erstellen</button>
    </div>}
    {meldungen.length > 0 && <ul className="leise" data-ki-meldungen>{meldungen.slice(0, 12).map((m, i) => <li key={i}>{m}</li>)}{meldungen.length > 12 && <li>… und {meldungen.length - 12} weitere</li>}</ul>}
    {zeilen.length > 0 && <div data-ki-plan>
      <div className="listen-leiste">
        <label className="alle-wahl"><input type="checkbox" checked={an === zeilen.length} onChange={(e) => setZeilen(zeilen.map((x) => ({ ...x, an: e.target.checked })))} data-ki-alle/>Alle</label>
        <button type="button" className="button klein primary" disabled={!an} onClick={bestaetigen} data-ki-bestaetigen><Check size={15}/>Alles übernehmen ({an})</button>
      </div>
      {zeilen.map((x, i) => <div key={x.kennung}>
        {x.vorgangEcht && x.vorgangEcht !== zeilen[i - 1]?.vorgangEcht && <p className="leise" style={{ margin: "8px 0 2px", fontWeight: 600 }} data-ki-vorgang>{x.vorgangEcht}</p>}
        <div className="datei-zeile" data-ki-zeile={x.kennung}>
        <input type="checkbox" checked={x.an} onChange={(e) => setze(x.kennung, { an: e.target.checked })} aria-label={`${x.name} übernehmen`}/>
        <div className="datei-haupt" style={{ minWidth: 0, flex: 1 }}>
          <strong className="datei-name" title={x.pfad}>{x.name}</strong>
          <span className="leise" style={{ display: "block", fontSize: 12 }}>
            {[x.art, x.absenderEcht, x.betrifftEcht ? `für ${x.betrifftEcht}` : "", x.betrag ? `${x.betrag} € ${x.richtung === "rein" ? "rein" : x.richtung === "raus" ? "raus" : ""}`.trim() : ""].filter(Boolean).map((t) => `${t} · `).join("")}{x.kern && x.kern !== x.wahl ? `Kern: ${x.kern} · ` : ""}{x.fristen[0] ? `Frist ${x.fristen[0].datum.split("-").reverse().join(".")}${x.fristen[0].was ? ` (${x.fristen[0].was})` : ""} · ` : ""}{x.sicher}{x.begruendungEcht ? ` · ${x.begruendungEcht}` : ""}
          </span>
        </div>
        <select value={x.wahl} onChange={(e) => setze(x.kennung, { wahl: e.target.value })} aria-label="Fach" data-ki-fach>{KATEGORIEN.map((k) => <option key={k} value={k}>{k}</option>)}</select>
        {/* Auge, Stift, Papierkorb wie an jeder Datei (Klaus 28.11.: „auch wenn es direkt von der KI kommt“). */}
        {datei(x.pfad) && <DateiAktionen z={{ ...z, entfernen: (p) => { z.entfernen(p); setZeilen((l) => l.filter((y) => y.kennung !== x.kennung)); } }} d={datei(x.pfad)!} auge={!!x.auge} setAuge={(b) => setze(x.kennung, { auge: b })} stift={fid === `ki:${x.kennung}`} setStift={(b) => formularSetzen(`ki:${x.kennung}`, b)}/>}
      </div>
      {fid === `ki:${x.kennung}` && datei(x.pfad) && <div data-ki-stift><FeldAendern z={z} d={datei(x.pfad)!} fertig={() => formularSetzen(`ki:${x.kennung}`, false)}/></div>}
      {x.auge && datei(x.pfad) && <div data-ki-auge><Steckbrief z={z} d={datei(x.pfad)!} bearbeiten={() => { setze(x.kennung, { auge: false }); formularSetzen(`ki:${x.kennung}`, true); }}/></div>}
      </div>)}
    </div>}
    {lehrN > 0 && <p className="leise" style={{ fontSize: 12, margin: "10px 0 0" }} data-ki-lehr>{lehrN} Lehrfälle · <button type="button" className="link-knopf" onClick={() => void lehrSpeichern()} data-ki-lehr-speichern>Als Datei speichern</button></p>}
  </section>;
}

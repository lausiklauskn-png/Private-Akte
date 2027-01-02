// Kalender und Notizen der Privaten Akte: die unveränderten Ansichten der Familienakte (klone/familienakte) – „Mein Kalender“,
// der Notiz-Knopf mit seinem Fenster, „Notiz bearbeiten“, Löschen, die App-Glocke. Hier steht nur das Gestell: Tresor öffnen,
// Register lesen, die Ansichten hinstellen. Die Seite läuft im Rahmen der Akte (rahmen/kalender/index.html), damit die Stile der
// Familienakte gelten, ohne die der Hülle zu berühren. Gespeichert wird im selben Tresor wie die Unterlagen.
import "./kalender-app.ts";
import "./familie-rahmen.ts";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { browserVault, readLocalVaultData } from "../klone/familienakte/app/local-vault.ts";
import { fristSammlerAnbinden, terminStandSetzen } from "../klone/familienakte/app/frist-sammler.ts";
import { MeinKalender, AppGlocke, meinKalenderOeffnen, doppelteOeffnen } from "../klone/familienakte/app/mein-kalender.tsx";
import { KalenderVerbinden, KalenderAnmeldeHinweis, useKalenderAutoAbgleich, kalenderJetzt, KalenderFragenHost } from "../klone/familienakte/app/kalender-karte.tsx";
import { aktualisieren, aktualisiererSetzen } from "../klone/familienakte/app/start-aktualisieren.tsx";
import { exklusiv } from "../klone/familienakte/app/kalender-einlesen.ts";
import { anmeldeRueckkehr } from "../klone/familienakte/app/kalender-anbieter.ts";
import { GEAENDERT } from "../klone/familienakte/app/server-abgleich.ts";
import { KALENDER_OEFFNEN } from "../klone/familienakte/app/erinnern-teil.tsx";
import { ArtSymbol, NotizFensterHost } from "../klone/familienakte/app/notiz-knopf.tsx";
// Ein Eingabefenster für Erinnerung, Tagebuch und Notiz (Familienakte 2.28.99, Klaus 04.12.2026): Kern lib/kalender-eingabe.ts, byte-gleich
// im Klon mit Pin (klone/familienakte.herkunft.json, `npm test` prüft). Glocke, Buch und Blatt öffnen dasselbe Fenster mit der passenden Art.
import { eingabeOeffnen, eingabeArtAngabe, type EingabeArt } from "../klone/familienakte/lib/kalender-eingabe.ts";
import { MemoryBearbeiten } from "../klone/familienakte/app/memory-bearbeiten.tsx";
import { NotizLoeschen } from "../klone/familienakte/app/loesch-knopf.tsx";
import { AugeKnopf, FlachText, KnopfLeiste, StiftKnopf } from "../klone/familienakte/app/flach-zeile.tsx";
import { Seitenleiste } from "../klone/familienakte/app/seitenleiste.tsx";
import { PageDialogHost } from "../klone/familienakte/app/page-dialogs.tsx";
import { PapierkorbKarte } from "../klone/familienakte/app/papierkorb-karte.tsx";
import { memoryData, STIMMUNGEN } from "../klone/familienakte/lib/family-memory.ts";
import type { FamilyRecordUnion, FamilyRelation } from "../klone/familienakte/lib/family-data-model.ts";


/* Abgleich FA #9 (Klaus 09.12.2026: „du kannst 9 und 10 einbauen“; Familienakte 2.28.107 Fund 8): der verbundene Kalender wird auch geholt,
   wenn der Kalender nicht offen ist – dann gleicht die unsichtbare Glocke ab. Es gleicht aber immer nur EIN Fenster ab (sonst könnten
   Glocke und Kalender denselben Schritt zweimal tun): wer die Web-Sperre „pa-kalender-abgleich“ hält, führt. Der offene Kalender hat
   Vorrang – er meldet sich über den Kanal, die Glocke lässt los, sobald ihr laufender Schritt fertig ist (`exklusiv` des Klons), und
   stellt sich wieder hinten an. Ohne Web Locks (alte WebView) gleicht wie bisher nur der offene Kalender ab. */
const SPERRE = "pa-kalender-abgleich";
const kanal = typeof BroadcastChannel === "undefined" ? null : new BroadcastChannel("pa-kalender-abgleich");
function useFuehrer(neuLesen: () => Promise<void>): boolean {
  const [fuehrer, setFuehrer] = useState(false);
  useEffect(() => {
    const locks = (navigator as Navigator & { locks?: LockManager }).locks;
    if (!locks) { setFuehrer(!NUR_GLOCKE); return undefined; }
    let aus = false, loslassen: (() => void) | null = null;
    const anstellen = () => {
      if (aus) return;
      let bekommen = false;
      // Der Kalender sagt Bescheid, solange er wartet; die Glocke gibt dann ab.
      const warten = NUR_GLOCKE ? 0 : window.setInterval(() => { if (!bekommen) kanal?.postMessage("kalender-will"); }, 300);
      if (!NUR_GLOCKE) kanal?.postMessage("kalender-will");
      void locks.request(SPERRE, async () => {
        bekommen = true; if (warten) window.clearInterval(warten);
        if (aus) return;
        await neuLesen().catch(() => undefined); // frisch lesen, bevor abgeglichen wird – das andere Fenster kann geschrieben haben
        setFuehrer(true);
        await new Promise<void>((frei) => { loslassen = frei; });
        setFuehrer(false);
        await exklusiv(async () => undefined); // ein laufender Abgleich dieses Fensters endet, bevor die Sperre frei wird
      }).catch(() => undefined).finally(() => { if (warten) window.clearInterval(warten); if (NUR_GLOCKE && !aus) window.setTimeout(anstellen, 200); });
    };
    const hoeren = (ev: MessageEvent) => { if (NUR_GLOCKE && ev.data === "kalender-will" && loslassen) { const f = loslassen; loslassen = null; f(); } };
    kanal?.addEventListener("message", hoeren);
    anstellen();
    return () => { aus = true; kanal?.removeEventListener("message", hoeren); if (loslassen) { const f = loslassen; loslassen = null; f(); } };
  }, [neuLesen]);
  return fuehrer;
}
type Stand = { handle: FileSystemDirectoryHandle | null; records: FamilyRecordUnion[]; relations: FamilyRelation[] };
const frage = new URLSearchParams(location.search);
const NUR_GLOCKE = frage.get("nur") === "glocke";
/** Schließt die Hülle den Rahmen, während gerade in den Kalender geschrieben wird, bleibt er unsichtbar stehen, bis das fertig und vermerkt ist (rahmenAbraeumen in app.js, höchstens 2 s). */
if (!NUR_GLOCKE) (window as unknown as { paFertig?: () => Promise<unknown> }).paFertig = () => exklusiv(async () => undefined);
/** Nachricht an die Hülle (nur an den eigenen Ursprung). */
const anAkte = (m: Record<string, unknown>) => { try { if (parent !== window) parent.postMessage(m, location.origin); } catch { /* ohne Hülle geöffnet */ } };
const aufgabenZu = (s: Stand, id: string) => s.records.filter((r) => (r.recordType === "task" || r.recordType === "deadline") && r.status !== "erledigt" && s.relations.some((rel) => rel.fromId === r.id && rel.toId === id));

/* Kästen der Kalender-Seite (Plan 02.12.2026 P7, Vorschau docs/vorschau/kalender-kaesten-2026-12-02.html): Notizen, Tagebuch und
   „Kalender verbinden“ klappen auf und zu, ab Werk zu, je Gerät gemerkt. Der Kalender selbst bleibt immer offen (Ansicht des Klons, darf
   nicht umgestaltet werden – Claude entschieden, Freibrief 02.12.). Oben in der Leiste der Akte stehen Notizen und Tagebuch als Knöpfe:
   ein Tipp öffnet den Kasten und springt hin, noch einer klappt ihn zu (Nachricht „pa-kasten“). */
type Kasten = "notizen" | "tagebuch" | "verbinden";
const KAESTEN = "pa_kal_kaesten_v1", ART_BILD: Partial<Record<Kasten, EingabeArt>> = { notizen: "notiz", tagebuch: "tagebuch" };
const kaestenLesen = (): Record<Kasten, boolean> => { try { return { notizen: false, tagebuch: false, verbinden: false, ...JSON.parse(localStorage.getItem(KAESTEN) || "{}") }; } catch { return { notizen: false, tagebuch: false, verbinden: false }; } };
/** „heute“, „gestern“ oder das Datum – für „letzter Eintrag: …“. */
const wannKurz = (iso: string) => { const t = new Date(iso), h = new Date(); h.setHours(0, 0, 0, 0); const tag = new Date(t); tag.setHours(0, 0, 0, 0);
  const d = Math.round((h.getTime() - tag.getTime()) / 864e5); return d === 0 ? "heute" : d === 1 ? "gestern" : t.toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", year: "numeric" }); };

/* Sprung in die Mitte (Klaus 04.12.2026: „die Liste springt hin, bringt die Einträge aber nicht in die Mitte; mit dem Mausrad nicht zu treffen“).
   In der Akte rollt die Liste des Klons in sich (Höhe nach freiem Platz); sein Sprungweg rollt nur die Seite, ein Eintrag weiter unten in der Liste
   bleibt dann im verdeckten Teil. Hier: erst die Liste so rollen, dass der Eintrag (bzw. die Einträge des Tages) in ihrer Mitte steht, dann die
   Seite, falls Kopf und Einträge nicht ganz im Bild sind. Nichts am Klon geändert. */
export function listeZumZiel(id?: string | null, nurWennNoetig = false) {
  const l = document.querySelector<HTMLElement>("[data-mk-liste]"); if (!l) return false;
  const alle = [...l.querySelectorAll<HTMLElement>("[data-mk-eintrag]")]; if (!alle.length) return false;
  const ziele = id ? alle.filter((e) => e.dataset.mkEintrag === id) : l.dataset.mkListe === "tag" ? alle : alle.filter((e) => e.classList.contains("mk-am-tag"));
  if (!ziele.length) return false;
  const lr = l.getBoundingClientRect(), oben = ziele[0].getBoundingClientRect().top, unten = ziele[ziele.length - 1].getBoundingClientRect().bottom;
  const block = Math.min(unten - oben, l.clientHeight);
  if (l.scrollHeight > l.clientHeight + 1) l.scrollTop = Math.max(0, Math.round(l.scrollTop + oben - lr.top - (l.clientHeight - block) / 2));
  // Seite: Kopf der Liste und die Ziele zusammen in die Mitte (oder der Kopf oben, wenn es nicht passt).
  const kopf = l.closest(".mk-tagesliste")?.querySelector<HTMLElement>(".mk-tag-kopf") || l;
  const kOben = kopf.getBoundingClientRect().top, zUnten = Math.min(ziele[ziele.length - 1].getBoundingClientRect().bottom, l.getBoundingClientRect().bottom);
  const hoch = zUnten - kOben, h = window.innerHeight;
  if (nurWennNoetig && kOben >= 0 && zUnten <= h) return true;
  const y = hoch > h * 0.9 ? kOben - 8 : kOben - (h - hoch) / 2;
  window.scrollTo({ left: 0, top: Math.max(0, Math.round(window.scrollY + y)), behavior: "instant" as ScrollBehavior });
  return true;
}
const naechstesBild = (f: () => void) => window.requestAnimationFrame(() => window.requestAnimationFrame(f));

function Seite() {
  const [stand, setStand] = useState<Stand>({ handle: null, records: [], relations: [] });
  const [fehler, setFehler] = useState("");
  const [meldung, setMeldung] = useState<{ kind: "success" | "error" | "info"; text: string; knopf?: { text: string; ereignis: string } } | null>(null);
  const [auf, setAuf] = useState<string | null>(null);
  const [aendern, setAendern] = useState<string | null>(null);
  const [kaesten, setKaesten] = useState(kaestenLesen);
  const kastenSetzen = useCallback((k: Kasten, an: boolean, springen = an) => {
    setKaesten((v) => { const n = { ...v, [k]: an }; try { localStorage.setItem(KAESTEN, JSON.stringify(n)); } catch { /* gilt bis zum Neuladen */ } return n; });
    if (springen) setTimeout(() => document.querySelector(`[data-pa-kasten="${k}"]`)?.scrollIntoView({ behavior: "smooth", block: "start" }), 30);
  }, []);
  useEffect(() => { anAkte({ typ: "pa-kaesten", offen: kaesten }); window.dispatchEvent(new Event("resize")); /* die Liste misst ihren Platz neu */ }, [kaesten]);
  useEffect(() => { if (NUR_GLOCKE) return;
    const tipp = (ev: MouseEvent) => { const z = ev.target instanceof Element ? ev.target.closest<HTMLElement>("[data-mk-tag], [data-mk-balken]") : null; if (!z) return;
      const id = z.dataset.mkBalken || null; naechstesBild(() => listeZumZiel(id, !id)); };
    document.addEventListener("click", tipp); return () => document.removeEventListener("click", tipp); }, []);
  useEffect(() => { const an = (ev: MessageEvent) => { if (ev.origin !== location.origin || ev.source !== parent) return; const d = ev.data || {};
      if (d.typ === "pa-kasten" && ["notizen", "tagebuch", "verbinden"].includes(d.k)) kastenSetzen(d.k, !kaestenLesen()[d.k as Kasten]); };
    window.addEventListener("message", an); return () => window.removeEventListener("message", an); }, [kastenSetzen]);
  const verbindenOrt = useRef<HTMLDivElement>(null);
  useEffect(() => { const d = verbindenOrt.current?.querySelector("details"); if (!d) return; d.querySelector<HTMLElement>("summary")!.dataset.paKastenKnopf = "verbinden"; if (d.open !== kaesten.verbinden) d.open = kaesten.verbinden;
    const um = () => { if (d.open !== kaestenLesen().verbinden) kastenSetzen("verbinden", d.open, false); }; d.addEventListener("toggle", um); return () => d.removeEventListener("toggle", um); }, [kaesten.verbinden, kastenSetzen]);
  const laden = useCallback(async () => {
    try { const handle = await browserVault(), d = await readLocalVaultData(handle); setStand({ handle, records: d.records, relations: d.relations }); setFehler(""); anAkte({ typ: "pa-kalender-geaendert" }); }
    catch (g) { setFehler(g instanceof Error ? g.message : String(g)); }
  }, []);
  useEffect(() => { void laden(); }, [laden]);
  // Die Hülle sagt der Glocke (oder dem offenen Kalender), dass ein Termin dazugekommen ist: nur neu lesen, nie neu laden (ein laufendes Schreiben in den Kalender darf nicht abbrechen)
  useEffect(() => { const neu = (ev: MessageEvent) => { if (ev.origin === location.origin && ev.source === parent && ev.data?.typ === "pa-neu-lesen") void exklusiv(async () => undefined).then(laden); };
    window.addEventListener("message", neu); return () => window.removeEventListener("message", neu); }, [laden]);
  useEffect(() => { const neu = () => void laden(); window.addEventListener(GEAENDERT, neu); return () => window.removeEventListener(GEAENDERT, neu); }, [laden]); // „Zeigen“ an einem Familientermin
  // Vollbild (0.9.30): der Kalender endet über der Kästen-Leiste. Ihre Höhe hängt am Stil des Klons (2.28.122: Überschriften als Pillen, 9 px höher) –
  // darum gemessen statt fest: --pa-kaesten-h folgt der echten Höhe, seite.css nimmt sie als Abstand unten.
  useEffect(() => { const k = document.querySelector("[data-pa-kaesten]"); if (!k || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => document.body.style.setProperty("--pa-kaesten-h", `${Math.ceil(k.getBoundingClientRect().height)}px`)); ro.observe(k); return () => ro.disconnect(); });
  // Haken, die ein Ende der App mitten im Schreiben liegen ließ, trägt der Kern beim Öffnen nach (FA 2.28.143).
  useEffect(() => { if (stand.handle) void fristSammlerAnbinden(stand.handle, async () => { await laden(); }, () => undefined); }, [stand.handle, laden]);
  // Verbundener Kalender (Google, Microsoft, Gerätekalender, Datei): Abgleich und Anmeldung der Familienakte, unverändert.
  const fuehrer = useFuehrer(laden);
  useKalenderAutoAbgleich(fuehrer ? stand.handle : null, stand.records, stand.relations, laden, setMeldung);
  // ⟳ am Kalender (Familienakte 2.28.107, Fund 8): dort meldet die Startseite der Familienakte, was „Aktualisieren“ tut – in der Akte
  // gibt es sie nicht, ohne diese Zeile täte der Knopf nichts. Hier: Kalender holen und abgleichen (`kalenderJetzt` des Klons), neu lesen.
  useEffect(() => {
    if (NUR_GLOCKE || !stand.handle) return undefined;
    const handle = stand.handle;
    aktualisiererSetzen(async () => {
      try { const k = await kalenderJetzt(handle); await laden();
        setMeldung(k ? { kind: k.fehler ? "error" : "success", text: k.text } : { kind: "error", text: "Kein Kalender verbunden – unten „Kalender verbinden“." }); }
      catch (g) { setMeldung({ kind: "error", text: g instanceof Error ? g.message : String(g) }); }
    });
    return () => aktualisiererSetzen(null);
  }, [stand.handle, laden]);
  // ?fragen=1: die Glocke hat Unterschiede gefunden, der Tipp auf „Jetzt entscheiden“ führt hierher; gefragt wird, sobald dieses Fenster abgleicht.
  const gefragt = useRef(false);
  useEffect(() => { if (!fuehrer || !stand.handle || NUR_GLOCKE || gefragt.current || !frage.get("fragen")) return; gefragt.current = true; void aktualisieren(true); }, [fuehrer, stand.handle]);
  useEffect(() => { const hin = () => kastenSetzen("verbinden", true); window.addEventListener(KALENDER_OEFFNEN, hin); return () => window.removeEventListener(KALENDER_OEFFNEN, hin); }, [kastenSetzen]);
  useEffect(() => { if (!meldung) return; anAkte({ typ: "pa-kalender-meldung", gut: meldung.kind !== "error", text: meldung.text, fragen: Boolean(meldung.knopf) }); if (meldung.knopf) return; const t = window.setTimeout(() => setMeldung(null), 8000); return () => window.clearTimeout(t); }, [meldung]);
  // Einstieg aus der Hülle: ?tag=JJJJ-MM-TT&id=… zeigt den Tag (und den Eintrag), ?notiz=1 öffnet gleich das Notiz-Fenster.
  useEffect(() => {
    if (!stand.handle || NUR_GLOCKE) return;
    const tag = frage.get("tag"), id = frage.get("id");
    if (tag) { meinKalenderOeffnen(tag, id || undefined); window.setTimeout(() => naechstesBild(() => listeZumZiel(id)), 60); }
    else if (frage.get("alle")) meinKalenderOeffnen(undefined, undefined, true);
    // „Doppelte“ aus dem ⋯-Menü der Akte (Klaus 03.12.2026): Kalender öffnen und gleich die Liste der doppelten Termine zeigen.
    if (frage.get("doppelte")) doppelteOeffnen();
    if (frage.get("notiz")) eingabeOeffnen("erinnerung");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stand.handle]);
  const alle = useMemo(() => stand.records.filter((r) => memoryData(r) && r.status !== "archiviert").sort((a, b) => memoryData(b)!.eventAt.localeCompare(memoryData(a)!.eventAt)), [stand.records]);
  /* Notizen = mit Erinnerung (Aufgabe oder Frist hängt daran), Tagebuch = ohne. In der Familienakte zählt jeder dieser Einträge zum Tagebuch;
     „Tagebucheintrag …“ gesprochen speichert ohne Erinnerung (Claude entschieden, Freibrief 02.12.). */
  const mitErinnerung = useMemo(() => { const ids = new Set(stand.records.filter((r) => r.recordType === "task" || r.recordType === "deadline").map((r) => r.id));
    return new Set(stand.relations.filter((rel) => ids.has(rel.fromId)).map((rel) => rel.toId)); }, [stand.records, stand.relations]);
  const notizen = useMemo(() => alle.filter((r) => mitErinnerung.has(r.id)), [alle, mitErinnerung]);
  const tagebuch = useMemo(() => alle.filter((r) => !mitErinnerung.has(r.id)), [alle, mitErinnerung]);
  const glocke = <AppGlocke records={stand.records} relations={stand.relations}
    onOeffnen={(z) => { const tag = new Date(z.beginn).toLocaleDateString("sv-SE"); if (NUR_GLOCKE) anAkte({ typ: "pa-kalender-oeffnen", tag, id: z.recordId }); else { meinKalenderOeffnen(tag, z.recordId); window.setTimeout(() => naechstesBild(() => listeZumZiel(z.recordId)), 60); } }}
    onErledigt={async (z) => { if (stand.handle) { await terminStandSetzen(stand.handle, z.recordId, "erledigt"); await laden(); } }}/>;
  if (NUR_GLOCKE) return glocke;
  const bearbeitet = aendern ? stand.records.find((r) => r.id === aendern) || null : null;
  // Dieselbe Umgebung wie in der Familienakte (app-shell, site-main), damit ihre Stile
  // unverändert greifen: Maße und Lage der Knöpfe kommen von dort, nicht von hier (Klaus 18.11.).
  // Kein eigener Kopf: der Erinnerungs-Knopf des Klons sitzt im Kopf der Karte „Notizen“ (Klaus 18.11.: oben keine ganze Reihe
  // verschenken, am Handy zählt die Höhe). Die Seitenleiste ist die der Familienakte (Griff am rechten Rand).
  /* Das eine Fenster hängt einmal an der Seite; jeder Einstieg ruft eingabeOeffnen(art). Im Kopf der Notizen nur das Blatt (Notiz), im Kopf
     des Tagebuchs das Buch. Die Glocke (Erinnerung) ist im Kasten heraus (Klaus 04.12.2026: „die Glocke steht schon oben“ – Leiste der Akte,
     ?notiz=1, und „Notizen“ im Kalender des Klons). */
  const fensterHost = <NotizFensterHost vaultHandle={stand.handle} records={stand.records} relations={stand.relations}
      onGespeichert={async (text) => { await laden(); setMeldung({ kind: "success", text }); }} onFehler={(text) => setMeldung({ kind: "error", text })} onKalender={(tag) => meinKalenderOeffnen(tag)} onTagebuch={() => kastenSetzen("tagebuch", true)}/>;
  const artKnopf = (art: EingabeArt) => { const a = eingabeArtAngabe(art);
    return <button type="button" className="icon-button" onClick={() => eingabeOeffnen(art)} title={a.hinweis} aria-label={a.wort} aria-haspopup="dialog" data-pa-eingabe={art}><ArtSymbol art={art} size={18}/></button>; };
  const notizKnopf = <span className="pa-eingabe-knoepfe">{artKnopf("notiz")}</span>;
  const zeile = (r: FamilyRecordUnion, tb: boolean) => { const d = memoryData(r)!, offen = auf === r.id, st = tb && d.stimmung ? STIMMUNGEN.find((x) => x.wert === d.stimmung) : undefined;
    return <li key={r.id} data-pa-notiz={r.id} className={offen ? "offen" : undefined}><div className="fz-kopf fz-voll">
      <span className="mk-zeit">{st ? <span aria-label={`Stimmung: ${st.wort}`}>{st.zeichen} </span> : null}{new Date(d.eventAt).toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit" })}</span>
      <span className="mk-text"><strong><FlachText text={d.title} ganz={offen}/></strong>{offen && d.originalText && d.originalText !== d.title && <small>{d.originalText}</small>}</span>
      <KnopfLeiste titel={d.title}>
        {stand.handle && <StiftKnopf titel={d.title} onClick={() => setAendern(r.id)} data-pa-notiz-stift/>}
        {stand.handle && <NotizLoeschen id={r.id} titel={d.title} vaultHandle={stand.handle} onGeloescht={async (text) => { await laden(); setMeldung({ kind: "success", text }); }}/>}
        <AugeKnopf offen={offen} titel={d.title} onClick={() => setAuf(offen ? null : r.id)}/>
      </KnopfLeiste></div></li>; };
  const kasten = (k: Kasten, titel: string, info: string, kind: ReactNode, extra?: ReactNode) =>
    <section className={`card pa-kasten${kaesten[k] ? " auf" : ""}`} data-pa-kasten={k} {...(k === "notizen" ? { "data-pa-notizen": "" } : {})}>
      <div className="card-heading pa-kasten-kopf"><button type="button" className="pa-kasten-knopf" aria-expanded={kaesten[k]} onClick={() => kastenSetzen(k, !kaesten[k], false)} data-pa-kasten-knopf={k}>
        {ART_BILD[k] && <ArtSymbol art={ART_BILD[k]!} size={18}/>}<h2>{titel}</h2>{info && <small>{info}</small>}<span className="pa-pf" aria-hidden="true">›</span></button>{extra}</div>
      {kaesten[k] && <div className="pa-kasten-innen">{kind}</div>}</section>;
  /* „Kalender verbinden“ (0.9.86, Klaus 31.12.2026: „waagerecht, so wie bei Familienakte“): die Karte des Klons steht für sich, ohne zweiten Kasten darum. Auf und zu merkt sich die Akte wie bei den anderen Kästen. */
  const verbinden = <div data-pa-verbinden data-pa-kasten="verbinden" ref={verbindenOrt}><KalenderVerbinden vaultHandle={stand.handle} records={stand.records} relations={stand.relations} onRefresh={laden} onNotice={setMeldung}/></div>;
  return <div className="app-shell pa-kalender">
    <main className={`site-main${Object.values(kaesten).some(Boolean) ? " pa-offen" : ""}`}>
    {fehler && <p className="form-error" role="alert">{fehler}</p>}
    <KalenderAnmeldeHinweis vaultHandle={stand.handle} records={stand.records} relations={stand.relations} onRefresh={laden} onNotice={setMeldung}/>
    {meldung && <p className={meldung.kind === "error" ? "form-error" : "erledigt-meldung"} role="status" data-pa-meldung>{meldung.text}
      {/* „hier und im Kalender geändert“ (HS5 22.12.2026, Fund der PB): die Meldung des Klons bringt ihren Knopf mit; ohne ihn blieb das automatische Holen stumm stehen. */}
      {meldung.knopf && <button type="button" className="button primary" data-pa-meldung-knopf onClick={() => { const e = meldung.knopf!.ereignis; setMeldung(null); window.dispatchEvent(new Event(e)); }}>{meldung.knopf.text}</button>}</p>}
    <MeinKalender vaultHandle={stand.handle} records={stand.records} relations={stand.relations} onRefresh={laden} onNotice={setMeldung}/>
    {/* Kästen in einer Hülle: untereinander über die volle Breite (0.9.86), im Vollbild als Leiste unten (seite.css, Klaus 03.12.) */}
    <div className="pa-kaesten" data-pa-kaesten>
    {kasten("notizen", "Notizen", String(notizen.length), notizen.length ? <ul className="mk-liste">{notizen.map((r) => zeile(r, false))}</ul> : <p className="muted">Noch keine Notiz.</p>, notizKnopf)}
    {kasten("tagebuch", "Tagebuch", tagebuch.length ? `letzter Eintrag: ${wannKurz(memoryData(tagebuch[0])!.eventAt)}` : "",
      tagebuch.length ? <ul className="mk-liste" data-pa-tagebuch>{tagebuch.map((r) => zeile(r, true))}</ul> : <p className="muted">Noch kein Eintrag.</p>, artKnopf("tagebuch"))}
    {verbinden}
    </div>
    {/* Papierkorb (Klaus 04.12.2026: „Gibt es hier im Kalender einen Papierkorb? Habe ich noch nie gesehen.“) – die Karte der Familienakte, unverändert. */}
    {stand.handle && <div data-pa-papierkorb><PapierkorbKarte vaultHandle={stand.handle} stand={stand.records} onRefresh={laden} onNotice={setMeldung}/></div>}
    {bearbeitet && stand.handle && memoryData(bearbeitet) && <MemoryBearbeiten event={bearbeitet} data={memoryData(bearbeitet)!} aufgaben={aufgabenZu(stand, bearbeitet.id)} vaultHandle={stand.handle}
      onZu={() => setAendern(null)} onGespeichert={async (text) => { await laden(); setMeldung({ kind: "success", text: text || "Notiz gespeichert." }); }}/>}
    {glocke}
    {fensterHost}
    {/* Fragen „hier und im Kalender geändert“ (Familienakte 2.28.107): dort hängt der Host an der Startseite – hier an der Kalender-Seite. */}
    {!NUR_GLOCKE && <KalenderFragenHost vaultHandle={stand.handle} onRefresh={laden} onNotice={(n) => setMeldung({ kind: n.kind === "error" ? "error" : "success", text: n.text })}/>}
    <PageDialogHost/>
    </main>
    <Seitenleiste seite="kalender" kannZurueck zurueck={() => anAkte({ typ: "pa-kalender-geh", wohin: "zurueck" })} zurStartseite={() => anAkte({ typ: "pa-kalender-geh", wohin: "start" })}
      zurAuswahl={() => anAkte({ typ: "pa-kalender-geh", wohin: "baum" })} zurHilfe={() => anAkte({ typ: "pa-kalender-geh", wohin: "hilfe" })}/>
    </div>;
}

// Nur die Glocke (unsichtbarer Rahmen in der Akte): der Hülle sagen, wann sie läutet, damit sie den Rahmen zeigt.
if (NUR_GLOCKE) {
  document.documentElement.classList.add("pa-nur-glocke");
  let an = false;
  new MutationObserver(() => { const jetzt = Boolean(document.querySelector("[data-app-glocke]")); if (jetzt !== an) { an = jetzt; anAkte({ typ: "pa-glocke", an }); } }).observe(document.body, { childList: true, subtree: true });
}
// Das Anmeldefenster (Google, Microsoft) kehrt auf diese Seite zurück: dann nur das Ergebnis weitergeben und schließen.
if (!anmeldeRueckkehr()) createRoot(document.getElementById("pa-kalender")!).render(<Seite/>);

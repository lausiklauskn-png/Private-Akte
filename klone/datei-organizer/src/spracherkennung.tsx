/**
 * Einstellungen › Spracherkennung (Nachtsitzung 01.12.2026; Bauregel Sage docs/BAUREGEL_WHISPER_ABLAGE.md und
 * components/21_spracheingabe.md § „Dritter Weg“; Vorbild Mein Mixarium neu/spracherkennung.mjs, hier im Aussehen des Organizers).
 * Zahnrad an der Suchleiste unter „Finden“ (dort ist das Mikrofon). Erklärungen hinter dem Fragezeichen, anfangs zu.
 *  - Wahl: Google (ab Werk = das Mikrofon, das die App schon hat) oder „Auf dem Gerät“ (wählbar, sobald eine Stufe da ist).
 *  - Stufen Klein/Mittel/Groß: Herunterladen (Pin + SHA-256 im Sprachkern), Größe, Mülleimer, „Dieses Gerät“ (Speicher-Urteil).
 *  - Gemeinsame Ablage (nur Datei-Organizer Pro unter Android): Ordner `KI-Modelle` wählen, Umzug aus dem App-Speicher, vor jedem
 *    Laden erst dort nachsehen.
 *  - Testfeld: zwei Knöpfe Google und Whisper, jeder hört bis „Fertig“, nichts gleichzeitig; Google über denselben Weg wie das Mikrofon.
 *    Nur gemessene Werte.
 */
import { useEffect, useRef, useState } from "react";
import { Check, Download, Mic, Settings, Trash2, X } from "lucide-react";
import { Info } from "./ui.tsx";
import { STUFEN_FOLGE, stufenName, ladeGroesse, mb, speicherUrteil, urteilText, probesatz, trefferquote, stufeLaden, stufeLoeschen, erkenne,
  rechenStand, freigebenImHintergrund, geladeneStufe, freigeben, type Stufe, ABLAGE } from "../lib/sprachkern/spracherkennung.mjs";
import { aufnehmenSicher } from "./aufnahme-sicher.ts";
import { paket, holen, umziehen, entfernen, eintragen, andereApps, hfUrl, mikroErlaubnis, WHISPER_ORDNER, BEDEUTUNG_ORDNER } from "../lib/sprachkern/modellablage.mjs";
import { sr, srAbo, srStand, srWahl, srWahlSetzen, srIrgendeine, srAndroidMoeglich, srAndroidWaehlen, srErkennung, APP_ABLAGE_NAME, WEITER_SCHLUESSEL, denkt } from "./sr-zustand.ts";
import { mikrofonSichern, mikrofonVorschalten, mikrofonWahl, mikrofone, type Mikrofon } from "../lib/sprache/mikrofon.ts";
import { googleWeg } from "./diktat.ts";
import type { Meldung } from "./app.tsx";

const MODELL: Record<Stufe, string> = { klein: "Whisper base", mittel: "Whisper small", gross: "Whisper large-v3-turbo" };
/** Sprachen mit Beispielsätzen im Sprachkern, mit der Sprachmarke für die Erkennung. */
export const TEST_SPRACHEN: [string, string, string][] = [["de", "Deutsch", "de-DE"], ["en", "English", "en-GB"], ["fr", "Français", "fr-FR"], ["es", "Español", "es-ES"],
  ["it", "Italiano", "it-IT"], ["pt", "Português", "pt-PT"], ["pl", "Polski", "pl-PL"], ["tr", "Türkçe", "tr-TR"], ["ru", "Русский", "ru-RU"], ["uk", "Українська", "uk-UA"],
  ["ar", "العربية", "ar-SA"], ["fa", "فارسی", "fa-IR"], ["ps", "پښتو", "ps-AF"], ["zh", "中文", "zh-CN"]];
const gb = () => { const n = Number((navigator as Navigator & { deviceMemory?: number }).deviceMemory); return Number.isFinite(n) && n > 0 ? n : null; };
const sek = (ms: number) => `${(ms / 1000).toFixed(1).replace(".", ",")} s`;

type Zeile = { weg: string; text?: string; ms?: number | null; quote?: number; kerne?: number; hinten?: boolean; hinweis?: string };
let freigabeAn = false;

/** Zahnrad an der Suchleiste. */
export function SrZahnrad({ offen, umschalten }: { offen: boolean; umschalten: () => void }) {
  return <button type="button" className={`info-knopf ${offen ? "aktiv" : ""}`} data-sr-einstellungen aria-expanded={offen} aria-label="Einstellungen: Spracherkennung" title="Einstellungen: Spracherkennung" onClick={umschalten}><Settings size={18}/></button>;
}

export function SpracherkennungGruppe({ setMeldung, testOffen: testAnfang = false }: { setMeldung: (m: Meldung) => void; testOffen?: boolean }) {
  const [, neu] = useState(0);
  const zeichne = () => neu((n) => n + 1);
  const [laedt, setLaedt] = useState<{ stufe: Stufe; anteil: number; text: string } | null>(null);
  const [test, setTest] = useState(testAnfang);
  useEffect(() => { const ab = srAbo(zeichne); void srStand(); if (!freigabeAn) { freigabeAn = true; freigebenImHintergrund(document); } return ab; }, []);
  // Erkennung „Android“ und Wahl des Mikrofons (Klaus 03.12.2026, Stand wie Familienakte; lib/sprache/ aus dem Familienbüro mit Pin).
  const [mikros, setMikros] = useState<Mikrofon[]>([]);
  const [mikroId, setMikroId] = useState(mikrofonWahl);
  useEffect(() => {
    mikrofonVorschalten(window);
    const lesen = () => void mikrofone(window).then(setMikros);
    lesen(); const md = navigator.mediaDevices; md?.addEventListener?.("devicechange", lesen);
    return () => md?.removeEventListener?.("devicechange", lesen);
  }, []);
  const androidDa = srAndroidMoeglich(), erk = srErkennung();
  const melde = (text: string, art?: "halt" | "fehler") => setMeldung({ text, art });
  const w = srWahl(), nativ = sr.nativ, gewaehlt = sr.ablage.gewaehlt;
  const wahlSetzen = (aend: Partial<typeof w>) => srWahlSetzen({ ...srWahl(), ...aend });

  async function laden(x: Stufe) {
    if (laedt) return;
    const u = speicherUrteil(x, gb());
    if (!confirm(`${stufenName(x)} laden?\n\nLädt ${mb(ladeGroesse(x))} MB von Hugging Face (${MODELL[x]}) ${gewaehlt ? "in den gewählten Ordner, falls die Stufe dort noch fehlt" : "in den Speicher dieser App"}. Das geschieht einmal; danach geht es ohne Netz.\n\n${urteilText(u, gb())}${u === "zu-wenig" ? " · Die Erkennung kann scheitern; dann bleibt Google." : ""}`)) return;
    const fort = (a: number, g: number, t: number) => setLaedt({ stufe: x, anteil: a, text: `${mb(g)} von ${mb(t)} MB` });
    setLaedt({ stufe: x, anteil: 0, text: "" });
    try {
      if (nativ && gewaehlt) {   /* erst nachsehen, ob die Stufe schon im gemeinsamen Ordner liegt (eine andere App) */
        const p = paket(x);
        const e = await holen(nativ, p, { app: APP_ABLAGE_NAME, fortschritt: fort, quelle: (d) => fetch(hfUrl(p, d)) });
        melde(e === "vorhanden" ? `${stufenName(x)} lag schon im Ordner und ist übernommen.` : `${stufenName(x)} ist geladen und geprüft.`);
      } else {
        await stufeLaden(x, { fortschritt: fort });
        try { await navigator.storage?.persist?.(); } catch { /* der Browser darf nein sagen */ }
        melde(`${stufenName(x)} ist geladen und geprüft.`);
      }
      if (srWahl().weg !== "geraet") wahlSetzen({ stufe: x });
    } catch (f) {
      melde((f as Error)?.name === "PinFehler" ? "Die geladene Datei stimmt nicht mit der Prüfsumme überein und wurde gelöscht." : "Laden hat nicht geklappt. Google bleibt.", "fehler");
    } finally { setLaedt(null); await srStand(); }
  }
  async function loeschen(x: Stufe) {
    if (nativ && ABLAGE.unter[x]) {
      const andere = await andereApps(nativ, WHISPER_ORDNER, APP_ABLAGE_NAME).catch(() => [] as string[]);
      if (!confirm(andere.length ? `${stufenName(x)} löschen? Wird auch von ${andere.join(", ")} benutzt. Trotzdem löschen?` : `${stufenName(x)} löschen? Gibt ${mb(sr.platz[x] || 0)} MB frei.`)) return;
      if (geladeneStufe() === x) freigeben();
      await entfernen(nativ, paket(x), APP_ABLAGE_NAME);
    } else {
      if (!confirm(`${stufenName(x)} löschen? Gibt ${mb(sr.platz[x] || 0)} MB frei. Du kannst die Stufe später wieder laden.`)) return;
      await stufeLoeschen(x);
    }
    await srStand();
  }
  async function ablageWaehlen() {
    if (!nativ || laedt) return;
    if (!confirm("Lege einen Ordner „KI-Modelle“ an und wähle ihn. Alle Apps wählen denselben.\n\nDarin entstehen „Whisper-Sprachmodelle“ und „Bedeutungsmodelle“. Der Ordner bleibt beim Deinstallieren erhalten.")) return;
    let r: { ort?: string };
    try { r = await nativ.wahl(); } catch (f) { const m = String((f as Error)?.message || f); if (!/abgebrochen|cancel/i.test(m)) melde(m, "fehler"); return; }
    sr.ablage.gewaehlt = true; sr.ablage.ort = r.ort || "";
    try { await eintragen(nativ, WHISPER_ORDNER, APP_ABLAGE_NAME); await eintragen(nativ, BEDEUTUNG_ORDNER, APP_ABLAGE_NAME); }
    catch { melde("In den Ordner lässt sich nicht schreiben.", "fehler"); return; }
    let c: Cache | null = null; try { c = await caches.open("transformers-cache"); } catch { /* kein Zwischenspeicher */ }
    let um = 0;
    for (const x of STUFEN_FOLGE) {
      try {
        const e = await umziehen(nativ, paket(x), { app: APP_ABLAGE_NAME, cache: c, fortschritt: (a, g, t) => setLaedt({ stufe: x, anteil: a, text: `zieht um: ${mb(g)} von ${mb(t)} MB` }) });
        if (e !== "nichts") um++;
      } catch (f) { melde((f as Error)?.name === "PinFehler" ? "Die Datei im App-Speicher stimmt nicht mit der Prüfsumme überein; sie bleibt dort." : "Umzug hat nicht geklappt.", "fehler"); }
    }
    setLaedt(null); freigeben(); await srStand();
    melde(um ? `Ablage gewählt. ${um} Modell(e) liegen jetzt dort.` : "Ablage gewählt. Im Speicher dieser App lag kein Modell zum Umziehen; was du ab jetzt herunterlädst, kommt in den Ordner.");
  }

  return <><section className="card einstellungen sr-gruppe" data-spracherkennung>
    <div className="card-heading"><h3>Einstellungen · Spracherkennung</h3>
      <Info titel="Spracherkennung" punkte={[
        "Welche Erkennung schreibt, was du ins Mikrofon sprichst.",
        ...(androidDa ? ["Android (ab Werk in dieser App): Androids Erkennung ohne Fenster – hört, bis du noch einmal tippst, Pausen sind erlaubt, und nimmt das gewählte Mikrofon (auch Bluetooth)."] : []),
        "Google: das Mikrofon, das die App schon hat (in der Android-App das Sprachfenster von Android). Der Ton geht zur Erkennung an Google, das braucht Netz.",
        "Mikrofon: gilt für „Android“ und „Auf dem Gerät“. Bluetooth und USB erst ab Android 12; Namen zeigt der Browser erst nach einer Mikrofon-Erlaubnis.",
        "Auf dem Gerät: ein Whisper-Modell rechnet in diesem Gerät, ohne Netz. Es wird einmal geladen. In den Arbeitsspeicher kommt es nur, wenn du sprichst; ist die App im Hintergrund, wird es freigegeben.",
        "Whisper rechnet nach dem Sprechen; das dauert je nach Gerät einige Sekunden. Ruhe geht nicht an das Modell, weil Whisper sonst Sätze erfindet.",
        "Mittel ist empfohlen. „knapp“ oder „zu wenig“ an einer Stufe warnt nur; laden kannst du trotzdem.",
        ...(nativ ? ["Ablage: ein Ordner „KI-Modelle“ (z. B. auf der SD-Karte), den alle Pro-Apps wählen. Dann liegt jedes Modell nur einmal auf dem Gerät."] : []),
      ]}/></div>
    <div className="sr-wahl" role="radiogroup" aria-label="Spracherkennung">
      <button type="button" className="sr-chip" role="radio" aria-checked={erk === "google"} data-sr-weg="google" onClick={() => { if (androidDa) srAndroidWaehlen(false); wahlSetzen({ weg: "google" }); }}>Google</button>
      {androidDa && <button type="button" className="sr-chip" role="radio" aria-checked={erk === "android"} data-sr-weg="android" onClick={() => { srAndroidWaehlen(true); wahlSetzen({ weg: "google" }); }}>Android</button>}
      <button type="button" className="sr-chip" role="radio" aria-checked={w.weg === "geraet"} data-sr-weg="geraet" disabled={!srIrgendeine()} onClick={() => { const st = sr.da[w.stufe] ? w.stufe : STUFEN_FOLGE.find((x) => sr.da[x]) || w.stufe; wahlSetzen({ weg: "geraet", stufe: st }); }}>Auf dem Gerät</button>
      {!srIrgendeine() && <small className="leise sr-wahl-hinweis">„Auf dem Gerät“ wählbar, sobald unten ein Modell geladen ist</small>}
    </div>
    <label className="sr-zeile sr-mikrofon" data-sr-mikrofon><strong>Mikrofon:</strong> <select value={mikroId} onChange={(e) => { const id = e.currentTarget.value; mikrofonSichern(id); setMikroId(id); }} aria-label="Mikrofon"><option value="">Mikrofon des Geräts</option>{mikros.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}</select>{erk === "google" && mikroId ? <small className="leise"> Google hört das Mikrofon des Geräts; das gewählte nehmen „Android“ und „Auf dem Gerät“.</small> : null}</label>
    <button type="button" className="text-link" aria-expanded={test} data-sr-test-knopf onClick={() => setTest(!test)}><Mic size={15}/>Testfeld {test ? "schließen" : "öffnen"}</button>
    {test && <Testfeld melde={melde}/>}
  </section>
  <section className="card einstellungen sr-gruppe" data-sr-modelle>
    <div className="card-heading"><h3>Auf dem Gerät · Modelle</h3>{nativ && gewaehlt && <Info titel="Ablage" punkte={[`Das Modell liegt in „${WHISPER_ORDNER}“ auf ${sr.ablage.ort || "?"} und bleibt beim Deinstallieren erhalten. Löschen über den Mülleimer oder die Datei-App.`]}/>}</div>
    <ul className="sr-stufen">{STUFEN_FOLGE.map((x) => {
      const u = speicherUrteil(x, gb()), jetzt = w.weg === "geraet" && w.stufe === x, l = laedt?.stufe === x;
      const unter = l ? `wird geladen: ${Math.round(laedt!.anteil * 100)} %${laedt!.text ? " · " + laedt!.text : ""}`
        : sr.da[x] && ABLAGE.unter[x] ? `im Ordner${sr.ablage.von[x] ? ` (von ${sr.ablage.von[x]} geladen)` : ""} · ${mb(sr.platz[x] || 0)} MB`
        : sr.da[x] ? `geladen · belegt ${mb(sr.platz[x] || 0)} MB` : `${mb(ladeGroesse(x))} MB`;
      return <li key={x} className="sr-stufe" data-sr-stufe={x} title={MODELL[x]}>
        <Mic size={16}/><span className="sr-name"><b>{stufenName(x)}</b>{x === "mittel" ? <em className="sr-marke"> · empfohlen</em> : u === "knapp" || u === "zu-wenig" ? <em className="sr-marke warn"> · {u === "knapp" ? "knapp" : "zu wenig Speicher"}</em> : null}<small>{unter}</small></span>
        <span className="sr-knoepfe">{l ? null : sr.da[x]
          ? <>{jetzt ? <span className="badge gut"><Check size={13}/>in Gebrauch</span> : <button type="button" className="button klein" data-sr-nehmen={x} onClick={() => wahlSetzen({ weg: "geraet", stufe: x })}>Nehmen</button>}
              <button type="button" className="text-link nur-symbol" aria-label={`${stufenName(x)} löschen`} title={`${stufenName(x)} löschen`} data-sr-loeschen={x} onClick={() => void loeschen(x)}><Trash2 size={16}/></button></>
          : <button type="button" className={`button klein symbol-handy ${x === "mittel" ? "primary" : ""}`} disabled={!!laedt} data-sr-laden={x} aria-label={`${stufenName(x)} herunterladen`} title={`${stufenName(x)} herunterladen`} onClick={() => void laden(x)}><Download size={15}/><span className="knopf-wort">Herunterladen</span></button>}</span>
      </li>;
    })}</ul>
    {nativ && <div className="sr-zeile" data-sr-ablage>
      <span><b>Ablage</b><small className="leise">{gewaehlt ? `„${WHISPER_ORDNER}“ auf ${sr.ablage.ort || "?"}` : "Speicher dieser App"}</small></span>
      <button type="button" className="button klein" disabled={!!laedt} data-sr-ablage-waehlen onClick={() => void ablageWaehlen()}>{gewaehlt ? "Ändern" : "Ablage wählen"}</button>
    </div>}
    <p className="leise sr-geraet" data-sr-geraet><b>Dieses Gerät:</b> {urteilText(speicherUrteil(w.stufe, gb()), gb())}</p>
  </section></>;
}

function Testfeld({ melde }: { melde: (t: string, art?: "halt" | "fehler") => void }) {
  const [sprache, setSprache] = useState("de");
  const [nr, setNr] = useState(0);
  const [eigen, setEigen] = useState<string | null>(null);
  const [laeuft, setLaeuft] = useState<"" | "google" | "hoert" | "rechnet">("");
  const [zeilen, setZeilen] = useState<Zeile[]>([]);
  const stopp = useRef<(() => void) | null>(null);
  const satz = eigen != null ? eigen : probesatz(sprache, nr, "kueche");
  const marke = (TEST_SPRACHEN.find((s) => s[0] === sprache) || TEST_SPRACHEN[0])[2];
  const google = googleWeg();
  const geladen = STUFEN_FOLGE.filter((x) => sr.da[x]);
  const zeile = (weg: string, r: { text?: string; ms?: number | null }, extra: Partial<Zeile> = {}): Zeile =>
    !r.text ? { weg, hinweis: "nichts erkannt" } : { weg, text: r.text, ms: r.ms ?? null, quote: trefferquote(satz, r.text, sprache).quote, ...extra };
  const setze = (z: Zeile) => setZeilen((a) => a.filter((y) => y.weg !== z.weg).concat(z));
  const neuerSatz = (f: () => void) => { f(); setZeilen([]); };

  function googleLos() {
    if (!google || laeuft) return;
    setLaeuft("google");
    let text = "", letzte = 0, davor = 0;
    stopp.current = google(marke, (t) => { text = t; davor = letzte; letzte = Date.now(); }, () => {
      stopp.current = null; setLaeuft("");
      /* Dauer: vom vorletzten bis zum letzten Zwischenstand (ohne Zwischenstand – Android-Sprachfenster – „—“). */
      setze(zeile("google", { text, ms: davor && letzte ? letzte - davor : null }));
    });
  }
  async function whisperLos() {
    if (laeuft || !geladen.length) return;
    if (!satz.trim()) { melde("Bitte zuerst einen Satz eintragen.", "halt"); return; }
    if (!(await mikroErlaubnis({ wo: "testfeld", schluessel: WEITER_SCHLUESSEL, vorher: freigeben }))) { melde("Ohne Mikrofon-Erlaubnis geht es nicht.", "halt"); return; }
    setLaeuft("hoert");
    const a = aufnehmenSicher({ maxSek: 60, stilleEnde: Infinity });   /* hört bis „Fertig“ */
    stopp.current = a.stopp;
    let ton: { audio: Float32Array };
    try { ton = await a.fertig; } catch (e) { stopp.current = null; setLaeuft(""); melde(`Kein Mikrofon: ${(e as Error)?.message || e}`, "fehler"); return; }
    stopp.current = null; setLaeuft("rechnet");
    for (const x of geladen) {
      try {
        if (geladeneStufe() !== x) { denkt("[data-sr-los]", `${stufenName(x)}: Modell lädt …`); await stufeLaden(x); }
        denkt("[data-sr-los]", `${stufenName(x)}: Modell erkennt …`);
        const r = await erkenne(ton.audio, { stufe: x, sprache }), rs = rechenStand();
        setze(r.stille ? { weg: x, hinweis: "Nur Ruhe gehört, nichts erkannt" } : zeile(x, r, { kerne: rs.kerne, hinten: rs.worker }));
      } catch (e) { setze({ weg: x, hinweis: "Fehler beim Rechnen: " + String((e as Error)?.message || e).slice(0, 80) }); }
      denkt("[data-sr-los]", "");
    }
    setLaeuft("");
  }
  const nehmen = (weg: string) => { const w = srWahl(); srWahlSetzen(weg === "google" ? { ...w, weg: "google" } : { ...w, weg: "geraet", stufe: weg as Stufe }); melde(weg === "google" ? "Spracherkennung: Google" : `Spracherkennung: ${stufenName(weg as Stufe)} auf dem Gerät`); };
  const reihen = srWahl().weg === "geraet" ? [...geladen, "google"] : ["google", ...geladen];

  return <div className="sr-test" data-sr-test>
    <div className="sr-test-kopf">
      <select value={sprache} aria-label="Sprache des Satzes" data-sr-test-sprache onChange={(e) => neuerSatz(() => { setSprache(e.target.value); setNr(0); })}>{TEST_SPRACHEN.map(([c, n]) => <option key={c} value={c}>{n}</option>)}</select>
      <button type="button" className="sr-chip" aria-pressed={eigen == null && nr === 0} data-sr-satz="bsp" onClick={() => neuerSatz(() => { setEigen(null); setNr(0); })}>Beispielsatz</button>
      <button type="button" className="sr-chip" data-sr-satz="anders" onClick={() => neuerSatz(() => { setEigen(null); setNr(nr + 1); })}>Anderer Satz</button>
      <button type="button" className="sr-chip" aria-pressed={eigen != null} data-sr-satz="eigen" onClick={() => neuerSatz(() => setEigen(eigen ?? ""))}>Eigener Satz</button>
    </div>
    {eigen != null ? <textarea className="sr-eigen" rows={2} dir="auto" aria-label="Eigener Satz" value={eigen} onChange={(e) => setEigen(e.target.value)} data-sr-eigen/> : <p className="sr-satz" dir="auto" data-sr-satz-text>„{satz}“</p>}
    <div className="button-row sr-los" data-sr-los>
      {laeuft ? <>
        <span className="badge" data-sr-laeuft>{laeuft === "google" ? "Google hört zu …" : laeuft === "hoert" ? "Whisper hört zu …" : "Erkennt …"}</span>
        {(laeuft === "google" || laeuft === "hoert") && <button type="button" className="button klein symbol-handy" aria-label="Fertig" title="Fertig" data-sr-fertig onClick={() => stopp.current?.()}><X size={14}/><span className="knopf-wort">Fertig</span></button>}
      </> : <>
        <button type="button" className="button klein" disabled={!google} data-sr-los-weg="google" onClick={googleLos}><Mic size={15}/>Google</button>
        <button type="button" className="button klein" disabled={!geladen.length} data-sr-los-weg="geraet" onClick={() => void whisperLos()}><Mic size={15}/>Whisper</button>
      </>}
    </div>
    <ul className="sr-karten">{reihen.map((weg) => {
      const r = zeilen.find((z) => z.weg === weg), name = weg === "google" ? "Google" : stufenName(weg as Stufe);
      return <li key={weg} className="sr-karte" data-sr-karte={weg}>
        <b>{name}</b>
        <p dir="auto" className={r?.text ? "" : "leise"}>{r?.text ?? r?.hinweis ?? (weg === "google" && !google ? "gibt es hier nicht" : "noch nicht gesprochen")}</p>
        {r?.text && <small className="leise" data-sr-werte>
          Dauer {r.ms != null ? sek(r.ms) : "—"} · Trefferquote {Math.round((r.quote || 0) * 100)} %
          {r.kerne ? ` · Kerne ${r.kerne}${r.kerne === 1 ? " (mehr lässt das Gerät nicht zu)" : ""}${r.hinten ? "" : " · im Vordergrund"}` : ""}
          {weg !== "google" && sr.platz[weg as Stufe] ? ` · Platz ${mb(sr.platz[weg as Stufe] || 0)} MB` : ""}
        </small>}
        {r?.text && <button type="button" className="button klein" data-sr-test-nehmen={weg} onClick={() => nehmen(weg)}>{weg === "google" ? "Google nehmen" : "Diese Stufe nehmen"}</button>}
      </li>;
    })}</ul>
    <div className="sr-test-fuss">{!geladen.length && <small className="leise">Noch keine Stufe geladen: im Vergleich steht nur Google.</small>}
      <Info titel="Testfeld" punkte={["Tippe „Google“ und sprich den Satz, dann „Fertig“. Danach dasselbe mit „Whisper“. Nichts läuft gleichzeitig.",
        "Nur gemessene Werte. Dauer: vom Ende des Sprechens bis zum Text (Google unter Android meldet keine Zwischenstände, dann „—“).",
        "Trefferquote: Anteil der Wörter des Satzes, die richtig ankamen. Kerne: wie viele Kerne Whisper wirklich bekam. Platz: was die Stufe belegt."]}/></div>
  </div>;
}

/**
 * Spracheingabe für das Suchfeld unter „Finden“ (Klaus 29.11.2026). Drei Wege, gleich wie Workflow PDF im Rahmen der Akten:
 * 1. Im Rahmen der Privaten Akte bzw. Familienakte: hat das Fenster darüber die Marke `FamilienakteDiktat` gesetzt (dort ersetzt der
 *    Klebstoff der Familienakte die Spracherkennung durch Androids Sprachfenster), nimmt der Organizer dieselbe – wie
 *    `rahmen/wfpdf-bruecke.js` (Private Akte) und `public/apps/fa-wfpdf-bruecke.js` Punkt 0 (Familienakte).
 * 2. Datei-Organizer Pro (Android): Plugin `ProSpeech` (DoSpeechPlugin.java) öffnet Androids Sprachfenster, die App nimmt nichts auf.
 * 3. Web-App (Basic): `SpeechRecognition` bzw. `webkitSpeechRecognition` des Browsers.
 * In der App ohne `ProSpeech` (Windows) gibt es keinen Weg – dann kein Knopf.
 * Dazu (Nachtsitzung 01.12.2026): ist in den Einstellungen „Auf dem Gerät“ gewählt und eine Stufe da, hört das Mikrofon mit Whisper
 * (src/sr-zustand.ts, Sprachkern lib/sprachkern/). Stille geht nie ans Modell; scheitert das Laden, nimmt es fail-soft den gewohnten
 * Weg 2 bzw. 3. Im Rahmen (Weg 1) bleibt es immer beim Diktat der Hülle.
 * Dazu (Klaus 03.12.2026, Stand wie Familienakte): in der Android-App die Erkennung „Android“ ohne Fenster (Plugin AndroidDiktat,
 * lib/sprache/ aus dem Familienbüro mit Pin) – ab Werk gewählt, hört bis zum zweiten Tipp, Pausen erlaubt, gewähltes Mikrofon.
 * Sie ersetzt dann Weg 2 (auch als Rückfall für Whisper). Kein stiller Rückfall auf das Sprachfenster: fehlt der Dienst, steht es da.
 */
import { geraetErkennung, freigeben, stufenName } from "../lib/sprachkern/spracherkennung.mjs";
import { aufnehmenSicher } from "./aufnahme-sicher.ts";
import { mikroErlaubnis } from "../lib/sprachkern/modellablage.mjs";
import { denkt, srAndroidAktiv, srGeraetStufe, srHier, srIrgendeine, WEITER_SCHLUESSEL } from "./sr-zustand.ts";
import { androidDiktat, androidHoeren, androidMoeglich } from "../lib/sprache/android-diktat.ts";
import { androidMikrofon, mikrofonVorschalten } from "../lib/sprache/mikrofon.ts";

type Ergebnis = { resultIndex?: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal?: boolean }> };
type Erkenner = {
  lang: string; interimResults: boolean; continuous: boolean;
  onresult: ((e: Ergebnis) => void) | null; onerror: ((e: unknown) => void) | null; onend: (() => void) | null;
  start(): void; stop(): void; abort?: () => void;
};
type ErkennerKlasse = new () => Erkenner;
type Sprach = { listen(o: { language: string; prompt?: string }): Promise<{ text?: string; cancelled?: boolean }> };
type DiktatFenster = Window & {
  SpeechRecognition?: ErkennerKlasse; webkitSpeechRecognition?: ErkennerKlasse; FamilienakteDiktat?: unknown;
  Capacitor?: { isNativePlatform?: () => boolean; getPlatform?: () => string; Plugins?: { ProSpeech?: Sprach } };
};

/** Hört einmal zu. `beiText` bekommt den bisher erkannten Text, `beiEnde` kommt immer genau einmal. Rückgabe beendet das Zuhören. */
export type Diktat = (sprache: string, beiText: (t: string) => void, beiEnde: () => void) => () => void;

function ausKlasse(K: ErkennerKlasse): Diktat {
  return (sprache, beiText, beiEnde) => {
    let fertig = false; const ende = () => { if (!fertig) { fertig = true; beiEnde(); } };
    let r: Erkenner;
    try { r = new K(); } catch { ende(); return () => {}; }
    r.lang = sprache; r.interimResults = true; r.continuous = false;
    r.onresult = (e) => { let t = ""; for (let i = 0; i < e.results.length; i++) t += e.results[i][0]?.transcript || ""; t = t.trim(); if (t) beiText(t); };
    r.onerror = () => ende(); r.onend = () => ende();
    try { r.start(); } catch { ende(); }
    return () => { try { r.stop(); } catch { /* schon zu */ } ende(); };
  };
}

function ausPlugin(p: Sprach): Diktat {
  return (sprache, beiText, beiEnde) => {
    let fertig = false; const ende = () => { if (!fertig) { fertig = true; beiEnde(); } };
    p.listen({ language: sprache, prompt: "Sprechen Sie jetzt" })
      .then((r) => { if (!fertig) { const t = (r?.text || "").trim(); if (t) beiText(t); } })
      .catch(() => { /* kein Sprachfenster: nichts eingetragen */ })
      .finally(ende);
    return ende;
  };
}

/** Der gewohnte Weg ohne Whisper („Google“ in den Einstellungen): Rahmen, Android-Sprachfenster oder Browser. */
export function googleWeg(w: DiktatFenster = window as DiktatFenster): Diktat | null {
  try {
    const oben = w.parent as DiktatFenster;
    if (oben && oben !== w && oben.FamilienakteDiktat) { const K = oben.SpeechRecognition || oben.webkitSpeechRecognition; if (K) return ausKlasse(K); }
  } catch { /* fremder Rahmen: eigener Weg */ }
  const cap = w.Capacitor;
  if (cap?.isNativePlatform?.()) { const p = cap.Plugins?.ProSpeech; return p && typeof p.listen === "function" ? ausPlugin(p) : null; }
  const K = w.SpeechRecognition || w.webkitSpeechRecognition;
  return K ? ausKlasse(K) : null;
}

const ANDROID_FEHLER: Record<string, string> = {
  "nicht-da": "Auf diesem Gerät gibt es keinen Erkennungsdienst für „Android“ – in den Einstellungen „Google“ wählen.",
  "not-allowed": "Ohne Mikrofon-Erlaubnis geht es nicht.",
  "audio-capture": "Das Mikrofon ist nicht erreichbar.",
  network: "Die Erkennung braucht gerade Netz.",
  "language-not-supported": "Diese Sprache kennt die Erkennung des Geräts nicht.",
};
let androidLauf = 0, whisperLauf = 0;
/** „Android“: hört, bis die Rückgabe gerufen wird; nur fertige Abschnitte kommen ins Feld, Abschnitte werden aneinandergehängt. */
export function androidWeg(w: Window = window, anker = "[data-suchfeld]"): Diktat | null {
  if (!androidMoeglich(w)) return null;
  return (sprache, beiText, beiEnde) => {
    /* 0.4.55 (Fund von Private Brain): ein Stopp, bevor das Plugin wirklich hört (Erlaubnis, Mikrofon wird gewählt), ging verloren. Jetzt endet das
     * Zuhören sofort, und was danach noch startet, wird gleich beendet – außer inzwischen läuft schon das nächste Diktat (dort räumt das Plugin selbst). */
    const P = androidDiktat(w)!, lauf = ++androidLauf, teile: string[] = [];
    let fertig = false, offen = false, zu = false;
    const ende = () => { if (!fertig) { fertig = true; beiEnde(); } };
    const start: typeof P.start = async (o) => { const r = await P.start(o); offen = true; if (zu && lauf === androidLauf) void Promise.resolve(P.stop()).catch(() => {}); return r; };
    const huelle = { Capacitor: { isNativePlatform: () => true, Plugins: { AndroidDiktat: { start, stop: () => P.stop(), addListener: P.addListener.bind(P) } } } } as unknown as Window;
    const g = androidHoeren(sprache, {
      beiText: (t) => { if (fertig) return; teile.push(t); beiText(teile.join(" ")); },
      beiEnde: (f) => {
        const text = f && !fertig ? ANDROID_FEHLER[f] : "";
        if (text) { denkt(anker, text); setTimeout(() => denkt(anker, ""), 5000); }
        ende();
      },
    }, huelle, androidMikrofon());
    return () => { if (offen) g.stopp(); else { zu = true; ende(); } };
  };
}

/** Whisper auf dem Gerät. `anker`: hinter diesem Feld steht während Laden/Erkennen „Modell lädt / erkennt … N s“.
 *  Scheitert das Laden oder Rechnen, hört `ersatz` (der gewohnte Weg) noch einmal zu. */
export function whisperWeg(stufe: Parameters<typeof stufenName>[0], anker: string, ersatz: Diktat | null): Diktat {
  return (sprache, beiText, beiEnde) => {
    const lauf = ++whisperLauf;
    let fertig = false, stopp: () => void = () => {}, abbruch = false, gestartet = false, geleitet = false;
    const loesen = () => { if (geleitet) { geleitet = false; if (lauf === whisperLauf) void Promise.resolve(androidDiktat(window)?.mikrofonLoesen?.()).catch(() => {}); } };
    const ende = () => { if (!fertig) { fertig = true; loesen(); denkt(anker, ""); beiEnde(); } };
    void (async () => {
      if (!(await mikroErlaubnis({ wo: "finden", schluessel: WEITER_SCHLUESSEL, vorher: freigeben }))) { ende(); return; }
      if (abbruch) { ende(); return; }
      mikrofonVorschalten(window);   /* gewähltes Mikrofon (Browser-Kennung) vor getUserMedia; der Sprachkern bleibt unverändert */
      const P = androidDiktat(window), mik = androidMikrofon();
      if (P?.mikrofonSetzen && mik > 0) { try { await P.mikrofonSetzen({ id: mik }); geleitet = true; } catch { /* dann das des Geräts */ } }
      if (abbruch) { loesen(); return; }   /* zweiter Tipp, während das Mikrofon gewählt wurde */
      const K = geraetErkennung({ stufe, aufnahme: aufnehmenSicher, beiPhase: (p) => denkt(anker, p === "laedt" ? "Modell lädt …" : p === "erkennt" ? "Modell erkennt …" : "") });
      let r: InstanceType<typeof K>;
      try { r = new K(); } catch { ende(); return; }
      let gescheitert = false;
      r.lang = sprache;
      r.onresult = (e) => { let t = ""; for (let i = 0; i < e.results.length; i++) t += e.results[i][0]?.transcript || ""; t = t.trim(); if (t) beiText(t); };
      r.onerror = (e) => { if (e.error === "geraet") gescheitert = true; };
      r.onend = () => {
        denkt(anker, ""); loesen();
        if (gescheitert && ersatz && !abbruch) {   /* fail-soft: der gewohnte Weg hört noch einmal zu */
          denkt(anker, "Auf dem Gerät ging es nicht – Google hört zu …");
          stopp = ersatz(sprache, beiText, ende); return;
        }
        ende();
      };
      stopp = () => { try { r.stop(); } catch { /* schon zu */ } };
      gestartet = true;
      try { r.start(); } catch { ende(); }
    })();
    /* Ein zweiter Tipp heißt „fertig gesprochen“: die Aufnahme endet, Whisper erkennt. Abgebrochen wird nur, solange noch nichts läuft. */
    return () => { if (!gestartet) { abbruch = true; ende(); return; } stopp(); };
  };
}

/** Weg fürs Mikrofon: Whisper, wenn „Auf dem Gerät“ gewählt und eine Stufe da ist (entschieden bei jedem Tipp), sonst der gewohnte Weg.
 *  null: es gibt hier gar keinen Weg (dann kein Knopf). */
export function diktatWeg(w: DiktatFenster = window as DiktatFenster, anker = "[data-suchfeld]"): Diktat | null {
  const google = googleWeg(w), android = srHier(w) ? androidWeg(w, anker) : null;
  if (!srHier(w) || (!google && !android && !srIrgendeine())) return google;
  return (sprache, beiText, beiEnde) => {
    const gewohnt = android && srAndroidAktiv(w) ? android : google;   /* entschieden bei jedem Tipp */
    const st = srGeraetStufe(sprache);
    if (st) return whisperWeg(st, anker, gewohnt)(sprache, beiText, beiEnde);
    if (gewohnt) return gewohnt(sprache, beiText, beiEnde);
    beiEnde(); return () => {};
  };
}

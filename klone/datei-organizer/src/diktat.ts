/**
 * Spracheingabe für das Suchfeld unter „Finden“ (Klaus 29.11.2026). Drei Wege, gleich wie Workflow PDF im Rahmen der Akten:
 * 1. Im Rahmen der Privaten Akte bzw. Familienakte: hat das Fenster darüber die Marke `FamilienakteDiktat` gesetzt (dort ersetzt der
 *    Klebstoff der Familienakte die Spracherkennung durch Androids Sprachfenster), nimmt der Organizer dieselbe – wie
 *    `rahmen/wfpdf-bruecke.js` (Private Akte) und `public/apps/fa-wfpdf-bruecke.js` Punkt 0 (Familienakte).
 * 2. Datei-Organizer Pro (Android): Plugin `ProSpeech` (DoSpeechPlugin.java) öffnet Androids Sprachfenster, die App nimmt nichts auf.
 * 3. Web-App (Basic): `SpeechRecognition` bzw. `webkitSpeechRecognition` des Browsers.
 * In der App ohne `ProSpeech` (Windows) gibt es keinen Weg – dann kein Knopf.
 */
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
  Capacitor?: { isNativePlatform?: () => boolean; Plugins?: { ProSpeech?: Sprach } };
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

export function diktatWeg(w: DiktatFenster = window as DiktatFenster): Diktat | null {
  try {
    const oben = w.parent as DiktatFenster;
    if (oben && oben !== w && oben.FamilienakteDiktat) { const K = oben.SpeechRecognition || oben.webkitSpeechRecognition; if (K) return ausKlasse(K); }
  } catch { /* fremder Rahmen: eigener Weg */ }
  const cap = w.Capacitor;
  if (cap?.isNativePlatform?.()) { const p = cap.Plugins?.ProSpeech; return p && typeof p.listen === "function" ? ausPlugin(p) : null; }
  const K = w.SpeechRecognition || w.webkitSpeechRecognition;
  return K ? ausKlasse(K) : null;
}

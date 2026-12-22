/** 0.4.54 (Datenschutz): Ein PDF ließ sich beim Speichern nicht aufräumen (src/stapel-anschluss.tsx, Baustein src/wpp/pro-pdf-rein.js). Gespeichert ist es,
 *  aber Weggelassenes könnte noch darin stecken. Die Zeile bleibt, bis sie jemand gelesen hat – auf jeder Seite und im geöffneten Dokument. */
import { useEffect, useState } from "react";

const EREIGNIS = "do-pdf-warnung"; let offen = false;
const setzen = (an: boolean) => { offen = an; window.dispatchEvent(new Event(EREIGNIS)); };
export const pdfWarnen = () => setzen(true);
export function PdfWarnung() {
  const [da, setDa] = useState(offen);
  useEffect(() => { const h = () => setDa(offen); h(); window.addEventListener(EREIGNIS, h); return () => window.removeEventListener(EREIGNIS, h); }, []);
  return da ? <p className="meldung fehler pdf-warnung" role="alert" data-pdf-warnung>Ein PDF ließ sich nicht aufräumen. Weggelassene Seiten könnten noch darin stecken – bitte nicht weitergeben. <button type="button" className="text-link" onClick={() => setzen(false)}>Verstanden</button></p> : null;
}

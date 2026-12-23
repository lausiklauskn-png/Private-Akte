/// <reference types="vite/client" />
/** Impressum, Datenschutz, Haftungsausschluss, Lizenz in den Einstellungen statt in einer Fußzeile (Klaus 23.12.2026 über HS5).
 *  EINE Quelle: src/public/datenschutz.html (liegt auch als eigene Seite in der App); hier werden dieselben Abschnitte gezeigt – im Paket, ohne Netz. */
import roh from "./public/datenschutz.html?raw";

const TEILE = [["impressum", "Impressum"], ["datenschutz", "Datenschutz"], ["haftung", "Haftungsausschluss"], ["lizenz", "Lizenz & Copyright"]] as const;
/** Abschnitt hinter `<h2 id="…">` bis zur nächsten Überschrift bzw. zum Ende. Der Text ist unser eigener, kein fremder Inhalt. */
const abschnitt = (id: string): string => { const ab = roh.indexOf(">", roh.indexOf("</h2>", roh.indexOf(`<h2 id="${id}"`))) + 1, h = roh.indexOf("<h2", ab); return roh.slice(ab, h > 0 ? h : roh.indexOf("</main>")); };
/** Alles untereinander (ein Abschnitt, höchstens zwei Tipps); die Knöpfe oben springen nur. */
export const Rechtstexte = () => <section className="card rechtstext" data-rechtstexte>
  <div className="recht-sprung">{TEILE.map(([id, titel]) => <button key={id} type="button" className="link-knopf" data-recht-sprung={id} onClick={(e) => { const z = e.currentTarget.closest("[data-rechtstexte]")?.querySelector<HTMLElement>(`[data-recht=${id}]`); if (!z) return;
    z.style.scrollMarginTop = `${(document.querySelector<HTMLElement>(".site-header")?.offsetHeight || 0) + 8}px`; z.scrollIntoView({ block: "start" }); }}>{titel}</button>)}</div>
  {TEILE.map(([id, titel]) => <div key={id} data-recht={id}><h2>{titel}</h2><div dangerouslySetInnerHTML={{ __html: abschnitt(id) }}/></div>)}
</section>;

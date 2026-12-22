// 0.4.49 Unten frei (HS5 21.12.2026, wie Familienakte 2.28.133 #451 – Gerätefund Klaus: Tablet quer, Android-Navigationsleiste eingeblendet, Leisten
// unten lagen darunter). `--unten-frei` = Höhe der Systemleiste, die gerade ÜBER der Seite liegt: `--sicher-unten` (src/styles.css), in der
// Android-Hülle 0 (seit 0.4.54 hält FensterRaender den Rand frei). Hier nur das Lesen in Pixeln (der Wert einer CSS-Variable selbst ist nicht ausgerechnet,
// darum misst ein unsichtbares Element mit `height: var(--unten-frei)`). Schalter `__untenFreiAlt` (nur Gegenproben): immer 0.
let mess: HTMLElement | null = null;
export function untenFrei(): number {
  if (typeof document === "undefined" || (globalThis as { __untenFreiAlt?: boolean }).__untenFreiAlt) return 0;
  if (!mess || !mess.isConnected) {
    mess = document.createElement("div"); mess.setAttribute("aria-hidden", "true"); mess.dataset.untenFreiMessen = "";
    mess.style.cssText = "position:fixed;left:-9999px;top:0;width:1px;visibility:hidden;pointer-events:none;height:var(--unten-frei,0px)";
    document.body.append(mess);
  }
  return Math.max(0, Math.round(mess.getBoundingClientRect().height));
}
/** Ruft `f` auf, wenn die Hülle `--unten-frei` neu setzt (Stil am Wurzelelement) oder sich die Fenstergröße ändert. */
export function beiUntenFrei(f: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const mo = new MutationObserver(f); mo.observe(document.documentElement, { attributes: true, attributeFilter: ["style"] });
  window.addEventListener("resize", f);
  return () => { mo.disconnect(); window.removeEventListener("resize", f); };
}

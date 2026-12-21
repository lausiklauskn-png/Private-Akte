import { useEffect, useRef, useState, type PointerEvent as RPointerEvent } from "react";
import { untenFrei, beiUntenFrei } from "./unten-frei.ts";

/**
 * 0.4.47 Griffe greifbar (HS5/Klaus 20.12.2026; Muster FA #444 @ 09a8856 `app/fliegend.tsx`, `useNahGross`/`useFangzone` dort wörtlich übernommen):
 * der Griff der Seitenleiste war am Tablet (geteilter Bildschirm) und am Handy kaum zu fassen.
 * - `useNahGross`: Maus/Stift ≤ 40 px → `data-nah`, Finger am Griff → `data-fasst` (bis zum Loslassen); das CSS macht ihn dann über Breite/Höhe ≈ 1,5× größer
 *   (nie `scale` – das skaliert die Verschiebung mit). Gegenprobe-Schalter `__griffNahAlt`.
 * - `useFangzone`: Fangzone ≥ 44 px (wächst mit der Schrift) NUR, wo darunter nichts Bedienbares liegt – ein Knopf daneben bleibt tippbar, keine unsichtbare
 *   Fläche über dem Inhalt. Gegenprobe-Schalter `__fangzoneAlt`.
 * - `useSenkrecht`: Griff senkrecht vom Platz lösen (ab 6 px; ein Tipp öffnet wie bisher), nah am Platz ab Werk (< 24 px) losgelassen → dockt dort an,
 *   Lage je Gerät gemerkt, bleibt ganz im Fenster. Mit `__griffNahAlt` nicht verschiebbar (alter Stand).
 */
export const NAH_PX = 40;
export function useNahGross<T extends HTMLElement>(ref: { current: T | null }) {
  useEffect(() => {
    if ((globalThis as { __griffNahAlt?: boolean }).__griffNahAlt) return;
    const nah = (e: PointerEvent) => {
      const el = ref.current; if (!el || e.pointerType === "touch") return;
      const r = el.getBoundingClientRect();
      const dx = Math.max(r.left - e.clientX, 0, e.clientX - r.right), dy = Math.max(r.top - e.clientY, 0, e.clientY - r.bottom);
      const jetzt = Math.hypot(dx, dy) <= NAH_PX;
      if (jetzt !== (el.dataset.nah === "ja")) { if (jetzt) el.dataset.nah = "ja"; else delete el.dataset.nah; }
    };
    const fasst = (e: PointerEvent) => { const el = ref.current; if (el && el.contains(e.target as Node)) el.dataset.fasst = "ja"; };
    const los = () => { const el = ref.current; if (el) delete el.dataset.fasst; };
    document.addEventListener("pointermove", nah, { passive: true });
    document.addEventListener("pointerdown", fasst, { capture: true, passive: true });
    document.addEventListener("pointerup", los, true); document.addEventListener("pointercancel", los, true);
    return () => { document.removeEventListener("pointermove", nah); document.removeEventListener("pointerdown", fasst, true); document.removeEventListener("pointerup", los, true); document.removeEventListener("pointercancel", los, true); };
  }, [ref]);
}

/** Was unter einer Fangzone bedienbar ist, gewinnt immer (Klaus: „darf die Knöpfe dahinter nicht verdecken“). */
const BEDIENBAR = "button, a[href], input, textarea, select, summary, label, [role=button], [role=menuitem], [role=checkbox], [role=radio], [role=tab], [contenteditable=true], [tabindex]:not([tabindex='-1'])";
export const FANG_PX = 44;
export function useFangzone<T extends HTMLElement>(ref: { current: T | null }, starten: (e: PointerEvent, el: HTMLElement, tipp?: () => void) => void, tipp: () => void, aus = false) {
  const tippRef = useRef(tipp); tippRef.current = tipp;
  const startRef = useRef(starten); startRef.current = starten;
  useEffect(() => {
    if (aus || (globalThis as { __fangzoneAlt?: boolean }).__fangzoneAlt) return;
    const fang = () => (FANG_PX * parseFloat(getComputedStyle(document.documentElement).fontSize || "16")) / 16;
    const inZone = (x: number, y: number) => {
      const el = ref.current; if (!el || !el.getClientRects().length) return null;
      const r = el.getBoundingClientRect(), f = fang();
      const w = Math.max(r.width, f), h = Math.max(r.height, f);
      // am rechten Rand: nach links (zum Inhalt hin nur so weit wie nötig), senkrecht mittig
      const links = Math.min(r.left, r.right - w), oben = r.top + r.height / 2 - h / 2;
      return x >= links && x <= r.right && y >= oben && y <= oben + h ? el : null;
    };
    const frei = (t: EventTarget | null, el: HTMLElement) => { const z = t as Element | null; return !!z && !el.contains(z) && !z.closest?.(BEDIENBAR); };
    const unten = (e: PointerEvent) => {
      const el = inZone(e.clientX, e.clientY); if (!el || !frei(e.target, el)) return;
      if (e.pointerType === "mouse" && e.button !== 0) return;
      el.dataset.fasst = "ja";
      startRef.current(e, el, () => tippRef.current());
    };
    // Finger: in der Zone scrollt die Seite nicht, und es entsteht kein Klick auf den (unbedienbaren) Inhalt darunter
    const beruehrt = (e: TouchEvent) => { const t = e.touches[0]; if (!t) return; const el = inZone(t.clientX, t.clientY); if (el && frei(e.target, el)) e.preventDefault(); };
    document.addEventListener("pointerdown", unten, true);
    document.addEventListener("touchstart", beruehrt, { capture: true, passive: false });
    return () => { document.removeEventListener("pointerdown", unten, true); document.removeEventListener("touchstart", beruehrt, true); };
  }, [ref, aus]);
}

const WEG = 6, ANDOCKEN = 24;
// 0.4.49 Unten frei: nach unten nur bis über die Systemleiste (`--unten-frei`), nach oben wie bisher.
function begrenzt(y: number) { const h = typeof window === "undefined" ? 800 : window.innerHeight; const max = Math.max(0, h / 2 - 64), unten = Math.max(0, max - untenFrei()); return Math.round(Math.max(-max, Math.min(unten, y))); }
export function useSenkrecht(key: string, aus = false) {
  const alt = Boolean((globalThis as { __griffNahAlt?: boolean }).__griffNahAlt);
  const [y, setY] = useState(() => { if (alt) return 0; try { return begrenzt(Number(localStorage.getItem(key)) || 0); } catch { return 0; } });
  // 0.4.49 Unten frei: die Grenze gilt beim Zeichnen – kommt die Systemleiste und geht wieder, steht der Griff wieder am gemerkten Platz
  const [, neuZeichnen] = useState(0);
  const sichtbar = alt ? y : begrenzt(y);
  const yRef = useRef(sichtbar); yRef.current = sichtbar;
  const zug = useRef<{ start: number; y0: number; gezogen: boolean; id: number; tipp?: () => void } | null>(null);
  const eben = useRef(false);
  useEffect(() => beiUntenFrei(() => neuZeichnen((n) => n + 1)), []);
  const merken = (v: number) => { try { if (v) localStorage.setItem(key, String(v)); else localStorage.removeItem(key); } catch { /* gilt bis zum Neuladen */ } };
  const starten = (e: PointerEvent | RPointerEvent<HTMLElement>, el: HTMLElement, tipp?: () => void) => {
    if (alt || aus) return;
    zug.current = { start: e.clientY, y0: yRef.current, gezogen: false, id: e.pointerId, tipp };
    try { el.setPointerCapture(e.pointerId); } catch { /* ohne Fang folgt der Griff nur, solange der Zeiger darüber bleibt */ }
  };
  const ende = (e: RPointerEvent<HTMLElement>) => {
    const z = zug.current; if (!z || z.id !== e.pointerId) return;
    zug.current = null;
    try { e.currentTarget.releasePointerCapture(e.pointerId); } catch { /* war nicht gefangen */ }
    if (!z.gezogen) { z.tipp?.(); return; }
    const v = begrenzt(z.y0 + e.clientY - z.start), fertig = Math.abs(v) < ANDOCKEN ? 0 : v;
    setY(fertig); merken(fertig);
    eben.current = true; window.setTimeout(() => { eben.current = false; }, 0);
  };
  const griff = alt ? {} : {
    onPointerDown: (e: RPointerEvent<HTMLElement>) => { if (e.pointerType === "mouse" && e.button !== 0) return; starten(e, e.currentTarget); },
    onPointerMove: (e: RPointerEvent<HTMLElement>) => {
      const z = zug.current; if (!z || z.id !== e.pointerId) return;
      const d = e.clientY - z.start;
      if (!z.gezogen && Math.abs(d) < WEG) return;
      z.gezogen = true; setY(begrenzt(z.y0 + d));
    },
    onPointerUp: ende, onPointerCancel: ende,
  };
  return { y: sichtbar, griff, starten, warTipp: () => !eben.current };
}

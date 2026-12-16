/** 0.4.44 (HS3/Klaus 16.12.): kurze Pausen im Lauf, ohne dass der Browser sie im Hintergrund drosselt. Sichtbar: setTimeout (die Liste darf zeichnen);
 *  verdeckt (Bildschirm aus, andere App vorn): ein Takt über MessageChannel – Zeitgeber werden dort auf 1 s und nach 5 Minuten auf 1 min gestreckt,
 *  so schlief der Lauf nachts nach wenigen PDFs ein. */
export function pause(ms = 0): Promise<void> {
  const verdeckt = typeof document !== "undefined" && document.visibilityState === "hidden";
  if (!verdeckt || typeof MessageChannel === "undefined") return new Promise((ok) => setTimeout(ok, ms));
  return new Promise((ok) => { const k = new MessageChannel(); k.port1.onmessage = () => { k.port1.close(); ok(); }; k.port2.postMessage(0); });
}

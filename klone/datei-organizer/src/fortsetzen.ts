/** 0.4.57 (HS5/Klaus 23.12.2026: „setzt bei Seite 53 fort“ stand noch bei Seite 88 von 89): der Hinweis gilt nur, bis die erste neue Seite gelesen ist.
 *  `erste` = erste gemeldete Seite dieser Datei, `seite` = jetzige Seite; beim Speichern der Briefe ist das Lesen längst weiter. */
export const fortHinweis = (erste: number | undefined, seite: number | undefined, speichern?: unknown): string =>
  !speichern && (erste || 0) > 1 && (seite || 0) <= (erste || 0) ? `setzt bei Seite ${erste} fort` : "";

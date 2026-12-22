// Text kürzen, BEVOR er verdeckt wird (22.12.2026, Datenschutz; Fund der Familienakte, sicheres Kürzen dort in stapel-werkzeug/kern/kuerzen.ts ab 2.28.137).
// Ein Schnitt mitten in einer Nummer oder einem Namen ließe ein Stück stehen, das die Maske nicht mehr erkennt („DE89 3704 0044“). Darum: am Zeilenende oder
// an einem Leerzeichen schneiden, danach fällt ein angefangener Rest aus Ziffern und großgeschriebenen Wörtern weg.
// Eigene Fassung der Hülle: Wort für Wort von hinten statt mit einem Muster über die letzten 200 Zeichen – das Muster der Familienakte rechnet an einer langen
// Ziffernfolge („Verwendungszweck 9999…, bitte“) je Zeichen doppelt so lange (26 Ziffern 0,6 s, 40 Ziffern Stunden) und hielte die App an.
const alt = () => Boolean((globalThis as { __kuerzenAlt?: boolean }).__kuerzenAlt); // nur Gegenprobe: hart schneiden wie vorher
const REST = 200; // so viel fällt höchstens weg
/** Ein Wort, das zu einer angefangenen Angabe gehören kann: beginnt groß oder mit einer Ziffer (auch „E89“, „(0171)“, „+49“). */
const offen = (w: string) => /^[("'„+]*(?:\p{Lu}|\p{L}?\d)/u.test(w) || /^[-–/.+()]+$/.test(w);

/** Ende eines abgeschnittenen Textes sauber machen. `mitten`: der Schnitt kann in einem Wort liegen – das letzte Wort fällt immer weg. */
export function endeSichern(text: string, mitten = true): string {
  if (alt()) return text;
  let s = mitten ? text.replace(/\S+$/, "") : text;
  const grenze = s.length - REST;
  for (;;) {
    s = s.trimEnd(); let ab = s.length; while (ab > 0 && !/\s/.test(s[ab - 1])) ab--;
    const w = s.slice(ab); if (!w || s.length <= grenze || /[:;,]$/.test(w) || !offen(w)) return s; // nach : ; , ist die Angabe davor zu Ende
    // „IBAN:DE89“ – nur das hinter dem letzten Doppelpunkt/Komma ist angefangen
    const k = Math.max(w.lastIndexOf(":"), w.lastIndexOf(";"), w.lastIndexOf(",")); if (k >= 0) return s.slice(0, ab + k + 1);
    s = s.slice(0, ab);
  }
}
/** Anfang eines Ausschnitts, der mitten im Text beginnt: das erste (halbe) Wort und eine fortgesetzte Nummer oder ein Name fallen weg (höchstens `hoechstens` Zeichen). */
export function anfangSichern(text: string, hoechstens = 55): string {
  if (alt()) return text;
  let s = /^\s/.test(text) ? text.trimStart() : text.replace(/^\S+\s*/, ""); /* beginnt der Ausschnitt mit einem Leerzeichen, ist das erste Wort ganz – die Nummer davor kann trotzdem angefangen haben */ const ende = text.length - hoechstens;
  for (;;) { const m = /^(\S+)\s*/.exec(s); if (!m || !offen(m[1]) || s.length - m[0].length < ende) return s; s = s.slice(m[0].length); if (/[.:;,]$/.test(m[1])) return s; }
}
/** Text auf höchstens `max` Zeichen kürzen, ohne eine halbe Angabe stehen zu lassen. */
export function sicherKuerzen(text: string, max: number): string {
  if (text.length <= max || alt()) return text.slice(0, max);
  const roh = text.slice(0, max), zeile = roh.lastIndexOf("\n");
  return zeile >= max - Math.min(400, max >> 3) ? endeSichern(roh.slice(0, zeile), false) : endeSichern(roh, !/\s/.test(text[max]));
}
/** Stücke aus dem Klon der Familienakte („Notiz: … …“, „Ausschnitt: … … …“) sind schon hart geschnitten: beide Enden nachträglich sichern. */
export function schnitteSichern(text: string): string {
  if (alt()) return text;
  return text.split(/( · |\n)/).map((t) => {
    const a = /^(Ausschnitt: … )([\s\S]*)$/.exec(t); let s = a ? a[1] + anfangSichern(a[2]) : t;
    if (s.endsWith(" …")) s = `${endeSichern(s.slice(0, -2))} …`;
    return s;
  }).join("");
}

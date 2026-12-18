// Erzeugt aus Datei-Organizer lib/ich.ts (scripts/kern-js.mjs). Nicht von Hand ändern.
let ICH = null;
function ichSetzen(i) {
  ICH = i && i.name && typeof i.imText === "function" ? i : null;
}
const ichJetzt = () => ICH;
const norm = (s) => s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
const teile = (s) => norm(s).split(" ").filter((w) => w.length >= 2 && !/^(herrn?|frau|dr|prof|dipl|ing|von|van|der|den|und)$/.test(w));
function empfaengerImText(text) {
  const z = (text || "").slice(0, 2500).split("\n").map((l) => l.trim());
  const aus = [];
  z.forEach((l, i) => {
    const m = /^(?:herrn?|frau)\b\.?\s*(.*)$/i.exec(l);
    if (!m) return;
    const n = (m[1] || "").trim() || (z[i + 1] || "");
    if (n && teile(n).length >= 1 && !/\d{3,}/.test(n)) aus.push(n);
  });
  return aus;
}
const FIRMA = /\b(gmbh|ag|kg|ohg|e\.?\s?v|eg|se|mbh|ug|gbr|bank|kasse|amt|stadt|gemeinde|versicherung)\b/i;
function passtZu(wert, name) {
  const w = teile(wert);
  if (!w.length) return false;
  const n = new Set(teile(name));
  return n.size > 0 && w.every((x) => n.has(x)) && (w.length >= 2 || n.size <= 2);
}
function ausgehend(text) {
  if (!ICH) return false;
  const z = (text || "").split("\n").map((l) => l.trim()).filter(Boolean);
  const empf = empfaengerImText(text);
  if (!empf.length || empf.some((e) => passtZu(e, ICH.name) || passtZu(ICH.name, e))) return false;
  const namens = new Set(teile(ICH.name));
  const zeileHat = (l) => {
    const t = new Set(teile(l));
    return [...namens].every((x) => t.has(x));
  };
  return z.slice(0, 6).some(zeileHat) || z.slice(-8).some(zeileHat);
}
function istEigenerName(wert, text = "") {
  if (!wert || FIRMA.test(wert) || !teile(wert).length) return false;
  if (empfaengerImText(text).some((e) => passtZu(wert, e))) return true;
  return !!ICH && passtZu(wert, ICH.name) && !ausgehend(text);
}
const ausstellerIch = (text) => ausgehend(text) ? ICH.name : void 0;
export {
  ausgehend,
  ausstellerIch,
  empfaengerImText,
  ichJetzt,
  ichSetzen,
  istEigenerName
};

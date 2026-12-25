// Für Proben mit einer Sicherung in einen Ordner des Browser-Speichers: gemerkt wird sein Name statt des Handles. Ein Handle aus diesem Speicher, nach dem Neuladen aus der Datenbank gelesen, lässt den Browser der CI abstürzen (25.12.2026).
// Echte Ordner auf dem Gerät sind davon nicht betroffen. Aufruf vor dem Öffnen der Seite: await ctx.addInitScript(gemerkterOrdner, ['Ziel', …])
module.exports = namen => {
  const da = {}; for (const n of namen) navigator.storage.getDirectory().then(w => w.getDirectoryHandle(n, { create:true })).then(h => { da[n] = h; }).catch(() => {});
  const put = IDBObjectStore.prototype.put, get = IDBObjectStore.prototype.get; IDBObjectStore.prototype.put = function (w, k) { return put.call(this, k === 'zweiter-ort' && w instanceof FileSystemDirectoryHandle ? { probe:w.name } : w, ...(k === undefined ? [] : [k])); };
  IDBObjectStore.prototype.get = function (k) { const q = get.call(this, k); if (k === 'zweiter-ort') { const r = Object.getOwnPropertyDescriptor(IDBRequest.prototype, 'result').get; Object.defineProperty(q, 'result', { get() { const w = r.call(q); return w && w.probe ? da[w.probe] : w; } }); } return q; };
};

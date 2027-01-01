// Gestelltes Postfach für den Film. Das Postfach der Privaten Akte ist Private Brain Pro im Rahmen; Mails holt es über
// das Gerät (Android, Plugin ProMail). Im Test-Browser gibt es kein Gerät: diese Funktion läuft als Vorab-Skript in
// jedem Fenster und stellt NUR im Rahmen von Private Brain Pro (…/klone/privat-brain-pro/) eine Android-Hülle hin:
// zwei erfundene Konten, erfundene Mails, alle Adressen auf example.invalid. Aufbau wie im Handbuchvideo von
// Private Brain Pro (docs/handbuchvideo/aufnahme.mjs dort). Die Oberfläche, die man sieht, ist die echte App-Seite.
export function postfachStellen({ anhang }) {
  if (!location.pathname.includes('/klone/privat-brain-pro/')) return;
  const acc = { id: '11111111-1111-4111-8111-111111111111', email: 'anna@example.invalid', provider: 'telekom' };
  const acc2 = { id: '22222222-2222-4222-8222-222222222222', email: 'haushalt@example.invalid', provider: 'webde' };
  const jetzt = Date.now(), h = 3600e3;
  // [Betreff, Absender, Stunden her, Text]
  const inbox = [
    ['Termin bestätigt: Vorsorge am 21. Januar', 'Praxis Dr. Sonnberg', 1, 'Guten Tag Frau Beispiel,\n\nwir bestätigen Ihren Termin zur Vorsorgeuntersuchung am Donnerstag, 21. Januar 2027, um 9:30 Uhr.\nBitte bringen Sie Ihre Versichertenkarte mit.\n\nFreundliche Grüße\nIhre Praxis Dr. Sonnberg'],
    ['Nebenkostenabrechnung 2026', 'Hausverwaltung Lindenhof', 3, 'Sehr geehrte Frau Beispiel,\n\nanbei erhalten Sie die Nebenkostenabrechnung für 2026.\nEs ergibt sich eine Nachzahlung von 37,50 Euro. Bitte überweisen Sie den Betrag bis zum 12.02.2027.\n\nFreundliche Grüße\nHausverwaltung Lindenhof', true],
    ['Fotos vom Wochenende', 'Mara', 5, 'Hallo Anna,\n\nhier sind die Fotos vom Wochenende. Der See war herrlich!\n\nBis bald\nMara'],
    ['Ihr Paket ist unterwegs', 'Paketdienst Beispiel', 8, 'Guten Tag,\n\nIhr Paket ist unterwegs und kommt voraussichtlich morgen an.'],
    ['Ihre Kfz-Versicherung 2027', 'Versicherung Beispiel', 20, 'Guten Tag Frau Beispiel,\n\nanbei der Beitrag für 2027.'],
    ['Einladung zum Elternabend', 'Grundschule am Park', 26, 'Liebe Eltern,\n\nwir laden herzlich zum Elternabend ein.'],
    ['Angebot Ferienwohnung am See', 'Ferienhof Sonnenblick', 30, 'Guten Tag,\n\nvielen Dank für Ihre Anfrage. Gern senden wir Ihnen unser Angebot.'],
    ['Einladung zum Sommerfest', 'Familie Berger', 50, 'Hallo Anna,\n\nwir feiern und würden uns freuen, wenn du kommst.'],
    ['Neues aus dem Garten', 'Gartencenter Grün', 60, 'Guten Tag,\n\nunsere Angebote im Januar.'],
  ];
  const inbox2 = [['Ihre Jahresabrechnung Strom 2026', 'Stadtwerke Musterstadt', 4, 'Guten Tag,\n\nIhre Jahresabrechnung für 2026 liegt bei.'], ['Zählerstand melden', 'Stadtwerke Musterstadt', 33, 'Guten Tag,\n\nbitte melden Sie Ihren Zählerstand.'],
    ['Einladung zum Sommerfest', 'Familie Berger', 52, 'Hallo,\n\nwir feiern und würden uns freuen.']];
  const adr = f => `${f} <${f.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/[^a-z]/g, '').slice(0, 16)}@example.invalid>`;
  const liste = a => (a.account === acc2.id ? inbox2 : inbox);
  const T = { INBOX: 128, Spam: 2, Trash: 6 };
  // Der Anhang der Mail mit dem Kennzeichen (fünftes Feld): ein erfundener Brief als PDF (beispiel-bauen.mjs)
  const anhaenge = m => (m[4] && anhang ? [{ name: anhang.name, type: 'application/pdf', contentType: 'application/pdf', size: Math.round(anhang.b64.length * 0.75), data: anhang.b64, inline: false }] : []);
  window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'android', Plugins: {
    ProDevice: { async getInfo() { return { platform: 'android', versionName: '1.0.87', nativeMail: true }; } },
    ProVault: new Proxy({ async state() { return { configured: true, unlocked: true, location: 'sdcard', folder: 'Private Brain', reachable: true, attachments: 3, attachmentBytes: 4.2e6 }; },
      async volumes() { return { items: [] }; } }, { get: (o, k) => o[k] || (async () => ({ items: [], ok: true })) }),
    ProNetwork: { async getState() { return { offline: false }; }, async setOffline({ offline }) { return { offline }; } },
    ProMail: {
      async accounts() { return { items: [acc, acc2] }; },
      async index(a) { if (a.folder !== 'INBOX') return { validity: '1', items: [], next: null };
        return { validity: '1', next: null, items: liste(a).map(([s, f, x], i) => ({ uid: 100 - i, messageId: `<${a.account.slice(0, 4)}-${i}@example.invalid>`, subject: s, from: adr(f), to: a.account === acc2.id ? acc2.email : acc.email, date: jetzt - x * h, flags: ['\\Seen'], size: 20000 })) }; },
      async indexText(a) { const L = liste(a); return { items: a.uids.map(uid => ({ uid, text: (L[100 - uid] || L[0])[3], html: '', attachments: !!(L[100 - uid] || L[0])[4] })) }; },
      async folders() { return { items: [{ path: 'INBOX', name: 'INBOX', specialUse: '\\Inbox', total: T.INBOX, unread: 3 }, { path: 'Sent', name: 'Sent', specialUse: '\\Sent', total: 42 }, { path: 'Drafts', name: 'Drafts', specialUse: '\\Drafts', total: 1 }, { path: 'Spam', name: 'Spam', specialUse: '\\Junk', total: T.Spam }, { path: 'Trash', name: 'Papierkorb', specialUse: '\\Trash', total: T.Trash }, { path: 'Urlaub', name: 'Urlaub', specialUse: '', total: 14 }] }; },
      async messages(a) { if (a.folder === 'Trash') return { validity: '2', total: T.Trash, next: null, items: [{ uid: 5, subject: 'Neues aus dem Garten', from: adr('Gartencenter Grün'), date: jetzt - 60 * h, flags: ['\\Seen'], size: 9000 }] };
        const L = liste(a); return { validity: '1', total: a.account === acc2.id ? L.length : T.INBOX, next: null, items: L.map(([s, f, x], i) => ({ uid: 100 - i, subject: s, from: adr(f), date: jetzt - x * h, flags: i < 2 ? [] : ['\\Seen'], size: 20000 })) }; },
      async message(a) { const L = liste(a || {}), m = L[100 - ((a && a.uid) || 100)] || L[0]; return { subject: m[0], from: adr(m[1]), to: acc.email, messageId: `<m-${(a && a.uid) || 100}@example.invalid>`, date: jetzt - m[2] * h, text: m[3], attachments: anhaenge(m) }; },
      async action() { return { ok: true }; },
      async actions(a) { if (a.action === 'move' && a.target in T) { T[a.target] += a.uids.length; if (a.folder in T) T[a.folder] -= a.uids.length; } return { ok: true, done: a.uids.length, missing: 0 }; },
      async saved() { return { items: [] }; }, async savedDraft() { return null; } } } };
}

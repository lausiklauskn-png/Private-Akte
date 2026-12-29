// Wege im Portemonnaie für die Proben (0.9.79): vorn steht nur das Geld, der Rest klappt auf (haushalt.js, hbMenue und hbKlapp). Ein zweiter Tipp klappt zu, darum wird vorher nachgesehen.
const offen = async (p, wo) => { await p.waitForSelector(wo); return (await p.getAttribute(wo, 'aria-expanded')) === 'true'; };
/** Reiter (uebersicht, einkaeufe, buchungen) oder hinter ☰ (konto) mit einer Karte (konto, bank, gleich, liste, hinaus). */
exports.auf = async (p, fach, karte) => { const z = `[data-a=pm-fach][data-f=${fach}]`; if (!(await offen(p, z))) await p.click(z); if (karte) { const m = `[data-a=hb-menue][data-m=${karte}]`; if (!(await offen(p, m))) await p.click(m); } };
exports.eintragen = async p => { if (!(await p.$('[data-form=posten]'))) await p.click('[data-a=hb-eintragen]'); };
/** Eine eingeklappte Liste öffnen: wofuer, regel, waren. */
exports.klapp = async (p, k) => { const z = `[data-a=hb-klapp][data-k=${k}]`; if (!(await offen(p, z))) await p.click(z); };

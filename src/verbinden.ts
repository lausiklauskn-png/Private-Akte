/** Geräte verbinden mit QR-Code (0.9.88, Klaus 01.01.2027: „den leichten Weg mit dem Scan machen“). Treffpunkt, Schlüssel und Prüfzahl kommen unverändert aus der Familienakte (`lib/verbinden-qr.ts`), ebenso der
 *  QR-Erzeuger (`lib/qr`). Hier steht der Ablauf der Hülle, Schritt für Schritt wie in `app/verbinden-qr.tsx` dort, ohne Oberfläche; gezeichnet wird in `verbinden-qr.js`.
 *  ⛔ Übergeben wird erst, nachdem am gebenden Gerät die Zahl vom anderen abgetippt (ein Versuch) und gewählt ist, WAS es bekommt; am nehmenden wird dieselbe Zahl bestätigt. Nichts ist vorgewählt: teilen sich zwei
 *  Menschen das Portemonnaie, dürfen die Briefe nie aus Versehen mitgehen. Sind beide verbunden, aber nicht miteinander, wird nie etwas ersetzt; dann (und bei schon Verbundenen) kann es
 *  nur noch um die Familiengruppe gehen (0.9.91): „Nur Familientermine“ gibt weder Geld noch Briefe, und wer schon in einer anderen Gruppe ist, liest vor dem „Ja“, was ein Wechsel heißt. */
import { encode } from "../klone/familienakte/lib/qr/uqr.mjs";
import { Abbruch, bildLesen, bildNeu, bildText, gibtBriefe, gibtFamilie, treffen, type Bild, type Gespraech, type Hallo } from "../klone/familienakte/lib/verbinden-qr.ts";
import { codeKennzeichen, codeLesen } from "../klone/familienakte/lib/geraete-code.ts";
import { kalenderApp } from "../klone/familienakte/lib/kalender-geraet.ts";
import { treffpunktRuf } from "../klone/familienakte/app/server-abgleich.ts";
import "./kalender-app.ts";

const APPS: Record<string, string> = { familienakte: "Familienakte", "private-akte": "Private Akte", "private-brain": "Private Brain" };
type Paket = { v: 1; nein?: true; geheim?: string; server?: string; /** Code für Briefe, Termine und Notizen */ briefe?: string; /** Familiengruppe */ familie?: string };
/** `name`: so heißt das andere Gerät. */
export type Schritt =
  | { art: "wahl" } | { art: "scannen" } | { art: "trifft" } | { art: "abgelaufen" }
  | { art: "zeigen"; bild: string; bis: number }
  | { art: "zahl"; name: string; fremd: string }
  | { art: "geben"; name: string; fremd: string; /** das Portemonnaie lässt sich mitgeben */ geld: boolean; /** „Nur Familientermine“ */ familie: boolean; /** im gemeinsamen Portemonnaie steht die Familiengruppe: sie kommt mit */ heft: boolean; nurBriefe: boolean; /** Briefe lassen sich mitgeben */ briefe: boolean; /** auf diesem anderen Gerät steht schon ein Code, hier nicht */ codeBei: string; /** hier sind die Briefe noch aus und gehen mit „alles“ an */ hierAn: boolean }
  | { art: "wartet"; name: string; zahl: string; satz: string }
  | { art: "nehmen"; name: string; fremd: string; zahl: string; geld: boolean; briefe: boolean; familie: boolean; /** Namen der bisherigen Familiengruppe, null = kein Wechsel */ bisher: string[] | null; server: string; buchungen: number }
  | { art: "arbeitet"; satz: string } | { art: "fertig" | "erst" | "fehler"; satz: string };
type Zugaenge = {
  abgleich: { buchKennzeichen: () => Promise<string>; familieLesen: () => Promise<string>; zugangGeben: () => Promise<{ geheim: string; server: string }>; zugangNehmen: (z: { geheim: string; server: string }, name: string, leeren: boolean) => Promise<{ fehler: string }>; lage: () => Promise<{ name: string; server?: string }>; jetzt: () => Promise<{ fehler: string }> };
  haushalt: { lesen: () => Promise<{ echte: unknown[]; buch: { start?: unknown } }> };
  briefe: { stand: () => Promise<{ an: boolean; code: string; codeBei: string; andererCode: string; codeHier: boolean }>; codeNeu: () => Promise<string>; mitCode: (code: string) => Promise<"ok" | "falsch"> };
  familie: { geben: () => Promise<string>; fach: () => Promise<string>; nehmen: (text: string) => Promise<void>; wechselt: (text: string) => Promise<string[] | null> };
};

export function verbindenBauen(o: Zugaenge) {
  let s: Schritt = { art: "wahl" }, zeichnen: (s: Schritt) => void = () => {}, hiesig = "Gerät", lauf: AbortController | null = null, g: Gespraech | null = null, paket: Paket | null = null, /** es geht nur um die Familiengruppe */ nurFamilie = false;
  const zu = (neu: Schritt) => { s = neu; zeichnen(s); };
  const schluss = () => { lauf?.abort(); lauf = null; void g?.ende(); g = null; paket = null; };
  /** Der Treffpunkt endet beim anderen Gerät, sonst fehlte ihm die letzte Nachricht */
  const loslassen = () => { lauf = null; g = null; paket = null; };
  const fehler = (e: unknown) => { schluss(); if ((e as Abbruch)?.art === "selbst") return; zu({ art: "fehler", satz: e instanceof Error && e.message ? e.message : "Das hat nicht geklappt. Bitte noch einmal." }); };
  const ich = async (): Promise<Hallo> => { const b = await o.briefe.stand(), code = b.an ? await codeLesen(b.code) : null, buch = await o.abgleich.buchKennzeichen(); return { name: (await o.abgleich.lage()).name || hiesig, app: kalenderApp(), verbunden: !!buch, buch, briefe: code ? await codeKennzeichen(code) : "", andererGilt: !!b.andererCode && b.codeHier, familie: !!(await o.familie.geben()), gruppe: await o.familie.fach() }; };
  const fremd = (x: Gespraech) => x.du.app !== kalenderApp() ? APPS[x.du.app] || "andere App" : "";

  async function los(bild: Bild, zeigt: boolean): Promise<void> {
    schluss(); const ab = new AbortController(); lauf = ab; const meins = () => lauf === ab; zu({ art: "trifft" });
    try {
      const hallo = await ich(); if (!meins()) return;
      const x = await treffen(bild, hallo, zeigt, (p, r) => treffpunktRuf(bild.server, p, r), { ende: ab.signal, gezeigt: (sek) => { if (meins()) zu({ art: "zeigen", bild: bildText(bild), bis: Date.now() + sek * 1000 }); } }).catch((e: unknown) => { if (zeigt && (e as Abbruch)?.art === "vorbei" && meins()) { schluss(); zu({ art: "abgelaufen" }); return null; } throw e; });
      if (!x) return; if (!meins()) { void x.ende(); return; } g = x; const fertig = () => { if (x.zuletzt) schluss(); else loslassen(); }, gleicheApp = x.du.app === hallo.app, name = x.du.name, briefeGleich = !gleicheApp || hallo.briefe === (x.du.briefe || "");
      // Zwei eigene Portemonnaies, oder sonst schon alles verbunden: dann bleibt die Familiengruppe
      const fam = x.rolle === "verschieden" || (x.rolle === "schon" && briefeGleich) ? gibtFamilie(hallo, x.du, zeigt) : null; nurFamilie = fam !== null;
      if (x.rolle === "verschieden" && !nurFamilie) { fertig(); if (hallo.gruppe && hallo.gruppe === x.du.gruppe) return zu({ art: "fertig", satz: `Mit „${name}“ teilst du schon die Familientermine.` }); return zu({ art: "erst", satz: "Beide Geräte sind schon verbunden, aber nicht miteinander. Trenne zuerst eines: Portemonnaie › ☰ › „Mit anderen Geräten abgleichen“ › „Beenden“." }); }
      if (x.rolle === "beide-neu") { fertig(); return zu({ art: "erst", satz: zeigt ? "Beide Geräte sind neu. Richte zuerst dieses hier ein, dann zeig den QR-Code noch einmal." : `Beide Geräte sind neu. Richte zuerst „${name}“ ein, dann scanne noch einmal.` }); }
      const nurBriefe = x.rolle === "schon", gebe = fam !== null ? fam : nurBriefe ? gibtBriefe(hallo, x.du) : x.rolle === "geben";
      if (nurBriefe && !nurFamilie && briefeGleich) { fertig(); return zu({ art: "fertig", satz: `Mit „${name}“ ist dieses Gerät schon verbunden.${gleicheApp && !hallo.briefe ? " Für Briefe, Termine und Notizen tippe auf „Einschalten“." : ""}` }); }
      if (gebe) return zu({ art: "zahl", name, fremd: fremd(x) });
      zu({ art: "wartet", name, zahl: x.zahl, satz: `Tippe diese Zahl jetzt am „${name}“ ein.` }); const p = await x.hoeren<Paket>(); if (!meins()) return;
      if (p.nein) { schluss(); return zu({ art: "fehler", satz: `Am „${name}“ wurde abgelehnt. Es ist nichts verbunden.` }); } if (p.v !== 1) throw new Error("Das andere Gerät hat eine neuere Fassung. Bitte beide aktualisieren.");
      if (p.briefe && !gleicheApp) { absagen({ satz: `Am „${hiesig}“ abgelehnt: Briefe gehen nie in eine andere App.` }, { art: "fehler", satz: `„${name}“ wollte Briefe aus einer anderen App schicken. Es ist nichts verbunden.` }); return; } // gilt an beiden Geräten, nicht nur am gebenden
      if (nurFamilie) { delete p.briefe; delete p.geheim; } /* zwei eigene Portemonnaies: hier kommt nie etwas anderes herein */ if (!p.geheim && !p.briefe && !p.familie) throw new Error("Von dort kam nichts zum Verbinden.");
      let n = 0; if (p.geheim) { const l = await o.haushalt.lesen(); n = l.echte.length || (l.buch.start ? 1 : 0); } const bisher = p.familie ? await o.familie.wechselt(p.familie) : null; if (!meins()) return; paket = p; zu({ art: "nehmen", name, fremd: fremd(x), zahl: x.zahl, geld: !!p.geheim, briefe: !!p.briefe, familie: !!p.familie, bisher, server: p.server || "", buchungen: n });
    } catch (e) { if (meins()) fehler(e); }
  }
  /** Abgelehnt: das andere Gerät erfährt es und räumt den Treffpunkt weg */
  const absagen = (x: unknown, dann: Schritt) => { void g?.sagen(x).catch(() => undefined); loslassen(); zu(dann); };

  return {
    /** Fenster auf: `neu` zeichnet jeden Schritt, `geraet` ist der Name, solange noch keiner vergeben ist. */
    oeffnen(geraet: string, neu: (s: Schritt) => void) { schluss(); hiesig = geraet; zeichnen = neu; zu({ art: "wahl" }); },
    schliessen() { zeichnen = () => {}; schluss(); },
    /** QR-Code als SVG-Pfad: schwarz auf weiß mit Rand, scharf in jeder Größe. */
    bild(text: string): { groesse: number; pfad: string } { const { size, data } = encode(text, { ecc: "M", border: 3 }); let d = ""; data.forEach((z: boolean[], y: number) => z.forEach((an, x) => { if (an) d += `M${x} ${y}h1v1h-1z`; })); return { groesse: size, pfad: d }; },
    /** Ist das ein QR-Code zum Verbinden? `server`: ein eigener, nach dem vorher gefragt wird. */
    gelesen(text: string): { passt: boolean; server: string } | null { const b = bildLesen(text); return b && { passt: b.art === "akten", server: b.server }; },
    async zeigen() { zu({ art: "trifft" }); try { await los(bildNeu("akten", (await o.abgleich.lage()).server || ""), true); } catch (e) { fehler(e); } },
    scannen() { schluss(); zu({ art: "scannen" }); }, zurWahl() { schluss(); zu({ art: "wahl" }); },
    async mitBild(text: string) { const b = bildLesen(text); if (!b) return; if (b.art !== "akten") return zu({ art: "fehler", satz: "Dieser QR-Code gehört zu einer anderen App." }); await los(b, false); },
    /** Am gebenden Gerät: die abgetippte Zahl, ein Versuch. */
    async zahl(z: string) {
      if (!g || s.art !== "zahl") return; const x = g, ab = lauf; if (z !== x.zahl) return absagen({ v: 1, nein: true }, { art: "fehler", satz: "Die Zahl stimmt nicht. Zur Sicherheit wurde nichts verbunden. Zeig einen neuen QR-Code." });
      try { const f = fremd(x); if (!f) await o.abgleich.jetzt().catch(() => undefined); /* hat ein drittes Gerät schon einen Code, soll hier kein zweiter entstehen */ const b = await o.briefe.stand(), familie = !!(await o.familie.geben()), geld = !nurFamilie && x.rolle === "geben", heft = geld && !!(await o.abgleich.familieLesen()); if (lauf !== ab) return; zu({ art: "geben", name: x.du.name, fremd: f, geld, familie, heft, nurBriefe: x.rolle === "schon", briefe: !nurFamilie && !f && !(b.codeBei && !b.code), codeBei: nurFamilie || f || b.code ? "" : b.codeBei, hierAn: !b.an }); } catch (e) { if (lauf === ab) fehler(e); }
    },
    nein() { if (s.art === "nehmen") return absagen({ satz: `Am „${hiesig}“ wurde „Nein“ getippt.` }, { art: "wahl" }); absagen({ v: 1, nein: true }, { art: "wahl" }); },
    async geben(was: "alles" | "geld" | "familie") {
      const alles = was === "alles", familie = was === "familie";
      if (!g || s.art !== "geben") return; const x = g, ab = lauf, name = x.du.name; if (!(alles ? s.briefe : familie ? s.familie : was === "geld" && s.geld)) return; zu({ art: "arbeitet", satz: "Alles wird bereitgelegt …" });
      try {
        const p: Paket = { v: 1 }; let hierAn = false; if (familie) { p.familie = await o.familie.geben(); if (!p.familie) throw new Error("Dieses Gerät ist in keiner Familiengruppe."); } else if (x.rolle !== "schon") Object.assign(p, await o.abgleich.zugangGeben());
        if (alles) { const b = await o.briefe.stand(); p.briefe = b.code || await o.briefe.codeNeu(); hierAn = !b.an; } if (lauf !== ab) return;
        await x.sagen(p); if (lauf !== ab) return; zu({ art: "wartet", name, zahl: x.zahl, satz: `Bestätige jetzt am „${name}“.` }); const r = await x.hoeren<{ ok?: true; satz?: string }>();
        const geht = !r.ok || !hierAn || await o.briefe.mitCode(p.briefe!) === "ok"; if (lauf !== ab) return; schluss(); // hier erst nach dem Ja des anderen: lehnt es ab, bleibt alles, wie es war
        if (!r.ok) return zu({ art: "fehler", satz: r.satz || `„${name}“ hat nicht verbunden.` }); eben();
        if (!geht) return zu({ art: "fehler", satz: `„${name}“ ist verbunden. Briefe, Termine und Notizen ließen sich hier nicht einschalten, bitte unter „Einschalten“ mit dem Code von dort.` });
        zu({ art: "fertig", satz: `„${name}“ ist verbunden. ${alles ? "Briefe, Termine und Notizen gehen jetzt hinüber." : familie ? "Es sieht ab jetzt die Termine mit dem Haken „Familie“, sonst nichts." : "Das Portemonnaie gleicht sich jetzt ab."}` });
      } catch (e) { if (lauf === ab) fehler(e); }
    },
    /** Am nehmenden Gerät nach „Ja“. `leeren`: das hiesige Haushaltsbuch wird aufgehoben und weicht. */
    async nehmen(leeren: boolean) {
      if (!g || !paket || s.art !== "nehmen" || (s.buchungen && !leeren)) return; const x = g, p = paket, ab = lauf, name = x.du.name; zu({ art: "arbeitet", satz: p.geheim ? `Das Portemonnaie von „${name}“ kommt …` : p.familie ? "Die Familiengruppe wird eingestellt …" : "Wird eingeschaltet …" });
      try {
        if (p.geheim) { const l = await o.abgleich.zugangNehmen({ geheim: p.geheim, server: p.server || "" }, hiesig, leeren); if (l.fehler) throw new Error(l.fehler); }
        if (p.familie) await o.familie.nehmen(p.familie);
        if (p.briefe && await o.briefe.mitCode(p.briefe) !== "ok") throw new Error("Das Portemonnaie ist verbunden. Der Code für die Briefe passte nicht, bitte noch einmal scannen.");
        await x.sagen({ ok: true }).catch(() => undefined); eben(); if (lauf !== ab) return; loslassen();
        zu({ art: "fertig", satz: `Verbunden mit „${name}“. ${p.familie ? "Die Familientermine stehen in deinem Kalender. Dort sagst du noch, wer du bist." : p.briefe ? "Briefe, Termine und Notizen kommen jetzt herüber." : "Das Portemonnaie gleicht sich jetzt ab."}` });
      } catch (e) { await x.sagen({ satz: `„${hiesig}“ konnte nicht verbinden.` }).catch(() => undefined); if (lauf === ab) fehler(e); }
    },
  };
}
/** Beide Geräte sehen in den ersten Minuten öfter nach, sonst kämen die ersten Briefe erst mit der nächsten Runde. */
const eben = () => void globalThis.dispatchEvent?.(new CustomEvent("privateakte:eben-verbunden"));

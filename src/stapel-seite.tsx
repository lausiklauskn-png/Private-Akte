// „Stapel prüfen“ in der Privaten Akte (0.9.44, Klaus 09.12.2026 über die Hauptsitzung: „genau derselbe Ablauf wie in der Familienakte“).
// Das Werkzeug selbst ist unverändert aus dem Klon der Familienakte (app/stapel-pruefen.tsx samt PDF-Leser, Stapel-Kern, Trennblatt
// „FA-TRENNBLATT-1“, Hintergrund, lesbarer Kopie). Hier steht nur das Gestell: Tresor öffnen, die Briefe bis zur Bestätigung im Speicher
// halten, Fristen beim Ankommen lesen (fristen-ankunft des Klons), nach „Stimmt“ in die Akte legen und Termine bestätigen.
// Die Seite läuft im Rahmen der Akte (rahmen/stapel/index.html) mit <base> auf klone/familienakte/public/ – dort sucht der Klon pdf.js,
// pdf-lib, die Texterkennung und das Trennblatt (document.baseURI). Nichts geht ins Netz.
import "./kalender-app.ts";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { browserVault, readLocalVaultData, saveLocalDocument, fristBestaetigen, deleteLocalScheduleRecord, createLocalFamilyRelation, createLocalScheduleBundle } from "../klone/familienakte/app/local-vault.ts";
import { profilAusAkte } from "../klone/familienakte/lib/maske.ts";
import { StapelPruefen, type StapelQuelle, type BriefVorgabe } from "../klone/familienakte/app/stapel-pruefen.tsx";
import { STAPEL_BEREIT, hintergrundHoeren, hintergrundStand } from "../klone/familienakte/app/stapel-hintergrund.ts";
import { stapelText } from "../klone/familienakte/app/stapel-trennen.ts";
import { eingangAufFristenLesen } from "../klone/familienakte/app/fristen-ankunft.ts";
import { kalenderEinstLesen } from "../klone/familienakte/app/kalender-abgleich.ts";
import type { CentralIntakeQueueItem } from "../klone/familienakte/lib/central-intake.ts";
import type { FamilyRecordUnion } from "../klone/familienakte/lib/family-data-model.ts";

/** Nachricht an die Hülle (nur an den eigenen Ursprung). */
const anAkte = (m: Record<string, unknown>) => { try { if (parent !== window) parent.postMessage(m, location.origin); } catch { /* ohne Hülle geöffnet */ } };
const QUELLE = "Stapel prüfen";
const neueId = () => `pa-stapel-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
const ohnePdf = (n: string) => n.replace(/\.pdf$/i, "");

/** Ein Brief bis zur Bestätigung: nur im Speicher dieser Seite (nichts im Tresor, bis „Stimmt“ und „Ablegen“). */
type Brief = CentralIntakeQueueItem;
function briefAus(file: File, q: StapelQuelle, nr: number, anzahl: number, aufgeteilt: boolean): Brief {
  return { id: neueId(), file, status: "Prüfung erforderlich", selected: false, source: q.source, receivedAt: new Date().toISOString(),
    analysis: { title: ohnePdf(file.name), date: null, contentHint: "", plan: { lifeArea: "Sonstiges" } },
    ...(aufgeteilt ? { stapelTeil: { vonId: q.itemId || q.key, nr, anzahl, name: q.name } } : {}) } as unknown as Brief;
}

function Seite() {
  const [auf, setAuf] = useState(true);
  const [handle, setHandle] = useState<FileSystemDirectoryHandle | null>(null);
  const [records, setRecords] = useState<FamilyRecordUnion[]>([]);
  const [queue, setQueue] = useState<Brief[]>([]);
  const queueRef = useRef(queue); queueRef.current = queue;
  const [fehler, setFehler] = useState("");
  const [frage, setFrage] = useState<Brief[] | null>(null);
  const [arbeit, setArbeit] = useState("");
  const lesen = useRef<Promise<void>>(Promise.resolve());

  const neuLesen = useCallback(async (h = handle) => { if (!h) return; const d = await readLocalVaultData(h); setRecords(d.records); }, [handle]);
  useEffect(() => { void (async () => {
    try { const h = await browserVault(); setHandle(h); const d = await readLocalVaultData(h); setRecords(d.records); }
    catch (e) { setFehler(e instanceof Error ? e.message : "Der Tresor ist gerade nicht erreichbar."); }
  })(); }, []);

  // Hintergrund (Klon): fertig → Meldung „n Briefe bereit zum Prüfen“ an die Hülle; ihr „Prüfen“ öffnet hier bei Schritt 2.
  useEffect(() => {
    const bereit = (ev: Event) => anAkte({ typ: "pa-stapel-bereit", ...(ev as CustomEvent).detail });
    window.addEventListener(STAPEL_BEREIT, bereit);
    const weg = hintergrundHoeren((j) => anAkte({ typ: "pa-stapel-stand", laeuft: !!j?.laeuft, text: j?.text || "" }));
    const ruf = (ev: MessageEvent) => { if (ev.origin === location.origin && ev.source === parent && ev.data?.typ === "pa-stapel-pruefen") setAuf(true); };
    window.addEventListener("message", ruf);
    return () => { window.removeEventListener(STAPEL_BEREIT, bereit); window.removeEventListener("message", ruf); weg(); };
  }, []);

  const setzen = (id: string, teil: Partial<Brief>) => setQueue((alt) => { const n = alt.map((b) => b.id === id ? { ...b, ...teil } as Brief : b); queueRef.current = n; return n; });

  /** Briefe anlegen (nur im Speicher), dann einer nach dem anderen auf Fristen lesen – wie die Familienakte beim Ankommen. */
  const einreihen = useCallback(async (q: StapelQuelle, dateien: File[], aufgeteilt: boolean) => {
    if (!handle) throw new Error("Der Tresor ist gerade nicht erreichbar.");
    const neu = dateien.map((f, i) => briefAus(f, q, i + 1, dateien.length, aufgeteilt));
    setQueue((alt) => { const n = [...alt, ...neu]; queueRef.current = n; return n; });
    for (const b of neu) {
      lesen.current = lesen.current.then(async () => {
        let stand: NonNullable<Brief["fristLesung"]>;
        try { stand = await eingangAufFristenLesen(handle, b, { datei: async (i) => i.file as File, lesen: async (f) => (await stapelText(f)) || "", anhaenge: async () => [] }); }
        catch { stand = { ids: [], tage: [], nichtPruefbar: [b.analysis?.title || b.file.name], am: new Date().toISOString() }; }
        setzen(b.id, { fristLesung: stand });
        if (stand.ids.length) await neuLesen(handle).catch(() => undefined);
      });
    }
    return neu.map((b) => b.id);
  }, [handle, neuLesen]);

  /** Ablegen in die Private Akte: Bereich, Titel, Datum, Absender aus der Karte; erkannte Fristen werden mit der Unterlage verknüpft. */
  const ablegen = useCallback(async (ids: string[], vorgaben: Map<string, BriefVorgabe>, fortschritt: (n: number) => void) => {
    if (!handle) throw new Error("Der Tresor ist gerade nicht erreichbar.");
    const docIds: Record<string, string> = {}, fehlerListe: string[] = [];
    let n = 0;
    for (const id of ids) {
      const b = queueRef.current.find((x) => x.id === id), v = vorgaben.get(id);
      if (!b || !v) continue;
      try {
        const text = (await stapelText(b.file as File).catch(() => null)) || "";
        const notiz = [v.absender.trim() ? `Absender: ${v.absender.trim()}` : "", "Art: Brief", `Aus „${QUELLE}“`].filter(Boolean).join(" · ");
        const doc = await saveLocalDocument(handle, b.file as File, { category: v.bereich || "Sonstiges", documentDate: v.datum, notes: notiz, titel: v.titel || null, textAuszug: text.slice(0, 20000) || null });
        for (const f of b.fristLesung?.ids || []) await createLocalFamilyRelation(handle, { fromType: "deadline", fromId: f, toType: "document", toId: doc.id, relationType: "basiert auf", source: "Frist bei Ankunft gelesen", notes: null }).catch(() => undefined);
        docIds[id] = doc.id; setzen(id, { status: "Übernommen" });
      } catch (e) { fehlerListe.push(`„${v.titel || b.file.name}“: ${e instanceof Error ? e.message : "nicht abgelegt"}`); }
      fortschritt(++n);
    }
    await neuLesen(handle).catch(() => undefined);
    anAkte({ typ: "pa-stapel-abgelegt", anzahl: Object.keys(docIds).length });
    return { docIds, fehler: fehlerListe };
  }, [handle, neuLesen]);

  const fristen = useCallback(async (an: Array<{ id: string; datum: string }>, aus: string[]) => {
    if (!handle) return 0;
    let n = 0;
    for (const t of an) { try { await fristBestaetigen(handle, t.id, t.datum, Boolean(kalenderEinstLesen())); n++; } catch { /* bleibt „erkannt – bitte bestätigen“ */ } }
    for (const id of aus) { try { await deleteLocalScheduleRecord(handle, id); } catch { /* bleibt stehen */ } }
    await neuLesen(handle).catch(() => undefined);
    if (an.length || aus.length) anAkte({ typ: "pa-kalender-geaendert" });
    return n;
  }, [handle, neuLesen]);

  const dateiVon = useCallback(async (id: string) => { const b = queueRef.current.find((x) => x.id === id); if (!b) throw new Error("Der Brief ist nicht mehr da."); return b.file as File; }, []);
  const textVon = useCallback(async (id: string) => { const b = queueRef.current.find((x) => x.id === id); return b ? (await stapelText(b.file as File).catch(() => null)) || "" : ""; }, []);

  /** Schließen: noch nicht abgelegte Briefe nie still verlieren und nie still ablegen – fragen. */
  const offene = useMemo(() => queue.filter((b) => b.status !== "Übernommen" && b.status !== "Nicht übernommen"), [queue]);
  const schliessen = useCallback(() => {
    if (offene.length) { setFrage(offene); return; }
    setAuf(false); setQueue([]); anAkte({ typ: "pa-stapel-zu", laeuft: !!hintergrundStand()?.laeuft });
  }, [offene]);
  /** „In den Eingang“: auf deinen Tipp als Unterlage ohne Einordnung („Sonstiges“ = Eingang der Akte); „Verwerfen“: erkannte Fristen weg. */
  const offeneErledigen = async (inEingang: boolean) => {
    if (!frage || !handle) return;
    setArbeit(inEingang ? "Briefe werden in den Eingang gelegt …" : "Wird verworfen …");
    for (const b of frage) {
      try {
        if (inEingang) {
          const text = (await stapelText(b.file as File).catch(() => null)) || "";
          const doc = await saveLocalDocument(handle, b.file as File, { category: "Sonstiges", documentDate: null, notes: `Aus „${QUELLE}“ – noch nicht eingeordnet`, titel: b.analysis?.title || null, textAuszug: text.slice(0, 20000) || null });
          for (const f of b.fristLesung?.ids || []) await createLocalFamilyRelation(handle, { fromType: "deadline", fromId: f, toType: "document", toId: doc.id, relationType: "basiert auf", source: "Frist bei Ankunft gelesen", notes: null }).catch(() => undefined);
        } else {
          for (const f of b.fristLesung?.ids || []) { const r = records.find((x) => x.id === f); if (r && (r.data as { fristPruefung?: { stand?: string } }).fristPruefung?.stand === "erkannt") await deleteLocalScheduleRecord(handle, f).catch(() => undefined); }
        }
      } catch { /* bleibt im Speicher – nächster Versuch beim nächsten Schließen */ }
    }
    setArbeit(""); setFrage(null); setQueue([]); setAuf(false);
    anAkte({ typ: "pa-stapel-zu", laeuft: !!hintergrundStand()?.laeuft, geaendert: true });
  };

  // „Mit KI bearbeiten“ / „Trennstellen von Claude prüfen“ (19.12.2026, wie die Familienakte): Profil der Akte für die Maske – erst wenn der Tresor offen ist
  const profil = useMemo(() => handle ? profilAusAkte(records.filter((r) => r.status !== "archiviert") as unknown as Array<{ type?: string; data?: Record<string, unknown> }>) : undefined, [handle, records]);
  const fristAnlegen = useCallback(async (docId: string, f: { datum: string; was: string }) => {
    if (!handle) return;
    await createLocalScheduleBundle(handle, { recordType: "deadline", title: f.was, dueAt: f.datum, kalenderEintragen: kalenderEinstLesen() ? true : undefined, source: "Vorschlag der KI, bestätigt", notes: null, references: [{ recordType: "document", id: docId, relationType: "basiert auf" }] } as never);
    await neuLesen(handle).catch(() => undefined); anAkte({ typ: "pa-kalender-geaendert" });
  }, [handle, neuLesen]);
  const nurKopieErledigt = useCallback(async (ids: string[]) => { for (const id of ids) setzen(id, { status: "Nicht übernommen", selected: false } as Partial<Brief>); }, []);

  if (fehler) return <div className="modal-backdrop"><div className="modal"><p className="notice error">{fehler}</p><button className="button secondary" onClick={() => anAkte({ typ: "pa-stapel-zu" })}>Schließen</button></div></div>;
  if (!auf) return null;
  // Dieselbe Umgebung wie in der Familienakte (app-shell: Schrift, Überschriften, ⓘ), damit nichts anders sitzt als im Original.
  return <div className="app-shell pa-stapel">
    <StapelPruefen queue={queue} records={records} bereit={!!handle} dateiVon={dateiVon} textVon={textVon} einreihen={einreihen} ablegen={ablegen} fristen={fristen} profil={profil} fristAnlegen={fristAnlegen} nurKopieErledigt={nurKopieErledigt}
      onDokument={(docId) => { setQueue([]); setAuf(false); anAkte({ typ: "pa-stapel-dokument", id: docId }); }}
      onFristen={() => { setQueue([]); setAuf(false); anAkte({ typ: "pa-stapel-termine" }); }}
      onClose={schliessen}/>
    {frage && <div className="modal-backdrop" role="presentation" style={{ zIndex: 200 }}><div className="modal" role="alertdialog" aria-modal="true" data-pa-stapel-offen={frage.length}>
      <p>{frage.length === 1 ? "1 Brief ist" : `${frage.length} Briefe sind`} noch nicht abgelegt.</p>
      {arbeit ? <p>{arbeit}</p> : <div className="modal-actions" style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <button className="button" onClick={() => void offeneErledigen(true)} data-pa-stapel-eingang>In den Eingang legen</button>
        <button className="button secondary" onClick={() => void offeneErledigen(false)} data-pa-stapel-verwerfen>Verwerfen</button>
        <button className="button secondary" onClick={() => setFrage(null)} data-pa-stapel-weiter>Weiter prüfen</button>
      </div>}
    </div></div>}
  </div>;
}

createRoot(document.getElementById("pa-stapel")!).render(<Seite/>);

package de.familyprojekt.dateiorganizer;

import android.app.Activity;
import android.content.ContentResolver;
import android.content.Intent;
import android.database.Cursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.DocumentsContract;
import android.util.Base64;
import androidx.activity.result.ActivityResult;
import android.content.Context;
import android.content.SharedPreferences;
import android.content.UriPermission;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.ByteBuffer;
import java.nio.channels.FileChannel;
import java.security.MessageDigest;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;
import de.familyprojekt.tresor.Hauptordner;
import de.familyprojekt.tresor.SafAblage;

/**
 * Ordner auf dem Gerät (Gerätespeicher, SD-Karte, USB) für große Mengen (Klaus 13.11.2026). Gleicher Name und gleiche Aufrufe wie
 * der Ordnerweg der Familienakte Pro („FamilyFolders“), damit src/quellen.ts (nativWaehlen) unverändert in beiden Apps läuft.
 * Androids Speicherzugriff (ACTION_OPEN_DOCUMENT_TREE); die Seite bekommt nur eine Kennung, nie eine Adresse. Eine Ordnerliste ist
 * EINE Abfrage je Ordner (Name, Art, Größe, Änderungsdatum zusammen); Dateien werden in Stücken bis 1 MiB gelesen. Geschrieben wird
 * nur eine .json-Datei direkt im gewählten Ordner (organizer-index.json, Backup) oder direkt im Arbeitsordner „Datei-Organizer-Arbeit“ (0.4.3). Originale werden nie verändert;
 * gelöscht werden nur ältere eigene Backups am zweiten Ort (sicherungLoeschen, 0.4.36).
 * Dauerhafte Freigabe (0.4.1, Klaus' Liste „Ordnerfreigabe merken“): die App nimmt Androids dauerhafte Freigabe
 * (takePersistableUriPermission) und merkt sich die zuletzt gewählten Ordner (höchstens 5, OrdnerMerkliste) mit Namen; „gemerkt“
 * zeigt sie, „wiederOeffnen“ öffnet ohne Auswahl-Fenster, „vergessen“ gibt die Freigabe an Android zurück.
 * Zahlen nie über call.getLong (NativeUtil.zahl).
 */
@CapacitorPlugin(name = "FamilyFolders")
public final class DoOrdnerPlugin extends Plugin {
    private final PluginWorker worker = new PluginWorker("ordner");
    private final Map<String, Baum> ordner = new HashMap<>();
    private final Map<String, Schreiben> offen = new HashMap<>();

    private static final class Baum {
        final Uri baum; final Map<String, String> ids = new HashMap<>(); final Map<String, Boolean> istOrdner = new HashMap<>();
        Baum(Uri baum, String wurzel) { this.baum = baum; ids.put("", wurzel); istOrdner.put("", true); }
    }
    private static final class Schreiben { Baum baum; String name; OutputStream out; long groesse; MessageDigest sha; }
    private interface Arbeit { JSObject run() throws Exception; }

    private void arbeit(PluginCall call, Arbeit a) {
        worker.submit(call, () -> {
            try { call.resolve(a.run()); }
            catch (Exception e) {
                String m = e.getMessage() == null ? "" : e.getMessage();
                call.reject(m.matches("[A-Z0-9_]{3,60}") ? m : "DO_ORDNER_NICHT_ERREICHBAR", m.matches("[A-Z0-9_]{3,60}") ? m : "DO_ORDNER_NICHT_ERREICHBAR");
            }
        });
    }
    private ContentResolver cr() { return getContext().getContentResolver(); }
    private Baum baum(PluginCall call) throws IOException {
        Baum b = ordner.get(call.getString("token", ""));
        if (b == null) throw new IOException("DO_ORDNER_NICHT_ERREICHBAR");
        return b;
    }
    private static String pfad(PluginCall call) throws IOException {
        String p = call.getString("pfad", "");
        if (!NativeUtil.pfadGueltig(p)) throw new IOException("DO_PFAD_UNGUELTIG");
        return p;
    }
    private static long zahl(PluginCall call, String name, long ersatz) { return NativeUtil.zahl(call.getData().opt(name), ersatz); }

    @PluginMethod public void ordnerWaehlen(PluginCall call) {
        Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT_TREE).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION
            | Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION);
        startActivityForResult(call, intent, "ordnerGewaehlt");
    }
    @ActivityCallback private void ordnerGewaehlt(PluginCall call, ActivityResult result) {
        if (call == null) return;
        Intent data = result.getData();
        if (result.getResultCode() != Activity.RESULT_OK || data == null || data.getData() == null) { call.resolve(new JSObject().put("cancelled", true)); return; }
        Uri uri = data.getData();
        // Arbeitsordner (fest): seine Freigabe gibt die Merkliste nie zurück, auch wenn danach viele andere Ordner gewählt werden.
        if (Boolean.TRUE.equals(call.getBoolean("fest", false))) prefs().edit().putString("fest_uri", uri.toString()).apply();
        // Ort des Auto-Backups (0.4.36): ebenso geschützt – das Backup läuft von selbst und braucht die Freigabe noch nach Monaten.
        if (Boolean.TRUE.equals(call.getBoolean("sicherung", false))) prefs().edit().putString("sicherung_uri", uri.toString()).apply();
        arbeit(call, () -> {
            JSObject aus = oeffnen(uri);
            // Dauerhaft merken (übersteht Neustart); geht es nicht (Anbieter ohne dauerhafte Freigabe), gilt sie nur bis zum Schließen.
            boolean dauer = true;
            try { cr().takePersistableUriPermission(uri, Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION); }
            catch (SecurityException nurLesen) {
                try { cr().takePersistableUriPermission(uri, Intent.FLAG_GRANT_READ_URI_PERMISSION); } catch (SecurityException keinDauer) { dauer = false; }
            }
            if (dauer) aus.put("id", merken(uri, aus.getString("name")));
            return aus;
        });
    }
    private JSObject oeffnen(Uri uri) throws IOException {
        String wurzel = DocumentsContract.getTreeDocumentId(uri);
        Baum b = new Baum(uri, wurzel);
        liste(b, ""); // Probe: lesbar
        String token = UUID.randomUUID().toString(); ordner.put(token, b);
        String name = wurzel; int i = name.lastIndexOf(':'); if (i >= 0) name = name.substring(i + 1);
        i = name.lastIndexOf('/'); if (i >= 0) name = name.substring(i + 1);
        return new JSObject().put("token", token).put("name", name.isEmpty() ? "Speicher" : name).put("datentraeger", Freigaben.datentraeger(uri));
    }

    // ---------- Gemerkte Ordner (SharedPreferences: Reihenfolge der Kennungen, je Kennung Name und Adresse) ----------
    private SharedPreferences prefs() { return getContext().getSharedPreferences("do_ordner_v1", Context.MODE_PRIVATE); }
    private synchronized String merken(Uri uri, String name) {
        SharedPreferences p = prefs();
        java.util.List<String> alt = OrdnerMerkliste.trennen(p.getString("liste", ""));
        String id = null;
        for (String a : alt) if (uri.toString().equals(p.getString("uri_" + a, null))) id = a;
        if (id == null) id = UUID.randomUUID().toString();
        java.util.List<String> neu = OrdnerMerkliste.vorn(alt, id);
        SharedPreferences.Editor e = p.edit().putString("liste", OrdnerMerkliste.verbinden(neu)).putString("uri_" + id, uri.toString()).putString("name_" + id, name);
        for (String weg : OrdnerMerkliste.heraus(alt, neu)) {
            String u = p.getString("uri_" + weg, null);
            if (u != null && geschuetzt(u)) continue; // Arbeitsordner/Tresor: nur aus der sichtbaren Liste, Adresse und Freigabe bleiben
            freigeben(u); e.remove("uri_" + weg).remove("name_" + weg);
        }
        e.apply();
        return id;
    }
    private void freigeben(String uri) {
        if (uri == null || geschuetzt(uri)) return;
        // Fehler aus Private Brain Pro 1.0.67: nie zurückgeben, was ein anderer Teil der App noch benutzt (Modellablage, ein anderer Eintrag).
        if (Freigaben.inGebrauch(getContext(), uri, Freigaben.MERKLISTE)) return;
        try { cr().releasePersistableUriPermission(Uri.parse(uri), Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION); }
        catch (SecurityException schonWeg) { /* nichts zu tun */ }
    }
    /** Freigaben, die nicht der Merkliste gehören: der Arbeitsordner, der Ort des Auto-Backups und der Ort des Pro-Tresors (Android hält je Adresse nur eine Freigabe). */
    private boolean geschuetzt(String uri) {
        return uri.equals(prefs().getString("fest_uri", null)) || uri.equals(prefs().getString("sicherung_uri", null))
            || uri.equals(getContext().getSharedPreferences("datei-organizer-pro-tresor", 0).getString("uri", null));
    }
    private boolean freigabeDa(String uri) {
        if (uri == null) return false;
        for (UriPermission f : cr().getPersistedUriPermissions()) if (f.getUri().toString().equals(uri) && f.isReadPermission()) return true;
        return false;
    }
    @PluginMethod public void gemerkt(PluginCall call) {
        arbeit(call, () -> {
            SharedPreferences p = prefs(); JSArray aus = new JSArray();
            for (String id : OrdnerMerkliste.trennen(p.getString("liste", ""))) {
                String uri = p.getString("uri_" + id, null);
                aus.put(new JSObject().put("id", id).put("name", p.getString("name_" + id, "Ordner")).put("da", freigabeDa(uri)));
            }
            return new JSObject().put("ordner", aus);
        });
    }
    @PluginMethod public void wiederOeffnen(PluginCall call) {
        arbeit(call, () -> {
            String id = call.getString("id", ""), uri = id.isEmpty() ? null : prefs().getString("uri_" + id, null);
            if (!freigabeDa(uri)) throw new IOException("DO_FREIGABE_FEHLT");
            try { JSObject aus = oeffnen(Uri.parse(uri)); merken(Uri.parse(uri), aus.getString("name")); return aus.put("id", id); }
            catch (IOException | SecurityException | IllegalArgumentException weg) { throw new IOException("DO_FREIGABE_FEHLT"); }
        });
    }
    @PluginMethod public void vergessen(PluginCall call) {
        arbeit(call, () -> {
            String id = call.getString("id", ""); SharedPreferences p = prefs();
            java.util.List<String> alt = OrdnerMerkliste.trennen(p.getString("liste", "")), neu = new java.util.ArrayList<>(alt);
            neu.remove(id);
            if (alt.contains(id)) { freigeben(p.getString("uri_" + id, null)); p.edit().putString("liste", OrdnerMerkliste.verbinden(neu)).remove("uri_" + id).remove("name_" + id).apply(); }
            return new JSObject().put("vergessen", alt.size() - neu.size());
        });
    }

    /** Kinder eines Ordners in einer Abfrage; merkt sich Kennung und Art je Pfad für spätere Aufrufe. */
    private JSArray liste(Baum b, String p) throws IOException {
        String id = b.ids.get(p);
        if (id == null || !Boolean.TRUE.equals(b.istOrdner.get(p))) throw new IOException("DO_NICHT_GEFUNDEN");
        Uri kinder = DocumentsContract.buildChildDocumentsUriUsingTree(b.baum, id);
        String[] spalten = { DocumentsContract.Document.COLUMN_DOCUMENT_ID, DocumentsContract.Document.COLUMN_DISPLAY_NAME,
            DocumentsContract.Document.COLUMN_MIME_TYPE, DocumentsContract.Document.COLUMN_SIZE, DocumentsContract.Document.COLUMN_LAST_MODIFIED };
        JSArray aus = new JSArray();
        try (Cursor c = cr().query(kinder, spalten, null, null, null)) {
            if (c == null) throw new IOException("DO_ORDNER_NICHT_ERREICHBAR");
            while (c.moveToNext()) {
                String kid = c.getString(0), name = c.getString(1), mime = c.getString(2);
                if (kid == null || !NativeUtil.nameGueltig(name)) continue;
                boolean dir = DocumentsContract.Document.MIME_TYPE_DIR.equals(mime);
                long groesse = dir || c.isNull(3) ? 0 : c.getLong(3), geaendert = c.isNull(4) ? 0 : c.getLong(4);
                String voll = p.isEmpty() ? name : p + "/" + name;
                b.ids.put(voll, kid); b.istOrdner.put(voll, dir);
                aus.put(new JSObject().put("name", name).put("art", dir ? "ordner" : "datei").put("groesse", groesse).put("geaendert", geaendert));
            }
        } catch (SecurityException e) { throw new IOException("DO_FREIGABE_FEHLT"); }
        return aus;
    }
    /** Kennung eines Pfads; unbekannte Pfade werden Teil für Teil über die Ordnerlisten gesucht. */
    private String id(Baum b, String p) throws IOException {
        if (b.ids.containsKey(p)) return b.ids.get(p);
        int i = p.lastIndexOf('/');
        String eltern = i < 0 ? "" : p.substring(0, i);
        id(b, eltern); liste(b, eltern);
        String id = b.ids.get(p);
        if (id == null) throw new IOException("DO_NICHT_GEFUNDEN");
        return id;
    }

    @PluginMethod public void ordnerListe(PluginCall call) {
        arbeit(call, () -> { Baum b = baum(call); String p = pfad(call); id(b, p); return new JSObject().put("eintraege", liste(b, p)); });
    }
    @PluginMethod public void dateiInfo(PluginCall call) {
        arbeit(call, () -> {
            Baum b = baum(call); String p = pfad(call); id(b, p);
            boolean dir = Boolean.TRUE.equals(b.istOrdner.get(p));
            return new JSObject().put("art", dir ? "ordner" : "datei");
        });
    }
    @PluginMethod public void dateiLesen(PluginCall call) {
        arbeit(call, () -> {
            Baum b = baum(call); String p = pfad(call);
            String id = id(b, p);
            if (Boolean.TRUE.equals(b.istOrdner.get(p))) throw new IOException("DO_NICHT_GEFUNDEN");
            long von = Math.max(0, zahl(call, "offset", 0L));
            int laenge = (int) Math.min(NativeUtil.STUECK, Math.max(0, zahl(call, "laenge", 0L)));
            Uri doc = DocumentsContract.buildDocumentUriUsingTree(b.baum, id);
            byte[] aus;
            try (ParcelFileDescriptor pfd = cr().openFileDescriptor(doc, "r")) {
                if (pfd == null) throw new IOException("DO_NICHT_GEFUNDEN");
                try (FileInputStream in = new FileInputStream(pfd.getFileDescriptor())) {
                    FileChannel k = in.getChannel(); k.position(von);
                    ByteBuffer buf = ByteBuffer.allocate(laenge);
                    while (buf.hasRemaining()) { if (k.read(buf) < 0) break; }
                    aus = new byte[buf.position()]; buf.flip(); buf.get(aus);
                } catch (IOException kanalFehlt) {
                    // Manche Anbieter (Cloud) liefern keinen suchbaren Kanal: dann als Strom lesen und vorspulen.
                    aus = stromLesen(doc, von, laenge);
                }
            } catch (SecurityException e) { throw new IOException("DO_FREIGABE_FEHLT"); }
            return new JSObject().put("data", Base64.encodeToString(aus, Base64.NO_WRAP));
        });
    }
    private byte[] stromLesen(Uri doc, long von, int laenge) throws IOException {
        try (InputStream in = cr().openInputStream(doc)) {
            if (in == null) throw new IOException("DO_NICHT_GEFUNDEN");
            long rest = von; while (rest > 0) { long s = in.skip(rest); if (s <= 0) { if (in.read() < 0) break; s = 1; } rest -= s; }
            byte[] b = new byte[laenge]; int n = 0, r;
            while (n < laenge && (r = in.read(b, n, laenge - n)) > 0) n += r;
            return n == laenge ? b : java.util.Arrays.copyOf(b, n);
        }
    }

    @PluginMethod public void dateiBeginn(PluginCall call) {
        arbeit(call, () -> {
            Baum b = baum(call); String voll = call.getString("pfad", "");
            if (!NativeUtil.schreibPfadGueltig(voll)) throw new IOException("DO_NICHT_ERLAUBT");
            int i = voll.lastIndexOf('/');
            String eltern = i < 0 ? "" : voll.substring(0, i), name = voll.substring(i + 1);
            if (!eltern.isEmpty()) { id(b, eltern); if (!Boolean.TRUE.equals(b.istOrdner.get(eltern))) throw new IOException("DO_NICHT_GEFUNDEN"); }
            liste(b, eltern);
            String id = b.ids.get(voll);
            if (id != null && Boolean.TRUE.equals(b.istOrdner.get(voll))) throw new IOException("DO_NICHT_ERLAUBT");
            Uri doc = id != null ? DocumentsContract.buildDocumentUriUsingTree(b.baum, id)
                : DocumentsContract.createDocument(cr(), DocumentsContract.buildDocumentUriUsingTree(b.baum, b.ids.get(eltern)), "application/json", name);
            if (doc == null) throw new IOException("DO_SCHREIBEN_FEHLT");
            Schreiben s = new Schreiben(); s.baum = b; s.name = voll; s.sha = MessageDigest.getInstance("SHA-256");
            try { s.out = cr().openOutputStream(doc, "wt"); }
            // Ohne Kürzen („w“) blieben bei einer kürzeren Datei alte Bytes am Ende stehen – dann lieber nicht schreiben.
            catch (IllegalArgumentException | java.io.FileNotFoundException keinKuerzen) { throw new IOException("DO_SCHREIBEN_FEHLT"); }
            if (s.out == null) throw new IOException("DO_SCHREIBEN_FEHLT");
            String sid = UUID.randomUUID().toString(); offen.put(sid, s);
            return new JSObject().put("id", sid);
        });
    }

    /** Auto-Backup (0.4.36): ein älteres eigenes Backup am zweiten Ort löschen. Nur „Datei-Organizer_Sicherung_….json“ direkt im
     *  gewählten Ordner (NativeUtil.sicherungsName); welche eigene sind (Marke mit Kennung), entscheidet die Seite vorher. Sonst nichts. */
    @PluginMethod public void sicherungLoeschen(PluginCall call) {
        arbeit(call, () -> {
            Baum b = baum(call); String name = call.getString("name", ""), ordner = call.getString("ordner", "");
            if (!NativeUtil.sicherungsName(name)) throw new IOException("DO_NICHT_ERLAUBT");
            // Nur direkt im gewählten Ordner oder direkt im festen Backup-Ordner darin.
            if (!ordner.isEmpty() && !NativeUtil.BACKUP.equals(ordner)) throw new IOException("DO_NICHT_ERLAUBT");
            liste(b, "");
            if (!ordner.isEmpty()) { if (!Boolean.TRUE.equals(b.istOrdner.get(ordner))) return new JSObject().put("geloescht", false); liste(b, ordner); name = ordner + "/" + name; }
            String id = b.ids.get(name);
            if (id == null) return new JSObject().put("geloescht", false);
            if (Boolean.TRUE.equals(b.istOrdner.get(name))) throw new IOException("DO_NICHT_ERLAUBT");
            boolean weg;
            try { weg = DocumentsContract.deleteDocument(cr(), DocumentsContract.buildDocumentUriUsingTree(b.baum, id)); }
            catch (SecurityException e) { throw new IOException("DO_FREIGABE_FEHLT"); }
            b.ids.remove(name); b.istOrdner.remove(name);
            return new JSObject().put("geloescht", weg);
        });
    }

    // ---------- Große Ordner (0.4.3, Klaus 14.11.) ----------
    /** Fingerabdruck einer Datei am Ort, Stück für Stück – die Bytes gehen nie durch die Brücke (auch bei mehreren GB). */
    @PluginMethod public void pruefsumme(PluginCall call) {
        arbeit(call, () -> {
            Baum b = baum(call); String p = pfad(call); String id = id(b, p);
            if (Boolean.TRUE.equals(b.istOrdner.get(p))) throw new IOException("DO_NICHT_GEFUNDEN");
            MessageDigest sha = MessageDigest.getInstance("SHA-256"); long n = 0;
            try (InputStream in = cr().openInputStream(DocumentsContract.buildDocumentUriUsingTree(b.baum, id))) {
                if (in == null) throw new IOException("DO_NICHT_GEFUNDEN");
                byte[] buf = new byte[NativeUtil.STUECK]; int r;
                while ((r = in.read(buf)) > 0) { sha.update(buf, 0, r); n += r; }
            } catch (SecurityException e) { throw new IOException("DO_FREIGABE_FEHLT"); }
            return new JSObject().put("sha256", NativeUtil.hex(sha.digest())).put("groesse", n);
        });
    }
    /** Freier Speicher auf dem Laufwerk des Ordners (Androids Angabe zum Speicher); -1 = unbekannt (Anbieter sagt es nicht). */
    @PluginMethod public void speicherFrei(PluginCall call) {
        arbeit(call, () -> {
            Baum b = baum(call); long frei = -1;
            String wurzel = b.ids.get(""), vol = wurzel.contains(":") ? wurzel.substring(0, wurzel.indexOf(':') + 1) : wurzel;
            String[] spalten = { DocumentsContract.Root.COLUMN_DOCUMENT_ID, DocumentsContract.Root.COLUMN_AVAILABLE_BYTES };
            try (Cursor c = cr().query(DocumentsContract.buildRootsUri(b.baum.getAuthority()), spalten, null, null, null)) {
                while (c != null && c.moveToNext()) {
                    String rid = c.getString(0);
                    if (rid != null && (wurzel.startsWith(rid) || rid.startsWith(vol)) && !c.isNull(1)) { frei = c.getLong(1); break; }
                }
            } catch (Exception keineAngabe) { frei = -1; }
            return new JSObject().put("frei", frei);
        });
    }
    /** Name des gewählten Ordners (letzter Teil der Kennung; leer bei einem ganzen Speicher). */
    private static String wurzelName(Baum b) {
        String n = b.ids.get(""); int k = n.lastIndexOf('/'); if (k >= 0) n = n.substring(k + 1);
        k = n.lastIndexOf(':'); if (k >= 0) n = n.substring(k + 1);
        return n;
    }
    /** Unterordner `name` in `eltern` anlegen, wenn er fehlt. true = neu. Eine Datei gleichen Namens → DO_NICHT_ERLAUBT. */
    private boolean ordnerAnlegen(Baum b, String eltern, String name) throws IOException {
        id(b, eltern); liste(b, eltern);
        String voll = eltern.isEmpty() ? name : eltern + "/" + name, id = b.ids.get(voll);
        if (id != null) { if (!Boolean.TRUE.equals(b.istOrdner.get(voll))) throw new IOException("DO_NICHT_ERLAUBT"); return false; }
        Uri d = DocumentsContract.createDocument(cr(), DocumentsContract.buildDocumentUriUsingTree(b.baum, b.ids.get(eltern)), DocumentsContract.Document.MIME_TYPE_DIR, name);
        if (d == null) throw new IOException("DO_SCHREIBEN_FEHLT");
        liste(b, eltern);
        if (!Boolean.TRUE.equals(b.istOrdner.get(voll))) throw new IOException("DO_SCHREIBEN_FEHLT");
        return true;
    }
    /**
     * Ein Arbeitsplatz (Klaus 03.12.2026, Plan „Ein Arbeitsplatz, zwei Fragen“): der Nutzer wählt nur den Speicher. Den Pro-Tresor findet
     * die Regel des Tresor-Pakets (Hauptordner.suchen, am Inhalt): der gewählte Ordner selbst oder genau einer darin → der Arbeitsordner
     * „Datei-Organizer-Arbeit“ entsteht darin (neben den Fächern, unverschlüsselt, nur der Organizer schreibt hinein). Kein Tresor →
     * in „Family_Projekt_de“ (vorhanden oder neu). Ein Ordner im Tresor oder mehrere Tresore → abgewiesen. Heißt der gewählte Ordner schon
     * „Datei-Organizer-Arbeit“, gilt er selbst (älterer Stand). Antwort: pfad, neu, ort = tresor | family | frei.
     */
    @PluginMethod public void arbeitsordner(PluginCall call) {
        arbeit(call, () -> {
            Baum b = baum(call);
            liste(b, "");
            String name = wurzelName(b);
            if (NativeUtil.ARBEIT.equals(name)) return new JSObject().put("pfad", "").put("neu", false).put("ort", "frei");
            Hauptordner.Ergebnis e = Hauptordner.suchen(new SafAblage(cr(), b.baum), name);
            if (Hauptordner.UNTERORDNER.equals(e.art)) throw new IOException("DO_TRESOR_UNTERORDNER");
            if (Hauptordner.MEHRERE.equals(e.art)) throw new IOException("DO_TRESOR_MEHRERE");
            String basis, ort;
            if (e.gefunden()) { basis = e.pfad; ort = "tresor"; }
            else if (NativeUtil.FAMILY.equals(name)) { basis = ""; ort = "family"; }
            else { basis = NativeUtil.FAMILY; ort = "family"; ordnerAnlegen(b, "", NativeUtil.FAMILY); }
            boolean neu = ordnerAnlegen(b, basis, NativeUtil.ARBEIT);
            return new JSObject().put("pfad", basis.isEmpty() ? NativeUtil.ARBEIT : basis + "/" + NativeUtil.ARBEIT).put("neu", neu).put("ort", ort);
        });
    }
    /** Fester Backup-Ordner im gewählten Speicher (heißt der gewählte Ordner schon so, gilt er selbst). Nie im Pro-Tresor. */
    @PluginMethod public void backupordner(PluginCall call) {
        arbeit(call, () -> {
            Baum b = baum(call);
            liste(b, "");
            String name = wurzelName(b);
            if (NativeUtil.BACKUP.equals(name)) return new JSObject().put("pfad", "").put("neu", false);
            Hauptordner.Ergebnis e = Hauptordner.suchen(new SafAblage(cr(), b.baum), name);
            if (Hauptordner.UNTERORDNER.equals(e.art) || (e.gefunden() && e.pfad.isEmpty())) throw new IOException("DO_TRESOR_ORDNER");
            boolean neu = ordnerAnlegen(b, "", NativeUtil.BACKUP);
            return new JSObject().put("pfad", NativeUtil.BACKUP).put("neu", neu);
        });
    }
    @PluginMethod public void dateiAnhaengen(PluginCall call) {
        arbeit(call, () -> {
            Schreiben s = offen.get(call.getString("id", ""));
            if (s == null || zahl(call, "offset", -1L) != s.groesse) throw new IOException("DO_STUECK_UNGUELTIG");
            String data = call.getString("data", "");
            if (data.length() > ((NativeUtil.STUECK + 2) / 3) * 4) throw new IOException("DO_STUECK_UNGUELTIG");
            byte[] b = Base64.decode(data, Base64.NO_WRAP);
            if (s.groesse + b.length > NativeUtil.MAX_SCHREIBEN) throw new IOException("DO_AUSGABE_ZU_GROSS");
            s.out.write(b); s.sha.update(b); s.groesse += b.length;
            return new JSObject().put("size", s.groesse);
        });
    }
    @PluginMethod public void dateiFertig(PluginCall call) {
        arbeit(call, () -> {
            String id = call.getString("id", ""); Schreiben s = offen.remove(id);
            if (s == null) throw new IOException("DO_STUECK_UNGUELTIG");
            s.out.flush(); s.out.close();
            if (zahl(call, "size", -1L) != s.groesse) throw new IOException("DO_STUECK_UNGUELTIG");
            return new JSObject().put("size", s.groesse).put("sha256", NativeUtil.hex(s.sha.digest()));
        });
    }

    @Override protected void handleOnDestroy() {
        worker.close(() -> {
            for (Schreiben s : offen.values()) { try { s.out.close(); } catch (Exception egal) { /* weiter */ } }
            offen.clear(); ordner.clear();
        });
    }
}

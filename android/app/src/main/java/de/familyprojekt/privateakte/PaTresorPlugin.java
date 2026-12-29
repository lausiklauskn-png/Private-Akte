package de.familyprojekt.privateakte;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.provider.DocumentsContract;
import android.text.InputType;
import android.util.Base64;
import android.widget.EditText;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import de.familyprojekt.tresor.Ablage;
import de.familyprojekt.tresor.Fach;
import de.familyprojekt.tresor.Hauptordner;
import de.familyprojekt.tresor.SafAblage;
import de.familyprojekt.tresor.TresorOrdner;
import de.familyprojekt.tresor.Uebergaben;
import de.familyprojekt.tresor.UnterAblage;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.nio.CharBuffer;
import java.util.Arrays;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * Eingang der Privaten Akte Pro im gemeinsamen Pro-Tresor (Klaus 30.11.2026): Datei-Organizer Pro legt Dateien und Sortierung in
 * „Eingang-Private-Akte“. Die Akte liest nur dieses Fach, schreibt nirgends hinein außer der Marke „übernommen“ und der Steuermappe ins Fach
 * „Eingang-BookLedgerPro“ und „Eingang-Familienakte“ (`senden`), und legt nie einen Tresor an. Passwort nur im Android-Dialog; gemerkt werden Ort und Kennung, nie das Passwort.
 */
@CapacitorPlugin(name = "PaTresor")
public final class PaTresorPlugin extends Plugin {
    /** Der eine Arbeits-Thread für alles am Tresor (die Ablage ist nicht für mehrere gebaut), derselbe wie der von Private Brain in dieser App; er überlebt auch ein neu erzeugtes Plugin. */
    private static final ExecutorService worker = de.familyprojekt.privatebrain.pro.AkteTresorFaden.dienst();
    /** Nur für `ziel` (ist der Speicher der Sicherung da?): kein Tresor, und ein träger USB-Stick soll Mail und Tresor nicht aufhalten. */
    private static final ExecutorService nachsehen = Executors.newSingleThreadExecutor();
    private TresorOrdner offen;
    private EingangLeser eingang; // merkt das Inhaltsverzeichnis zwischen Auflisten, Lesen und Quittieren (0.9.68)
    /** Der Eingang, um den es geht: der verbundene Tresor oder – mit `einmal` – der andere, der nur für dieses eine Holen offen ist. */
    private EingangLeser leser(PluginCall call) throws IOException {
        if (!Boolean.TRUE.equals(call.getBoolean("einmal", false))) return leser();
        if (einmal == null) throw new IOException("PA_TRESOR_GESPERRT"); return einmalLeser;
    }
    private TresorOrdner tresor(PluginCall call) throws IOException { TresorOrdner t = Boolean.TRUE.equals(call.getBoolean("einmal", false)) ? einmal : offen; if (t == null) throw new IOException("PA_TRESOR_GESPERRT"); return t; }
    /** Fiel ein Inhaltsverzeichnis auf den Stand davor zurück, steht es in jeder Antwort (`tresorHinweise`); app.js zeigt es (`tresorMelden`). */
    private static JSObject mit(JSObject r, TresorOrdner t) { java.util.List<java.util.Map<String, Object>> h = TresorBefund.hinweise(t); return h.isEmpty() ? r : r.put("tresorHinweise", liste(h)); }
    private TresorOrdner einmal; private EingangLeser einmalLeser; // 0.9.69: „Einmal aus einem anderen Tresor holen“ – nie gemerkt, weder Ort noch Passwort noch Freigabe
    private EingangLeser leser() throws IOException { if (offen == null) throw new IOException("PA_TRESOR_GESPERRT"); if (eingang == null) eingang = new EingangLeser(offen, sicht); return eingang; }
    private EingangAblage sicht; // 0.9.69: die Ablage des offenen Tresors, mit der sich Übernommenes und Beschädigtes zeigen lässt
    private SharedPreferences prefs() { return getContext().getSharedPreferences("private-akte-pro-tresor", 0); }

    private String ortName(String uri) {
        try {
            Uri baum = Uri.parse(uri); String tree = DocumentsContract.getTreeDocumentId(baum);
            if (tree.contains(":")) { String[] t = tree.split(":", 2); return traeger(t[0], !SicherungsZiel.kennung(baum, tree).isEmpty()) + "/" + t[1]; }
        } catch (Exception ignored) { }
        return "gewählter Ordner";
    }
    /** Name des Datenträgers, wie Android ihn nennt („SanDisk SD-Karte“, „Extreme SSD“), auch der zuletzt gesehene. USB-Datenträger fehlen oft in Androids Liste: dann über ihren Ort unter /storage, zuletzt „USB-Speicher (0E59-8A6D)“. */
    private String traeger(String kennung, boolean datentraeger) {
        if ("primary".equals(kennung)) return "Gerät"; if (!datentraeger) return "SD/USB";
        try { String n = de.familyprojekt.privatebrain.pro.AkteTresorFaden.datentraeger(getContext(), kennung); if (!n.isEmpty()) return n; } catch (RuntimeException e) { /* weiter */ }
        try { android.os.storage.StorageVolume v = getContext().getSystemService(android.os.storage.StorageManager.class).getStorageVolume(new java.io.File(SicherungsZiel.STORAGE, kennung));
            String n = v == null || !kennung.equalsIgnoreCase(v.getUuid()) ? null : v.getDescription(getContext()); if (n != null && !n.trim().isEmpty()) return n.trim(); } catch (RuntimeException e) { /* ohne Namen */ }
        return SicherungsZiel.ohneNamen(kennung);
    }
    /** Wo liegt die Sicherung (0.9.70), und ist das Ziel gerade da? Datenträger und Ordner, wie Android sie nennt („Extreme SSD/Sicherung“), dazu `stand` aus SicherungsZiel. Nur lesend: auf dem Datenträger entsteht nichts, gemerkt wird höchstens sein Name. */
    @PluginMethod public void ziel(PluginCall call) {
        String uri = call.getString("uri", "");
        nachsehen.execute(() -> call.resolve(new JSObject().put("name", ortName(uri)).put("stand", SicherungsZiel.pruefen(getContext(), uri))));
    }
    private Ablage ablage(String uri, String pfad) throws IOException {
        if (uri == null || uri.isEmpty()) throw new IOException("PA_TRESOR_NICHT_VERBUNDEN");
        Uri baum = Uri.parse(uri);
        boolean erlaubt = getContext().getContentResolver().getPersistedUriPermissions().stream()
            .anyMatch(p -> p.getUri().equals(baum) && p.isReadPermission() && p.isWritePermission());
        if (!erlaubt) throw new IOException("PA_TRESOR_FREIGABE_FEHLT");
        SafAblage s = new SafAblage(getContext().getContentResolver(), baum);
        return pfad == null || pfad.isEmpty() ? s : new UnterAblage(s, pfad);
    }
    private static String code(Exception e) { String c = e.getMessage(); return c != null && c.matches("[A-Z0-9_]+") ? c : "PA_TRESOR_NICHT_ERREICHBAR"; }

    @PluginMethod public void zustand(PluginCall call) {
        worker.execute(() -> {
            String uri = prefs().getString("uri", "");
            if (uri.isEmpty()) { call.resolve(new JSObject().put("status", "getrennt")); return; }
            String wo = prefs().getString("pfad", ""); JSObject r = new JSObject().put("ort", ortName(uri) + (wo.isEmpty() ? "" : "/" + wo)).put("kennung", prefs().getString("id", ""));
            try {
                Ablage a = ablage(uri, prefs().getString("pfad", ""));
                if (!prefs().getString("id", "").equals(TresorOrdner.kennung(a))) throw new IOException("PA_TRESOR_FREMDE_KENNUNG");
                call.resolve(mit(r.put("status", offen == null ? "gesperrt" : "offen"), offen));
            } catch (Exception e) { schliessen(); call.resolve(r.put("status", "nicht_erreichbar").put("code", code(e))); }
        });
    }

    @PluginMethod public void verbinden(PluginCall call) {
        Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT_TREE).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION);
        startActivityForResult(call, i, "gewaehlt");
    }
    @ActivityCallback private void gewaehlt(PluginCall call, ActivityResult result) {
        if (call == null) return;
        Intent data = result.getData();
        if (result.getResultCode() != Activity.RESULT_OK || data == null || data.getData() == null) { call.reject("Abgebrochen", "PA_TRESOR_ABGEBROCHEN"); return; }
        String uri = data.getData().toString();
        try { getContext().getContentResolver().takePersistableUriPermission(data.getData(), Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION); }
        catch (Exception e) { call.reject("Keine Freigabe", "PA_TRESOR_FREIGABE_FEHLT"); return; }
        worker.execute(() -> {
            try {
                // Den gemeinsamen Tresor am Inhalt finden (der Ordner selbst oder ein Ordner darin); nie einen neuen anlegen.
                Hauptordner.Ergebnis e = Hauptordner.suchen(ablage(uri, ""), "");
                if (Hauptordner.MEHRERE.equals(e.art)) { call.reject("Hier liegen mehrere Pro-Tresore: " + String.join(", ", e.kandidaten) + ". Bitte den richtigen Ordner direkt wählen.", "PA_TRESOR_MEHRERE"); return; }
                if (!e.gefunden()) throw new IOException("PA_TRESOR_KEINER_GEFUNDEN");
                dialog(call, uri, e.pfad);
            } catch (Exception e) { call.reject("Hier liegt kein Pro-Tresor.", code(e)); }
        });
    }
    /** Ordnerfreigaben, die die Akte hält (0.9.37): der Tresorordner und jede weitere gemerkte Freigabe (Backup, Auto-Backup). Private Brain im
     *  Rahmen bekommt sie mit „akte-hallo“ und gibt dann keine davon zurück (freigabeInGebrauch dort). Nur lesend. */
    @PluginMethod public void orte(PluginCall call) {
        com.getcapacitor.JSArray orte = new com.getcapacitor.JSArray(); java.util.LinkedHashSet<String> alle = alleOrte();
        orteMelden(alle);
        for (String o : alle) orte.put(o);
        call.resolve(new JSObject().put("orte", orte));
    }
    private java.util.LinkedHashSet<String> alleOrte() {
        java.util.LinkedHashSet<String> alle = new java.util.LinkedHashSet<>();
        String uri = prefs().getString("uri", ""); if (!uri.isEmpty()) alle.add(uri);
        try { for (android.content.UriPermission p : getContext().getContentResolver().getPersistedUriPermissions()) alle.add(p.getUri().toString()); } catch (Exception e) { /* dann nur der Tresor */ }
        return alle;
    }
    /** Abgleich FA #10 (Klaus 09.12.2026; wie Familienakte 2.28.106 FamilienakteTresorPlugin.orte): die Akte trägt ihre Orte selbst in
     *  FremdeOrte ein – beim Start, nach Verbinden/Entsperren und bei jeder Abfrage. Vorher geschah das nur über „akte-hallo“, also erst,
     *  nachdem Private Brain einmal im Rahmen lief; bis dahin hätte eine abgewiesene Ordnerwahl dort den Tresor der Akte lösen können. */
    private void orteMelden(java.util.Collection<String> alle) {
        try { de.familyprojekt.privatebrain.pro.FremdeOrte.melden(getContext(), "private-akte", alle); } catch (Exception e) { /* Anzeige und Tresor gehen trotzdem */ }
    }
    @Override public void load() { super.load(); worker.execute(() -> orteMelden(alleOrte())); }

    /** Einmal aus einem anderen Tresor holen (24.12.2026: die Familienakte hatte 557 Briefe in einen zweiten Tresor auf derselben SD-Karte gelegt). Die feste Verbindung bleibt unberührt: es wird nichts gemerkt,
     *  keine dauerhafte Freigabe genommen und keine zurückgegeben; gelesen und quittiert wird nur, bis `einmalSchliessen` kommt oder die App endet. */
    @PluginMethod public void einmalOeffnen(PluginCall call) {
        Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT_TREE).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION);
        Uri anfang = anfang(); if (anfang != null) i.putExtra(DocumentsContract.EXTRA_INITIAL_URI, anfang);
        startActivityForResult(call, i, "einmalGewaehlt");
    }
    /** Die Ordnerauswahl beginnt auf dem Datenträger des eigenen Tresors; kennt Android ihn nicht mehr, beginnt sie wie sonst. */
    private Uri anfang() {
        try { Uri u = Uri.parse(prefs().getString("uri", "")); String tree = DocumentsContract.getTreeDocumentId(u); int p = tree.indexOf(':');
            return p > 0 ? DocumentsContract.buildDocumentUri(u.getAuthority(), tree.substring(0, p + 1)) : null; } catch (Exception e) { return null; }
    }
    @ActivityCallback private void einmalGewaehlt(PluginCall call, ActivityResult result) {
        if (call == null) return;
        Intent data = result.getData();
        if (result.getResultCode() != Activity.RESULT_OK || data == null || data.getData() == null) { call.reject("Abgebrochen", "PA_TRESOR_ABGEBROCHEN"); return; }
        Uri baum = data.getData();
        worker.execute(() -> {
            try {
                String gewaehlt = ortName(baum.toString()), letzter = gewaehlt.substring(gewaehlt.lastIndexOf('/') + 1);
                AndererTresor f = AndererTresor.finden(new SafAblage(getContext().getContentResolver(), baum), letzter, prefs().getString("id", ""));
                if (!f.grund.isEmpty()) { call.reject("Kein anderer Tresor", "PA_ANDERER_" + f.grund, new JSObject().put("ordner", letzter).put("namen", new com.getcapacitor.JSArray(f.namen))); return; }
                String ort = gewaehlt + (f.pfad.isEmpty() ? "" : "/" + f.pfad);
                passwort(call, "Passwort für " + ort, geheim -> {
                    EingangAblage s = new EingangAblage(f.ablage); TresorOrdner t = TresorBefund.oeffnen(s, CharBuffer.wrap(geheim));
                    einmalZu(); einmal = t; einmalLeser = new EingangLeser(t, s);
                    call.resolve(mit(new JSObject().put("status", "offen").put("ort", ort).put("kennung", f.kennung), t));
                });
            } catch (Exception e) { call.reject("Der Ordner ließ sich nicht lesen.", code(e)); }
        });
    }
    @PluginMethod public void einmalSchliessen(PluginCall call) { worker.execute(() -> { einmalZu(); call.resolve(); }); }
    private void einmalZu() { einmalLeser = null; if (einmal != null) { try { einmal.close(); } catch (Exception ignored) { } einmal = null; } }

    @PluginMethod public void entsperren(PluginCall call) { dialog(call, prefs().getString("uri", ""), prefs().getString("pfad", "")); }

    private void dialog(PluginCall call, String uri, String pfad) {
        passwort(call, "Pro-Tresor entsperren", geheim -> {
            Ablage a = ablage(uri, pfad);
            EingangAblage s = new EingangAblage(a);
            TresorOrdner t = TresorBefund.oeffnen(s, CharBuffer.wrap(geheim));
            String ort = ortName(uri) + (pfad.isEmpty() ? "" : "/" + pfad);
            if (!prefs().edit().putString("uri", uri).putString("pfad", pfad).putString("id", TresorOrdner.kennung(a)).putString("ort", ort).commit()) { t.close(); throw new IOException("PA_TRESOR_ORT_NICHT_GESPEICHERT"); }
            schliessen(); offen = t; orteMelden(alleOrte()); sicht = s;
            call.resolve(mit(new JSObject().put("status", "offen").put("ort", ort), t));
        });
    }
    private interface MitPasswort { void tun(char[] geheim) throws Exception; }
    /** Passwort nur im Android-Dialog; nach dem Öffnen wird es überschrieben. */
    private void passwort(PluginCall call, String titel, MitPasswort danach) { passwort(call, titel, null, danach); }
    private void passwort(PluginCall call, String titel, String hinweis, MitPasswort danach) {
        getActivity().runOnUiThread(() -> {
            EditText feld = new EditText(getContext());
            feld.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_PASSWORD);
            feld.setSaveEnabled(false);
            new AlertDialog.Builder(getActivity()).setTitle(titel).setMessage(hinweis).setView(feld)
                .setNegativeButton("Abbrechen", (d, w) -> { feld.setText(""); call.reject("Abgebrochen", "PA_TRESOR_ABGEBROCHEN"); })
                .setOnCancelListener(d -> { feld.setText(""); call.reject("Abgebrochen", "PA_TRESOR_ABGEBROCHEN"); })
                .setPositiveButton("Entsperren", (d, w) -> {
                    char[] geheim = new char[feld.length()];
                    feld.getText().getChars(0, feld.length(), geheim, 0); feld.setText("");
                    worker.execute(() -> {
                        try { danach.tun(geheim); }
                        catch (Exception e) { String nochmal = TresorBefund.nochmal(e); if (nochmal != null) passwort(call, titel, nochmal, danach); else call.reject("Nicht entsperrt.", code(e)); }
                        finally { Arrays.fill(geheim, '\0'); }
                    });
                }).show();
        });
    }

    /** Offene Übergaben im eigenen Eingangsfach (eingang-private-akte): Kennung und geprüfter Vertrag, nie der Inhalt. 0.9.69: dazu, was schon übernommen ist (je Übergabe) und welches Verzeichnis
     *  sich nicht lesen lässt; `nochmal` = Bezug einer schon übernommenen Übergabe, die noch einmal mitkommen soll. */
    @PluginMethod public void eingang(PluginCall call) {
        worker.execute(() -> {
            try {
                EingangLeser.Lage l = leser(call).lage(call.getString("nochmal"));
                call.resolve(mit(new JSObject().put("items", liste(l.offen)).put("uebernommen", liste(l.uebernommen)).put("beschaedigt", liste(l.beschaedigt)).put("fachDa", l.fachDa), tresor(call)));
            } catch (Exception e) { call.reject("Eingang nicht lesbar.", code(e)); }
        });
    }
    private static com.getcapacitor.JSArray liste(java.util.List<java.util.Map<String, Object>> l) { com.getcapacitor.JSArray a = new com.getcapacitor.JSArray(); for (java.util.Map<String, Object> m : l) a.put(new org.json.JSONObject(m)); return a; }
    @PluginMethod public void lesen(PluginCall call) {
        String id = call.getString("entryId");
        worker.execute(() -> {
            try {
                call.resolve(mit(new JSObject().put("data", Base64.encodeToString(leser(call).lesen(id), Base64.NO_WRAP)), tresor(call)));
            } catch (Exception e) { call.reject("Übergabe nicht lesbar.", code(e)); }
        });
    }
    /** Erst nach der dauerhaften Ablage in der Akte: Marke „übernommen“ setzen (Prüfsumme muss passen). */
    @PluginMethod public void quittieren(PluginCall call) {
        String id = call.getString("entryId"), summe = call.getString("sha256");
        worker.execute(() -> {
            try { leser(call).quittieren(id, summe); call.resolve(mit(new JSObject(), tresor(call))); }
            catch (Exception e) { call.reject("Nicht quittiert.", code(e)); }
        });
    }
    /** Steuermappe an BookLedgerPro (08.12.2026, Abgleich Familienakte Bausitzung D): eine Datei in das Übergabefach „Eingang-BookLedgerPro“.
     *  Runde 2.28.125: dazu das Organizer-Ziel „Familienakte“ (Fach „Eingang-Familienakte“, Spiegelbild zu FA #423). 0.9.57: dazu „Private Brain Pro“ (Fach „Eingang-Private-Brain“). Nur diese drei Ziele; Vertrag und Prüfsumme setzt der Tresor-Kern des Klons (Quelle = diese App). Gleiche Kennung und gleicher Inhalt = dieselbe Übergabe. */
    @PluginMethod public void senden(PluginCall call) {
        String ziel = call.getString("ziel", ""), id = call.getString("transferId"), dok = call.getString("documentId"), bezug = call.getString("bezug"),
            name = call.getString("name"), mime = call.getString("mime", "application/octet-stream"), data = call.getString("data");
        worker.execute(() -> {
            try {
                if (offen == null) throw new IOException("PA_TRESOR_GESPERRT");
                if (!Fach.BOOKLEDGER_APP.equals(ziel) && !Fach.FAMILIENAKTE_APP.equals(ziel) && !Fach.PRIVATE_BRAIN_APP.equals(ziel)) throw new IOException("PA_TRESOR_ZIEL_NICHT_ERLAUBT");
                if (data == null || data.length() > 28_000_000) throw new IOException("TRESOR_UEBERGABE_ZU_GROSS");
                byte[] bytes = Base64.decode(data, Base64.DEFAULT);
                de.familyprojekt.tresor.Eintrag e = new Uebergaben(offen).senden(ziel, id, dok, bezug, name, mime, new java.io.ByteArrayInputStream(bytes));
                call.resolve(mit(new JSObject().put("entryId", e.id).put("sha256", e.sha256).put("size", e.groesse).put("stand", "weitergegeben"), offen));
            } catch (Exception e) { call.reject("Nicht weitergegeben.", code(e)); }
        });
    }
    /** Dateien, die im Tresor liegen, aber in keinem Inhaltsverzeichnis stehen (nur Kennung, Fach, Größe). Nur auf einen Tipp; ändert nichts. */
    @PluginMethod public void ohneEintrag(PluginCall call) {
        worker.execute(() -> {
            try { TresorOrdner t = tresor(call); call.resolve(mit(new JSObject().put("items", liste(TresorBefund.ohneEintrag(t))), t)); }
            catch (Exception e) { call.reject("Nicht nachgesehen.", code(e)); }
        });
    }
    @PluginMethod public void sperren(PluginCall call) { worker.execute(() -> { einmalZu(); schliessen(); call.resolve(); }); }
    private void schliessen() { eingang = null; if (offen != null) { try { offen.close(); } catch (Exception ignored) { } offen = null; } sicht = null; }
}

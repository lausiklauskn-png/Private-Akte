package de.familyprojekt.dateiorganizer;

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
import de.familyprojekt.tresor.Eintrag;
import de.familyprojekt.tresor.Fach;
import de.familyprojekt.tresor.Hauptordner;
import de.familyprojekt.tresor.SafAblage;
import de.familyprojekt.tresor.TresorOrdner;
import de.familyprojekt.tresor.UnterAblage;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import com.getcapacitor.JSArray;
import java.nio.CharBuffer;
import java.util.Arrays;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * Direkter Weg an Familienakte Pro und Private Akte Pro (Klaus 30.11.2026): der Organizer legt Dateien und Sortierung als Übergaben in
 * deren Eingangsfach im gemeinsamen Pro-Tresor (Paket de.familyprojekt.tresor, byte-gleich aus Workflow PDF Pro). Er hat kein eigenes
 * Fach, schreibt nirgends sonst und legt nie einen Tresor an. Passwort nur im Android-Dialog; gemerkt werden Ort und Kennung, nie das Passwort.
 */
@CapacitorPlugin(name = "DoTresor")
public final class DoTresorPlugin extends Plugin {
    private final ExecutorService worker = Executors.newSingleThreadExecutor();
    private final TresorAnschluss anschluss = new TresorAnschluss(); // nur im worker benutzen (ein Thread)
    private SharedPreferences prefs() { return getContext().getSharedPreferences("datei-organizer-pro-tresor", 0); }

    private String ortName(String uri) {
        try {
            String tree = DocumentsContract.getTreeDocumentId(Uri.parse(uri));
            if (tree.contains(":")) { String[] t = tree.split(":", 2); return ("primary".equals(t[0]) ? "Gerät" : "SD/USB") + "/" + t[1]; }
        } catch (Exception ignored) { }
        return "gewählter Ordner";
    }
    /** Letzter Teil des gewählten Ordners („Tresorordner“, „Familienakte“ …), damit ein Ordner im Tresor erkannt wird. */
    private static String ordnerName(Uri baum) {
        try { String t = DocumentsContract.getTreeDocumentId(baum); String p = t.contains(":") ? t.split(":", 2)[1] : t; return p.substring(p.lastIndexOf('/') + 1); }
        catch (Exception e) { return ""; }
    }
    private Ablage ablage(String uri, String pfad) throws IOException {
        if (uri == null || uri.isEmpty()) throw new IOException("DO_TRESOR_NICHT_VERBUNDEN");
        Uri baum = Uri.parse(uri);
        boolean erlaubt = getContext().getContentResolver().getPersistedUriPermissions().stream()
            .anyMatch(p -> p.getUri().equals(baum) && p.isReadPermission() && p.isWritePermission());
        if (!erlaubt) throw new IOException("DO_TRESOR_FREIGABE_FEHLT");
        SafAblage s = new SafAblage(getContext().getContentResolver(), baum);
        return pfad == null || pfad.isEmpty() ? s : new UnterAblage(s, pfad);
    }
    private static String code(Exception e) { String c = e.getMessage(); return c != null && c.matches("[A-Z0-9_]+") ? c : "DO_TRESOR_NICHT_ERREICHBAR"; }

    /** 0.4.63: jede Antwort aus dem worker, auch eine Ablehnung, trägt die Hinweise zu unlesbaren Inhaltsverzeichnissen (src/tresor-befund.tsx zeigt sie). */
    private JSObject mitHinweisen(JSObject r) {
        JSArray liste = new JSArray();
        for (Map<String, Object> h : anschluss.hinweise()) { JSObject o = new JSObject(); for (Map.Entry<String, Object> e : h.entrySet()) o.put(e.getKey(), e.getValue()); liste.put(o); }
        return r.put("tresorOffen", anschluss.istOffen()).put("tresorHinweise", liste);
    }
    private void ja(PluginCall call, JSObject r) { call.resolve(mitHinweisen(r)); }
    private void nein(PluginCall call, String text, Exception e) { call.reject(text, code(e), mitHinweisen(new JSObject())); }

    @PluginMethod public void zustand(PluginCall call) {
        worker.execute(() -> {
            String uri = prefs().getString("uri", "");
            if (uri.isEmpty()) { ja(call, new JSObject().put("status", "getrennt")); return; }
            JSObject r = new JSObject().put("ort", prefs().getString("ort", ""));
            try {
                Ablage a = ablage(uri, prefs().getString("pfad", ""));
                if (!prefs().getString("id", "").equals(TresorOrdner.kennung(a))) throw new IOException("DO_TRESOR_FREMDE_KENNUNG");
                ja(call, r.put("status", anschluss.istOffen() ? "offen" : "gesperrt"));
            } catch (Exception e) { anschluss.schliessen(); ja(call, r.put("status", "nicht_erreichbar").put("code", code(e))); }
        });
    }

    /** Hinweis vor der Ordnerwahl (Klaus 03.12.2026: „weiß jetzt wirklich nicht, wo soll ich das reinspeichern“). */
    static final String VERBINDEN_TITEL = "Pro-Tresor verbinden (nur einmal)";
    static final String VERBINDEN_TEXT = "Gleich öffnet sich die Ordnerwahl von Android.\n\n"
        + "Wähle den Ordner deines Pro-Tresors – den Ordner, in dem „Tresorordner“ und die Ordner der Apps liegen (meist „Family-Projekt…“ auf der SD-Karte) – "
        + "und tippe unten „Diesen Ordner verwenden“.\n\n"
        + "Du kannst auch die ganze SD-Karte wählen: der Organizer sucht den Tresor darin selbst. "
        + "Danach geht jede Übergabe ohne diese Wahl, nur mit dem Passwort des Tresors.";
    @PluginMethod public void verbinden(PluginCall call) {
        getActivity().runOnUiThread(() -> new AlertDialog.Builder(getActivity()).setTitle(VERBINDEN_TITEL).setMessage(VERBINDEN_TEXT)
            .setNegativeButton("Abbrechen", (d, w) -> call.reject("Abgebrochen", "DO_TRESOR_ABGEBROCHEN"))
            .setOnCancelListener(d -> call.reject("Abgebrochen", "DO_TRESOR_ABGEBROCHEN"))
            .setPositiveButton("Ordner wählen", (d, w) -> {
                Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT_TREE).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION);
                startActivityForResult(call, i, "gewaehlt");
            }).show());
    }
    @ActivityCallback private void gewaehlt(PluginCall call, ActivityResult result) {
        if (call == null) return;
        Intent data = result.getData();
        if (result.getResultCode() != Activity.RESULT_OK || data == null || data.getData() == null) { call.reject("Abgebrochen", "DO_TRESOR_ABGEBROCHEN"); return; }
        String uri = data.getData().toString();
        try { getContext().getContentResolver().takePersistableUriPermission(data.getData(), Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION); }
        catch (Exception e) { call.reject("Keine Freigabe", "DO_TRESOR_FREIGABE_FEHLT"); return; }
        worker.execute(() -> {
            try {
                // Den gemeinsamen Tresor am Inhalt finden (der Ordner selbst oder ein Ordner darin); nie einen neuen anlegen.
                Hauptordner.Ergebnis e = Hauptordner.suchen(ablage(uri, ""), ordnerName(data.getData()));
                if (Hauptordner.UNTERORDNER.equals(e.art)) throw new IOException("DO_TRESOR_UNTERORDNER");
                if (Hauptordner.MEHRERE.equals(e.art)) throw new IOException("DO_TRESOR_MEHRERE");
                if (!e.gefunden()) throw new IOException("DO_TRESOR_KEINER_GEFUNDEN");
                dialog(call, uri, e.pfad, null);
            } catch (Exception e) { nein(call, "Hier liegt kein Pro-Tresor.", e); }
        });
    }
    @PluginMethod public void entsperren(PluginCall call) { dialog(call, prefs().getString("uri", ""), prefs().getString("pfad", ""), null); }

    /** Passwort-Dialog; nach einem falschen Passwort kommt er mit {@code nochEinmal} wieder, statt die Übergabe abzubrechen (0.4.63). */
    private void dialog(PluginCall call, String uri, String pfad, String nochEinmal) {
        getActivity().runOnUiThread(() -> {
            EditText feld = new EditText(getContext());
            feld.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_PASSWORD);
            feld.setSaveEnabled(false);
            new AlertDialog.Builder(getActivity()).setTitle("Pro-Tresor entsperren").setMessage(nochEinmal).setView(feld)
                .setNegativeButton("Abbrechen", (d, w) -> { feld.setText(""); call.reject("Abgebrochen", "DO_TRESOR_ABGEBROCHEN"); })
                .setOnCancelListener(d -> { feld.setText(""); call.reject("Abgebrochen", "DO_TRESOR_ABGEBROCHEN"); })
                .setPositiveButton("Entsperren", (d, w) -> {
                    char[] geheim = new char[feld.length()];
                    feld.getText().getChars(0, feld.length(), geheim, 0); feld.setText("");
                    worker.execute(() -> {
                        try {
                            Ablage a = ablage(uri, pfad);
                            TresorOrdner t = TresorAnschluss.oeffnen(a, CharBuffer.wrap(geheim));
                            String ort = ortName(uri) + (pfad.isEmpty() ? "" : "/" + pfad);
                            if (!prefs().edit().putString("uri", uri).putString("pfad", pfad).putString("id", TresorOrdner.kennung(a)).putString("ort", ort).commit()) { t.close(); throw new IOException("DO_TRESOR_ORT_NICHT_GESPEICHERT"); }
                            anschluss.uebernehmen(t);
                            ja(call, new JSObject().put("status", "offen").put("ort", ort));
                        } catch (Exception e) {
                            String neu = TresorAnschluss.nochEinmal(e);
                            if (neu != null) dialog(call, uri, pfad, neu); else nein(call, "Nicht entsperrt.", e);
                        }
                        finally { Arrays.fill(geheim, '\0'); }
                    });
                }).show();
        });
    }

    /** Eine Datei als Übergabe in das Eingangsfach von „familienakte“, „private-akte“ oder „private-brain“ (0.4.50; höchstens 20 MiB). Wiederholbar über die Kennung. */
    @PluginMethod public void senden(PluginCall call) {
        String ziel = call.getString("ziel", ""), id = call.getString("id"), dok = call.getString("dokumentId"), name = call.getString("name"), mime = call.getString("mime", "application/octet-stream"), data = call.getString("data");
        if (!Fach.FAMILIENAKTE_APP.equals(ziel) && !Fach.PRIVATE_AKTE_APP.equals(ziel) && !Fach.PRIVATE_BRAIN_APP.equals(ziel)) { call.reject("Unbekanntes Ziel", "DO_TRESOR_ZIEL"); return; }
        worker.execute(() -> {
            try {
                byte[] bytes = Base64.decode(data == null ? "" : data, Base64.DEFAULT);
                Eintrag e = anschluss.senden(ziel, id, dok, name, mime, bytes);
                ja(call, new JSObject().put("entryId", e.id));
            } catch (Exception e) { nein(call, "Übergabe nicht abgelegt.", e); }
        });
    }
    /**
     * Fingerabdruck-Liste der Familienakte lesen (Plan Private Akte 03.12.2026, S2): nur Einträge namens LISTE im Fach „familienakte“,
     * von der Familienakte geschrieben (eine je Gerät), nie die Akte selbst. Gesperrt oder kein Fach: leere Liste mit Zustand, kein Dialog.
     */
    static final String LISTE = "fingerabdruecke-familienakte.json";
    static final long LISTE_MAX = 16L * 1024 * 1024;
    @PluginMethod public void fingerabdruecke(PluginCall call) {
        worker.execute(() -> {
            JSArray texte = new JSArray();
            if (!anschluss.istOffen()) { ja(call, new JSObject().put("status", "gesperrt").put("listen", texte)); return; }
            try {
                TresorOrdner offen = anschluss.tresor();
                for (Eintrag e : offen.verzeichnis(Fach.FAMILIENAKTE.slug)) {
                    if (!LISTE.equals(e.name) || !Fach.FAMILIENAKTE_APP.equals(e.schreiber) || e.groesse > LISTE_MAX || texte.length() >= 8) continue;
                    try (InputStream in = offen.oeffnen(Fach.FAMILIENAKTE.slug, e)) {
                        byte[] b = new byte[(int) LISTE_MAX + 1]; int n = 0, r;
                        while (n < b.length && (r = in.read(b, n, b.length - n)) > 0) n += r;
                        if (n <= LISTE_MAX) texte.put(new String(b, 0, n, StandardCharsets.UTF_8));
                    } catch (IOException kaputt) { /* ein unlesbarer Eintrag (andere Verschlüsselung, beschädigt) – die übrigen Geräte zählen */ }
                }
                ja(call, new JSObject().put("status", "offen").put("listen", texte));
            } catch (Exception e) { nein(call, "Liste der Akte nicht lesbar.", e); }
        });
    }
    @PluginMethod public void sperren(PluginCall call) { worker.execute(() -> { anschluss.schliessen(); ja(call, new JSObject()); }); }
}

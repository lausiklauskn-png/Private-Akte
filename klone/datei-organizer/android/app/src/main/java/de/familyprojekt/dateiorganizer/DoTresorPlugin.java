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
import de.familyprojekt.tresor.Uebergaben;
import de.familyprojekt.tresor.UnterAblage;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.nio.CharBuffer;
import java.util.Arrays;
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
    private TresorOrdner offen;
    private SharedPreferences prefs() { return getContext().getSharedPreferences("datei-organizer-pro-tresor", 0); }

    private String ortName(String uri) {
        try {
            String tree = DocumentsContract.getTreeDocumentId(Uri.parse(uri));
            if (tree.contains(":")) { String[] t = tree.split(":", 2); return ("primary".equals(t[0]) ? "Gerät" : "SD/USB") + "/" + t[1]; }
        } catch (Exception ignored) { }
        return "gewählter Ordner";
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

    @PluginMethod public void zustand(PluginCall call) {
        worker.execute(() -> {
            String uri = prefs().getString("uri", "");
            if (uri.isEmpty()) { call.resolve(new JSObject().put("status", "getrennt")); return; }
            JSObject r = new JSObject().put("ort", prefs().getString("ort", ""));
            try {
                Ablage a = ablage(uri, prefs().getString("pfad", ""));
                if (!prefs().getString("id", "").equals(TresorOrdner.kennung(a))) throw new IOException("DO_TRESOR_FREMDE_KENNUNG");
                call.resolve(r.put("status", offen == null ? "gesperrt" : "offen"));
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
        if (result.getResultCode() != Activity.RESULT_OK || data == null || data.getData() == null) { call.reject("Abgebrochen", "DO_TRESOR_ABGEBROCHEN"); return; }
        String uri = data.getData().toString();
        try { getContext().getContentResolver().takePersistableUriPermission(data.getData(), Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION); }
        catch (Exception e) { call.reject("Keine Freigabe", "DO_TRESOR_FREIGABE_FEHLT"); return; }
        worker.execute(() -> {
            try {
                // Den gemeinsamen Tresor am Inhalt finden (der Ordner selbst oder ein Ordner darin); nie einen neuen anlegen.
                Hauptordner.Ergebnis e = Hauptordner.suchen(ablage(uri, ""), "");
                if (!e.gefunden()) throw new IOException("DO_TRESOR_KEINER_GEFUNDEN");
                dialog(call, uri, e.pfad);
            } catch (Exception e) { call.reject("Hier liegt kein Pro-Tresor.", code(e)); }
        });
    }
    @PluginMethod public void entsperren(PluginCall call) { dialog(call, prefs().getString("uri", ""), prefs().getString("pfad", "")); }

    private void dialog(PluginCall call, String uri, String pfad) {
        getActivity().runOnUiThread(() -> {
            EditText feld = new EditText(getContext());
            feld.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_PASSWORD);
            feld.setSaveEnabled(false);
            new AlertDialog.Builder(getActivity()).setTitle("Pro-Tresor entsperren").setView(feld)
                .setNegativeButton("Abbrechen", (d, w) -> { feld.setText(""); call.reject("Abgebrochen", "DO_TRESOR_ABGEBROCHEN"); })
                .setOnCancelListener(d -> { feld.setText(""); call.reject("Abgebrochen", "DO_TRESOR_ABGEBROCHEN"); })
                .setPositiveButton("Entsperren", (d, w) -> {
                    char[] geheim = new char[feld.length()];
                    feld.getText().getChars(0, feld.length(), geheim, 0); feld.setText("");
                    worker.execute(() -> {
                        try {
                            Ablage a = ablage(uri, pfad);
                            TresorOrdner t = TresorOrdner.oeffnen(a, Fach.DATEI_ORGANIZER_APP, CharBuffer.wrap(geheim));
                            String ort = ortName(uri) + (pfad.isEmpty() ? "" : "/" + pfad);
                            if (!prefs().edit().putString("uri", uri).putString("pfad", pfad).putString("id", TresorOrdner.kennung(a)).putString("ort", ort).commit()) { t.close(); throw new IOException("DO_TRESOR_ORT_NICHT_GESPEICHERT"); }
                            schliessen(); offen = t;
                            call.resolve(new JSObject().put("status", "offen").put("ort", ort));
                        } catch (Exception e) { call.reject("Nicht entsperrt.", code(e)); }
                        finally { Arrays.fill(geheim, '\0'); }
                    });
                }).show();
        });
    }

    /** Eine Datei als Übergabe in das Eingangsfach von „familienakte“ oder „private-akte“ (höchstens 20 MiB). Wiederholbar über die Kennung. */
    @PluginMethod public void senden(PluginCall call) {
        String ziel = call.getString("ziel", ""), id = call.getString("id"), dok = call.getString("dokumentId"), name = call.getString("name"), mime = call.getString("mime", "application/octet-stream"), data = call.getString("data");
        if (!Fach.FAMILIENAKTE_APP.equals(ziel) && !Fach.PRIVATE_AKTE_APP.equals(ziel)) { call.reject("Unbekanntes Ziel", "DO_TRESOR_ZIEL"); return; }
        worker.execute(() -> {
            try {
                if (offen == null) throw new IOException("DO_TRESOR_GESPERRT");
                byte[] bytes = Base64.decode(data == null ? "" : data, Base64.DEFAULT);
                Eintrag e = new Uebergaben(offen).senden(ziel, id, dok, null, name, mime, new ByteArrayInputStream(bytes));
                call.resolve(new JSObject().put("entryId", e.id));
            } catch (Exception e) { call.reject("Übergabe nicht abgelegt.", code(e)); }
        });
    }
    @PluginMethod public void sperren(PluginCall call) { worker.execute(() -> { schliessen(); call.resolve(); }); }
    private void schliessen() { if (offen != null) { try { offen.close(); } catch (Exception ignored) { } offen = null; } }
}

package de.familyprojekt.dateiorganizer;

import android.content.Context;
import android.content.SharedPreferences;
import android.net.Uri;
import android.provider.DocumentsContract;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;

/**
 * Wer in der App welche Android-Ordnerfreigabe benutzt (Ein Arbeitsplatz, Klaus 03.12.2026). Android hält je Adresse nur EINE dauerhafte
 * Freigabe für die ganze App: gibt ein Teil sie zurück (releasePersistableUriPermission), verliert jeder andere Teil mit derselben Adresse
 * den Zugriff. Das war der Fehler in Private Brain Pro 1.0.67 (dort `freigabeInGebrauch`, PR #194). Darum fragt jede Stelle, die zurückgibt,
 * vorher hier nach: Arbeitsordner, Ort des Auto-Backups, gemerkte Ordner (DoOrdnerPlugin), Pro-Tresor (DoTresorPlugin), Modellablage.
 */
final class Freigaben {
    private Freigaben() { }
    /** Wer gerade zurückgibt – dessen eigener Eintrag zählt nicht als „in Gebrauch“. */
    static final String MERKLISTE = "merkliste", MODELLABLAGE = "modellablage";

    /** true = ein anderer Teil der App braucht die Freigabe dieser Adresse noch; dann nicht zurückgeben. */
    static boolean inGebrauch(Context c, String uri, String ausser) {
        if (uri == null || uri.isEmpty()) return false;
        SharedPreferences o = c.getSharedPreferences("do_ordner_v1", Context.MODE_PRIVATE);
        if (uri.equals(o.getString("fest_uri", null)) || uri.equals(o.getString("sicherung_uri", null))) return true;
        if (uri.equals(c.getSharedPreferences("datei-organizer-pro-tresor", 0).getString("uri", null))) return true;
        if (!MODELLABLAGE.equals(ausser) && uri.equals(c.getSharedPreferences("modellablage", Context.MODE_PRIVATE).getString("baum", null))) return true;
        if (!MERKLISTE.equals(ausser)) for (String id : OrdnerMerkliste.trennen(o.getString("liste", ""))) if (uri.equals(o.getString("uri_" + id, null))) return true;
        return false;
    }

    /** Datenträger einer Ordner-Adresse als kurze Kennung (SD-Karte, Gerätespeicher, USB …), nie der Pfad: gleich = derselbe Datenträger. */
    static String datentraeger(Uri baum) {
        try {
            String t = DocumentsContract.getTreeDocumentId(baum);
            String vol = baum.getAuthority() + "|" + (t.contains(":") ? t.substring(0, t.indexOf(':')) : t);
            byte[] h = MessageDigest.getInstance("SHA-256").digest(vol.getBytes(StandardCharsets.UTF_8));
            return NativeUtil.hex(h).substring(0, 16);
        } catch (Exception unbekannt) { return ""; }
    }
}

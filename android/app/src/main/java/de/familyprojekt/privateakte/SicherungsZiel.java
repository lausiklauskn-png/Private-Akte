package de.familyprojekt.privateakte;

import android.content.Context;
import android.content.UriPermission;
import android.database.Cursor;
import android.net.Uri;
import android.os.Environment;
import android.os.storage.StorageManager;
import android.os.storage.StorageVolume;
import android.provider.DocumentsContract;

/**
 * Ist das Ziel der Sicherung da (0.9.70)? Am Tablet kam erst nach fünf Minuten „nicht eingesteckt“, und es war nicht zu sehen, ob der Datenträger fehlt, nur der Ordner oder die
 * Erlaubnis. Vor dem Sichern wird darum nachgesehen; jede Antwort hat in der Akte ihren eigenen nächsten Schritt.
 */
final class SicherungsZiel {
    static final String DA = "da", SPEICHER_FEHLT = "speicher_fehlt", FREIGABE_FEHLT = "freigabe_fehlt", ORDNER_FEHLT = "ordner_fehlt";
    private static final String SPEICHER = "com.android.externalstorage.documents";
    private SicherungsZiel() { }

    /** Reihenfolge: steckt der Datenträger nicht, sagt Android über Freigabe und Ordner nichts Verlässliches; ohne Freigabe nichts über den Ordner. */
    static String stand(boolean eingesteckt, boolean freigabe, boolean lesbar) { return !eingesteckt ? SPEICHER_FEHLT : !freigabe ? FREIGABE_FEHLT : !lesbar ? ORDNER_FEHLT : DA; }

    static String pruefen(Context c, String adresse) {
        try {
            Uri baum = Uri.parse(adresse); String ordner = DocumentsContract.getTreeDocumentId(baum);
            return stand(eingesteckt(c, baum, ordner), freigabe(c, baum), lesbar(c, baum, ordner));
        } catch (Exception e) { return ""; } // keine Android-Adresse: die Akte urteilt dann wie bisher
    }
    private static boolean eingesteckt(Context c, Uri baum, String ordner) {
        int p = ordner.indexOf(':'); if (!SPEICHER.equals(baum.getAuthority()) || p <= 0) return true; // Ordner einer anderen App (z. B. Cloud): dort zählt nur, ob er lesbar ist
        String kennung = ordner.substring(0, p); if ("primary".equals(kennung) || "home".equals(kennung)) return true;
        for (StorageVolume v : c.getSystemService(StorageManager.class).getStorageVolumes()) if (kennung.equalsIgnoreCase(v.getUuid())) return Environment.MEDIA_MOUNTED.equals(v.getState());
        return false;
    }
    private static boolean freigabe(Context c, Uri baum) {
        for (UriPermission p : c.getContentResolver().getPersistedUriPermissions()) if (p.getUri().equals(baum) && p.isReadPermission() && p.isWritePermission()) return true;
        return false;
    }
    private static boolean lesbar(Context c, Uri baum, String ordner) {
        try (Cursor k = c.getContentResolver().query(DocumentsContract.buildDocumentUriUsingTree(baum, ordner), new String[] { DocumentsContract.Document.COLUMN_DOCUMENT_ID }, null, null, null)) { return k != null && k.moveToFirst(); }
        catch (Exception e) { return false; }
    }
}

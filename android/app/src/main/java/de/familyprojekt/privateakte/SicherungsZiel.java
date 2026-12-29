package de.familyprojekt.privateakte;

import android.content.Context;
import android.content.UriPermission;
import android.database.Cursor;
import android.net.Uri;
import android.os.Environment;
import android.os.storage.StorageManager;
import android.os.storage.StorageVolume;
import android.provider.DocumentsContract;
import java.io.File;
import java.util.ArrayList;
import java.util.Collection;
import java.util.List;
import java.util.Locale;

/**
 * Ist das Ziel der Sicherung da (0.9.70)? Am Tablet kam erst nach fünf Minuten „nicht eingesteckt“, und es war nicht zu sehen, ob der Datenträger fehlt, nur der Ordner oder die
 * Erlaubnis. Vor dem Sichern wird darum nachgesehen; jede Antwort hat in der Akte ihren eigenen nächsten Schritt.
 * 0.9.80 (Gerätefund 29.12.2026: die SSD steckte, die Akte sagte „nicht eingesteckt“): Android nennt USB-Datenträger in getStorageVolumes() oft nicht. Darum zählt zuerst, ob der Ordner lesbar ist.
 */
final class SicherungsZiel {
    static final String DA = "da", SPEICHER_FEHLT = "speicher_fehlt", FREIGABE_FEHLT = "freigabe_fehlt", ORDNER_FEHLT = "ordner_fehlt";
    private static final String SPEICHER = "com.android.externalstorage.documents";
    private SicherungsZiel() { }

    /** Lesbar und erlaubt: das Ziel ist da, egal was Androids Liste sagt. Sonst der Reihe nach: steckt nichts, sagt Android über Freigabe und Ordner nichts Verlässliches; ohne Freigabe nichts über den Ordner. */
    static String stand(boolean lesbar, boolean freigabe, boolean eingesteckt) { return lesbar ? (freigabe ? DA : FREIGABE_FEHLT) : !eingesteckt ? SPEICHER_FEHLT : !freigabe ? FREIGABE_FEHLT : ORDNER_FEHLT; }
    /** Kennt irgendjemand den Datenträger? `gemeldet`: eingehängte Datenträger aus Androids Liste; `storage`: Namen unter /storage, dort steht auch, was die Liste verschweigt (wie SicherungsOrt.weitereDatentraeger in Workflow PDF Pro). */
    static boolean bekannt(String kennung, Collection<String> gemeldet, String[] storage) {
        for (String g : gemeldet) if (kennung.equalsIgnoreCase(g)) return true;
        if (storage != null) for (String n : storage) if (kennung.equalsIgnoreCase(n)) return true;
        return false;
    }
    /** So heißt ein Datenträger ohne Namen, wie in der Familienakte (lib/datentraeger.ts): die Kennung unterscheidet zwei Platten. */
    static String ohneNamen(String kennung) { return "USB-Speicher (" + kennung.toUpperCase(Locale.ROOT) + ")"; }

    static String pruefen(Context c, String adresse) {
        try {
            Uri baum = Uri.parse(adresse); String ordner = DocumentsContract.getTreeDocumentId(baum);
            boolean lesbar = lesbar(c, baum, ordner);
            return stand(lesbar, freigabe(c, baum), lesbar || eingesteckt(c, baum, ordner));
        } catch (Exception e) { return ""; } // keine Android-Adresse: die Akte urteilt dann wie bisher
    }
    private static boolean eingesteckt(Context c, Uri baum, String ordner) {
        String kennung = kennung(baum, ordner); if (kennung.isEmpty()) return true; // Gerätespeicher oder Ordner einer anderen App (z. B. Cloud): dort zählt nur, ob er lesbar ist
        List<String> gemeldet = new ArrayList<>();
        try { for (StorageVolume v : c.getSystemService(StorageManager.class).getStorageVolumes())
            if (v.getUuid() != null && (Environment.MEDIA_MOUNTED.equals(v.getState()) || Environment.MEDIA_MOUNTED_READ_ONLY.equals(v.getState()))) gemeldet.add(v.getUuid()); } catch (RuntimeException e) { /* dann zählt /storage */ }
        return bekannt(kennung, gemeldet, STORAGE.list()) || new File(STORAGE, kennung).exists(); // manche Geräte zeigen den Inhalt von /storage nicht, den einzelnen Eintrag aber schon
    }
    static final File STORAGE = new File("/storage");
    /** Kennung des Datenträgers („0E59-8A6D“); leer beim Gerätespeicher und bei anderen Anbietern. */
    static String kennung(Uri baum, String ordner) {
        int p = ordner.indexOf(':'); if (p <= 0 || !SPEICHER.equals(baum.getAuthority())) return "";
        String k = ordner.substring(0, p); return "primary".equals(k) || "home".equals(k) || !k.matches("[0-9A-Za-z-]+") ? "" : k;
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

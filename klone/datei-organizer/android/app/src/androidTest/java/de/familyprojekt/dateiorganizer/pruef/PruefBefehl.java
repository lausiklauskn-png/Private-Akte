package de.familyprojekt.dateiorganizer.pruef;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.provider.DocumentsContract;
import java.io.File;
import java.io.RandomAccessFile;
import java.util.Arrays;

/** Befehle aus dem Lauf an den Prüf-Speicher (am broadcast): „neu“ leert ihn und gibt den Ordner „karte“ dauerhaft frei, „halb“ kürzt den neuesten Stand. */
public class PruefBefehl extends BroadcastReceiver {
    @Override public void onReceive(Context c, Intent i) {
        try {
            String was = i.getStringExtra("was"), pfad = i.getStringExtra("pfad");
            File w = PruefSpeicher.wurzel(c);
            if ("neu".equals(was)) {
                leeren(w); if (!new File(w, "karte").mkdirs()) throw new IllegalStateException("Ordner");
                Uri baum = DocumentsContract.buildTreeDocumentUri(c.getPackageName() + ".speicher", "karte");
                c.grantUriPermission(i.getStringExtra("app"), baum, Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION | Intent.FLAG_GRANT_PREFIX_URI_PERMISSION);
                setResultData("fertig");
            } else {
                String[] n = new File(w, pfad).list((d, x) -> x.startsWith("v-")); Arrays.sort(n);
                try (RandomAccessFile r = new RandomAccessFile(new File(w, pfad + "/" + n[n.length - 1]), "rw")) { r.setLength(r.length() / 2); }
                setResultData("fertig");
            }
        } catch (Exception e) { setResultData("Fehler " + e); }
    }
    private static void leeren(File f) { File[] k = f.listFiles(); if (k != null) for (File x : k) leeren(x); f.delete(); }
}

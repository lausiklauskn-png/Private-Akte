package de.familyprojekt.familienakte;

import android.content.Context;
import java.io.File;
import java.util.concurrent.atomic.AtomicBoolean;

/**
 * Hülle der Privaten Akte (0.9.88), nicht Teil des Klons: ruft den Aufräumer der Familienakte ({@link Zwischenkopien}, nur in diesem Paket sichtbar) einmal je Start neben dem Hauptfaden auf. Kamerafotos (Bons, Scans, das Foto
 * eines QR-Codes) und Kopien zum Teilen blieben bis 0.9.87 für immer lesbar im Ordner der App liegen. Entfernt wird nur, was älter als ein Tag ist; was die App braucht, steht dann längst in ihrer eigenen Ablage.
 */
public final class AkteZwischenkopien {
    private AkteZwischenkopien() { }
    private static final AtomicBoolean geraeumt = new AtomicBoolean();
    public static void raeumen(Context c) {
        if (!geraeumt.compareAndSet(false, true)) return;
        File cache = c.getCacheDir(), bilder = c.getExternalFilesDir(android.os.Environment.DIRECTORY_PICTURES);
        new Thread(() -> {
            try { lauf(cache, bilder, System.currentTimeMillis()); } catch (RuntimeException egal) { /* Aufräumen hält den Start nie auf */ }
        }, "zwischenkopien").start();
    }
    static int lauf(File cache, File bilder, long jetzt) { return Zwischenkopien.zwischenspeicher(cache, jetzt) + Zwischenkopien.raeumen(bilder, Zwischenkopien.KAMERA, false, jetzt); }
}

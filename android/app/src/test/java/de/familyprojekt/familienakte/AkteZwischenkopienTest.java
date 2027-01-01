package de.familyprojekt.familienakte;

import static org.junit.Assert.*;
import java.io.File;
import java.nio.file.Files;
import org.junit.Test;

/** Kamerafotos und Kopien zum Teilen verschwinden nach einem Tag, alles andere bleibt (0.9.88). */
public class AkteZwischenkopienTest {
    private static File datei(File ordner, String name, long alter) throws Exception { ordner.mkdirs(); File f = new File(ordner, name); Files.write(f.toPath(), new byte[] { 1 }); assertTrue(f.setLastModified(System.currentTimeMillis() - alter)); return f; }
    @Test public void nurAltesUndNurDieseOrdner() throws Exception {
        long tag = 24L * 3600_000L; File w = Files.createTempDirectory("akte").toFile(), cache = new File(w, "cache"), bilder = new File(w, "Pictures");
        File alt = datei(bilder, "JPEG_20270101_101010_123.jpg", 2 * tag), neu = datei(bilder, "JPEG_20270101_111111_456.jpg", 1000), fremd = datei(bilder, "Urlaub.jpg", 9 * tag);
        File geteilt = datei(new File(cache, "exports/files"), "Brief.pdf", 2 * tag), frisch = datei(new File(cache, "exports/files"), "Neu.pdf", 1000), update = datei(new File(cache, "update"), "app.apk", 9 * tag);
        assertEquals(2, AkteZwischenkopien.lauf(cache, bilder, System.currentTimeMillis()));
        assertFalse(alt.exists()); assertFalse(geteilt.exists()); assertTrue(neu.exists() && fremd.exists() && frisch.exists() && update.exists());
        assertEquals("ohne Bilderordner kein Absturz", 0, AkteZwischenkopien.lauf(cache, null, System.currentTimeMillis()));
    }
}

package de.familyprojekt.dateiorganizer;

import static org.junit.Assert.*;

import org.junit.Test;

public class NativeUtilTest {
    @Test public void zahlNimmtAuchInteger() {
        // Familienakte, Gerätetest 11.11.2026: kleine Zahlen kommen als Integer – getLong gab den Ersatzwert.
        assertEquals(0L, NativeUtil.zahl(Integer.valueOf(0), -1));
        assertEquals(1048576L, NativeUtil.zahl(Integer.valueOf(1048576), -1));
        assertEquals(5000000000L, NativeUtil.zahl(Long.valueOf(5000000000L), -1));
        assertEquals(7L, NativeUtil.zahl(Double.valueOf(7.0), -1));
        assertEquals(-1L, NativeUtil.zahl(Double.valueOf(7.5), -1));
        assertEquals(-1L, NativeUtil.zahl("7", -1));
        assertEquals(-1L, NativeUtil.zahl(null, -1));
    }
    @Test public void pfade() {
        assertTrue(NativeUtil.pfadGueltig(""));
        assertTrue(NativeUtil.pfadGueltig("Eingang/2026/Brief.pdf"));
        for (String p : new String[] { null, "/a", "a/", "a//b", "../a", "a/../b", "./a", "a\\b", "a\u0000b" }) assertFalse(p, NativeUtil.pfadGueltig(p));
    }
    @Test public void nurEigeneBackupsLoeschbar() {
        assertTrue(NativeUtil.sicherungsName("Datei-Organizer_Sicherung_2026-12-03T09-00-00Z.json"));
        assertTrue(NativeUtil.sicherungsName("Datei-Organizer_Sicherung_2026-12-03T09-00-00Z_2.json"));
        assertFalse(NativeUtil.sicherungsName("organizer-index.json"));
        assertFalse(NativeUtil.sicherungsName("Unter/Datei-Organizer_Sicherung_2026-12-03T09-00-00Z.json"));
        assertFalse(NativeUtil.sicherungsName("Datei-Organizer_Sicherung_2026-12-03T09-00-00Z.pdf"));
        assertFalse(NativeUtil.sicherungsName("Familienakte_Vollsicherung_2026-12-03T09-00-00Z"));
    }

    @Test public void schreibenNurJsonDirektImOrdner() {
        assertTrue(NativeUtil.schreibNameGueltig("organizer-index.json"));
        assertFalse(NativeUtil.schreibNameGueltig("Unter/organizer-index.json"));
        assertFalse(NativeUtil.schreibNameGueltig("Brief.pdf"));
        assertFalse(NativeUtil.schreibNameGueltig(".json"));
        assertFalse(NativeUtil.schreibNameGueltig(".."));
    }
    @Test public void schreibenAuchDirektImArbeitsordner() {
        assertTrue(NativeUtil.schreibPfadGueltig("organizer-index.json"));
        assertTrue(NativeUtil.schreibPfadGueltig("Datei-Organizer-Arbeit/stand.json"));
        for (String p : new String[] { null, "Datei-Organizer-Arbeit/Unter/stand.json", "Anderer/stand.json", "Datei-Organizer-Arbeit/Brief.pdf",
            "Datei-Organizer-Arbeit/", "Datei-Organizer-Arbeit/../x.json", "Datei-Organizer-Arbeit/.json", "Datei-Organizer-Arbeitx/stand.json" })
            assertFalse(p, NativeUtil.schreibPfadGueltig(p));
    }
    @Test public void hexUndAdressen() {
        assertEquals("00ff10", NativeUtil.hex(new byte[] { 0, (byte) 255, 16 }));
        assertTrue(NativeUtil.eigeneAdresse("https", "lausiklauskn-png.github.io"));
        assertFalse(NativeUtil.eigeneAdresse("http", "lausiklauskn-png.github.io"));
        assertFalse(NativeUtil.eigeneAdresse("https", "example.com"));
    }
    @Test public void alteZwischenkopienWegJungeBleiben() throws Exception {
        java.io.File cache = java.nio.file.Files.createTempDirectory("do-cache").toFile(), dir = new java.io.File(cache, "speichern");
        assertTrue(dir.mkdir());
        java.io.File alt = new java.io.File(dir, "offen.bin"), jung = new java.io.File(dir, "jung.bin"), fremd = new java.io.File(cache, "fremd.bin");
        long jetzt = System.currentTimeMillis(), tag = 24L * 3600_000L;
        for (java.io.File f : new java.io.File[] { alt, jung, fremd }) assertTrue(f.createNewFile());
        assertTrue(alt.setLastModified(jetzt - tag - 60_000L)); assertTrue(jung.setLastModified(jetzt - tag + 60_000L)); assertTrue(fremd.setLastModified(jetzt - 9 * tag));
        assertEquals(1, NativeUtil.zwischenkopienRaeumen(cache, jetzt));
        assertFalse(alt.exists()); assertTrue(jung.exists()); assertTrue(fremd.exists());
        assertEquals(0, NativeUtil.zwischenkopienRaeumen(new java.io.File(cache, "fehlt"), jetzt));
    }
}

package de.familyprojekt.privatebrain.pro;

import static org.junit.Assert.*;

import de.familyprojekt.tresor.DateiAblage;
import de.familyprojekt.tresor.Fach;
import de.familyprojekt.tresor.TresorOrdner;
import de.familyprojekt.tresor.Uebergaben;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.*;
import java.util.zip.*;
import org.junit.Test;

/**
 * Das eingebaute Private Brain (Klon) mit dem gemeinsamen Tresor-Paket der Akte (eigener Pin, 0.9.71) an einem Bestand aus 0.9.70. Seit diesem Paket ist `fachAnlegen` für ein eigenes Fach mit Inhalt ein Fehler;
 * Private Brain muss über `fachEinziehen` gehen. Alles erfunden.
 */
public class BestandPrivateBrainTest {
    private static final String PW = "Passwort-Probe-2026!", ID = "11111111-2222-4333-8444-555555555555";
    private static byte[] schluessel() { byte[] k = new byte[32]; for (int i = 0; i < 32; i++) k[i] = (byte) (i * 7 + 1); return k; }
    private static File bestand() throws IOException {
        File ort = Files.createTempDirectory("tresor-bestand").toFile();
        try (ZipInputStream z = new ZipInputStream(Objects.requireNonNull(BestandPrivateBrainTest.class.getResourceAsStream("/tresor-0970-bestand.zip")))) {
            for (ZipEntry e; (e = z.getNextEntry()) != null; ) { Path p = ort.toPath().resolve(e.getName()).normalize(); assertTrue(p.startsWith(ort.toPath())); if (e.isDirectory()) Files.createDirectories(p); else { Files.createDirectories(p.getParent()); Files.copy(z, p); } }
        }
        return ort;
    }
    private static Map<String, Object> zeile(String id) { Map<String, Object> m = new HashMap<>(); m.put("id", id); m.put("name", "Erfundene Notiz " + id); m.put("art", "text/plain"); m.put("datum", 0L); m.put("groesse", 12L); return m; }

    @Test public void eingezogenesFachBleibtBenutzbar() throws Exception {
        File ort = bestand(); DateiAblage a = new DateiAblage(ort); assertEquals("PASST", TresorEinzug.pruefen(a, ID));
        try (TresorOrdner t = TresorOrdner.oeffnen(a, TresorEinzug.APP, PW)) {
            assertTrue(TresorEinzug.eingezogen(t)); TresorEinzug.einziehen(t, schluessel()); assertEquals(2, t.eigenesVerzeichnis(TresorEinzug.FACH).size());
            List<de.familyprojekt.tresor.Eintrag> neu = TresorEinzug.eintraege(Arrays.asList(zeile("n1"), zeile("n2"), zeile("n3"))); assertTrue(TresorEinzug.schreibenWennGeaendert(t, neu)); assertFalse(TresorEinzug.schreibenWennGeaendert(t, neu)); assertEquals(3, t.eigenesVerzeichnis(TresorEinzug.FACH).size());
            TresorEinzug.mailAblegen(t, "Erfundene Rechnung", 0, new ByteArrayInputStream("Subject: Probe".getBytes(StandardCharsets.UTF_8)), ""); assertEquals(1, new Uebergaben(t).offen().size());
        }
        try (TresorOrdner t = TresorOrdner.oeffnen(a, Fach.PRIVATE_AKTE_APP, PW)) { assertEquals(3, t.verzeichnis(TresorEinzug.FACH).size()); }
    }
    private static File ohneFach() throws IOException {
        File ort = bestand(); Files.delete(ort.toPath().resolve("Tresorordner/fach-private-brain.json")); try (java.util.stream.Stream<Path> s = Files.walk(ort.toPath().resolve("Tresorordner/verzeichnis/private-brain"))) { for (Path p : (Iterable<Path>) s.sorted(Comparator.reverseOrder())::iterator) Files.delete(p); }
        assertTrue(Files.exists(ort.toPath().resolve("Private Brain/notiz-1.pbv"))); return ort;
    }
    /** Erster Einzug: „Private Brain/“ hat schon Dateien (.pbv, eigenes Format), das Fach noch keinen Schlüssel. Es gilt der Schlüssel dieser Dateien, kein neuer. */
    @Test public void ersterEinzugMitInhalt() throws Exception {
        try (TresorOrdner t = TresorOrdner.oeffnen(new DateiAblage(ohneFach()), TresorEinzug.APP, PW)) {
            assertFalse(TresorEinzug.eingezogen(t)); TresorEinzug.einziehen(t, schluessel()); assertTrue(TresorEinzug.eingezogen(t)); assertArrayEquals(schluessel(), t.fachSchluessel(TresorEinzug.FACH)); assertTrue(TresorEinzug.schreibenWennGeaendert(t, TresorEinzug.eintraege(Arrays.asList(zeile("n1")))));
        }
    }
    /** Warum nie `fachAnlegen`: Die Leer-Prüfung des Pakets kennt .pbv nicht. Das Fach bekäme still einen zweiten Schlüssel, und der richtige käme danach nicht mehr hinein. Kein Weg im Bau ruft es (test-native). */
    @Test public void fachAnlegenWaereEinZweiterSchluessel() throws Exception {
        try (TresorOrdner t = TresorOrdner.oeffnen(new DateiAblage(ohneFach()), TresorEinzug.APP, PW)) {
            t.fachAnlegen(TresorEinzug.FACH); assertFalse(Arrays.equals(schluessel(), t.fachSchluessel(TresorEinzug.FACH)));
            try { TresorEinzug.einziehen(t, schluessel()); fail(); } catch (IOException e) { assertEquals("TRESOR_FACH_BELEGT", e.getMessage()); }
        }
    }
}

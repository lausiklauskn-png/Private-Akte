package de.familyprojekt.privateakte;

import static org.junit.Assert.assertArrayEquals;
import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertTrue;
import static org.junit.Assert.fail;

import de.familyprojekt.tresor.Ablage;
import de.familyprojekt.tresor.DateiAblage;
import de.familyprojekt.tresor.Fach;
import de.familyprojekt.tresor.TresorOrdner;
import de.familyprojekt.tresor.Uebergaben;
import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.IOException;
import java.io.RandomAccessFile;
import java.lang.reflect.Proxy;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.Map;
import java.util.stream.Stream;
import org.junit.Test;

/** Viele Übergaben (0.9.68): das Inhaltsverzeichnis wird einmal gelesen, nicht je Datei; geprüft wird jede Datei weiter. Alles erfunden. */
public class EingangLeserTest {
    private static final String PW = "Passwort-Probe-2026!";
    private int verzeichnisse;
    /** Zählt, wie oft ein Inhaltsverzeichnis geöffnet wird. */
    private Ablage zaehlend(File ort) {
        Ablage echt = new DateiAblage(ort);
        return (Ablage) Proxy.newProxyInstance(getClass().getClassLoader(), new Class<?>[] {Ablage.class}, (p, m, a) -> {
            if (m.getName().equals("kanal") && String.valueOf(a[0]).contains("/verzeichnis/")) verzeichnisse++;
            try { return m.invoke(echt, a); } catch (java.lang.reflect.InvocationTargetException e) { throw e.getCause(); }
        });
    }
    private static byte[] inhalt(int i) { return ("Brief " + i + " an die Akte").getBytes(java.nio.charset.StandardCharsets.UTF_8); }
    private static File fuellen(int n) throws IOException {
        File ort = Files.createTempDirectory("tresor").toFile();
        try (TresorOrdner org = TresorOrdner.anlegen(new DateiAblage(ort), Fach.DATEI_ORGANIZER_APP, PW)) {
            for (int i = 0; i < n; i++) new Uebergaben(org).senden(Fach.PRIVATE_AKTE_APP, "t" + i, "d" + i, "b", "brief_" + i + ".pdf", "application/pdf", new ByteArrayInputStream(inhalt(i)));
        }
        return ort;
    }
    private static String summe(Map<String, Object> m) { return (String) ((Map<?, ?>) m.get("vertrag")).get("sha256"); }
    private static int nr(Map<String, Object> m) { return Integer.parseInt(((String) ((Map<?, ?>) m.get("vertrag")).get("name")).replaceAll("\\D", "")); }

    @Test public void vieleDateienEinVerzeichnis() throws Exception {
        File ort = fuellen(12);
        try (TresorOrdner pa = TresorOrdner.oeffnen(zaehlend(ort), Fach.PRIVATE_AKTE_APP, PW)) {
            EingangLeser l = new EingangLeser(pa); List<Map<String, Object>> offen = l.offen(); assertEquals(12, offen.size());
            int nachListe = verzeichnisse;
            for (Map<String, Object> m : offen) assertArrayEquals(inhalt(nr(m)), l.lesen((String) m.get("entryId")));
            for (Map<String, Object> m : offen.subList(0, 7)) l.quittieren((String) m.get("entryId"), summe(m));
            assertEquals("je Datei kein Verzeichnis neu", nachListe, verzeichnisse);
            assertEquals(5, new Uebergaben(pa).offen().size());
            // Gegenprobe: der Weg des Tresor-Pakets liest es bei jeder Datei
            int vorher = verzeichnisse; new Uebergaben(pa).lesen((String) offen.get(9).get("entryId")); assertTrue(verzeichnisse > vorher);
        }
    }
    @Test public void falscheSummeUndBeschaedigtBekommenKeineMarke() throws Exception {
        File ort = fuellen(3);
        try (TresorOrdner pa = TresorOrdner.oeffnen(new DateiAblage(ort), Fach.PRIVATE_AKTE_APP, PW)) {
            EingangLeser l = new EingangLeser(pa); List<Map<String, Object>> offen = l.offen();
            String a = (String) offen.get(0).get("entryId"), b = (String) offen.get(1).get("entryId"), c = (String) offen.get(2).get("entryId");
            try { l.quittieren(a, summe(offen.get(1))); fail("falsche Summe angenommen"); } catch (IOException e) { assertEquals("TRESOR_UEBERGABE_PRUEFSUMME", e.getMessage()); }
            Path datei; try (Stream<Path> s = Files.walk(ort.toPath())) { datei = s.filter(x -> x.getFileName().toString().equals(b + ".fpt")).findFirst().get(); }
            try (RandomAccessFile f = new RandomAccessFile(datei.toFile(), "rw")) { f.seek(f.length() - 5); int x = f.read(); f.seek(f.length() - 5); f.write(x ^ 1); }
            try { l.quittieren(b, summe(offen.get(1))); fail("beschädigte Datei bekam eine Marke"); } catch (IOException e) { /* erwartet */ }
            l.quittieren(c, summe(offen.get(2))); // nicht gewählt und nie gelesen: wird vorher geprüft
            assertEquals(2, new Uebergaben(pa).offen().size());
        }
    }
    @Test public void unbekannteKennungGehtDenAltenWeg() throws Exception {
        File ort = fuellen(1);
        try (TresorOrdner pa = TresorOrdner.oeffnen(new DateiAblage(ort), Fach.PRIVATE_AKTE_APP, PW)) {
            Map<String, Object> m = new Uebergaben(pa).offen().get(0); EingangLeser l = new EingangLeser(pa);
            assertArrayEquals(inhalt(0), l.lesen((String) m.get("entryId"))); l.quittieren((String) m.get("entryId"), summe(m)); assertTrue(new Uebergaben(pa).offen().isEmpty());
        }
    }
}

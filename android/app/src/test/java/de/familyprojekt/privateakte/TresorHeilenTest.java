package de.familyprojekt.privateakte;

import static org.junit.Assert.*;

import de.familyprojekt.tresor.Ablage;
import de.familyprojekt.tresor.DateiAblage;
import de.familyprojekt.tresor.Fach;
import de.familyprojekt.tresor.TresorOrdner;
import de.familyprojekt.tresor.Uebergaben;
import java.io.*;
import java.lang.reflect.InvocationTargetException;
import java.lang.reflect.Proxy;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.*;
import java.util.stream.Collectors;
import java.util.stream.Stream;
import java.util.zip.*;
import org.junit.Test;

/**
 * Ein Tresor, den das Paket der ausgegebenen 0.9.70 beschädigt hat (hart beendet beim Schreiben des Inhaltsverzeichnisses, erzeugt mit tools/nachstellen/TresorHalb0970.java): Er öffnet nach dem Update wieder,
 * nichts fehlt, nichts ist doppelt, und die Akte erfährt es. Alles erfunden.
 */
public class TresorHeilenTest {
    private static final String PW = "Passwort-Probe-2026!", EIN = "eingang-private-akte", BUCH = "eingang-bookledgerpro";
    private static byte[] inhalt(String nr) { return ("Erfundener Brief " + nr).getBytes(StandardCharsets.UTF_8); }
    private static File halb() throws IOException { return aus("tresor-0970-halb.zip"); }
    private static File aus(String zip) throws IOException {
        File ort = Files.createTempDirectory("tresor-halb").toFile();
        try (ZipInputStream z = new ZipInputStream(Objects.requireNonNull(TresorHeilenTest.class.getResourceAsStream("/" + zip)))) {
            for (ZipEntry e; (e = z.getNextEntry()) != null; ) { Path p = ort.toPath().resolve(e.getName()).normalize(); assertTrue(p.startsWith(ort.toPath())); if (e.isDirectory()) Files.createDirectories(p); else { Files.createDirectories(p.getParent()); Files.copy(z, p); } }
        }
        return ort;
    }
    private static Map<String, String> abdruck(File ort) throws Exception { Map<String, String> m = new TreeMap<>(); try (Stream<Path> s = Files.walk(ort.toPath())) { for (Path p : (Iterable<Path>) s.filter(Files::isRegularFile)::iterator) m.put(ort.toPath().relativize(p).toString().replace('\\', '/'), Base64.getEncoder().encodeToString(java.security.MessageDigest.getInstance("SHA-256").digest(Files.readAllBytes(p)))); } return m; }
    private static List<String> dateien(File ort, String teil) throws Exception { return abdruck(ort).keySet().stream().filter(n -> n.contains(teil)).collect(Collectors.toList()); }
    private interface Schritt { void mit(TresorOrdner t, EingangLeser l) throws Exception; }
    private static void akte(File ort, Schritt s) throws Exception { EingangAblage a = new EingangAblage(new DateiAblage(ort)); try (TresorOrdner t = TresorBefund.oeffnen(a, PW)) { s.mit(t, new EingangLeser(t, a)); } }
    private static Uebergaben als(TresorOrdner t) { return new Uebergaben(t); }
    private static void sende(Uebergaben u, String ziel, String nr) throws IOException { u.senden(ziel, nr, "organizer:" + nr, "organizer-eins", nr + ".pdf", "application/pdf", new ByteArrayInputStream(inhalt(nr))); }
    private static List<String> namen(List<Map<String, Object>> l) { return l.stream().map(m -> String.valueOf(((Map<?, ?>) m.get("vertrag")).get("name"))).sorted().collect(Collectors.toList()); }

    /** So bleibt es ohne das Heilen, auch mit dem neuen Paket: beide Fächer dauerhaft unlesbar (der Zustand der Nutzer mit 0.9.70). */
    @Test public void ohneHeilenBleibtDasFachBeschaedigt() throws Exception {
        try (TresorOrdner t = TresorOrdner.oeffnen(new DateiAblage(halb()), Fach.PRIVATE_AKTE_APP, PW)) {
            for (String f : new String[] {EIN, BUCH}) try { t.verzeichnis(f); fail(f + " ist lesbar"); } catch (IOException e) { assertEquals("TRESOR_BESCHAEDIGT", e.getMessage()); }
            try { sende(als(t), Fach.BOOKLEDGER_APP, "beleg-2"); fail(); } catch (IOException e) { assertEquals("TRESOR_BESCHAEDIGT", e.getMessage()); }
        }
    }
    @Test public void derEingangGehtNachDemUpdateWiederAuf() throws Exception {
        File ort = halb(); Map<String, String> vorher = abdruck(ort);
        akte(ort, (t, l) -> {
            EingangLeser.Lage a = l.lage(null);
            assertEquals(Arrays.asList("brief-2.pdf", "brief-3.pdf", "brief-4.pdf"), namen(a.offen)); assertTrue(a.beschaedigt.isEmpty()); assertEquals("schon Übernommenes kommt nicht wieder", 2, a.uebernommen.get(0).get("n"));
            List<Map<String, Object>> h = TresorBefund.hinweise(t).stream().filter(x -> EIN.equals(x.get("fach"))).collect(Collectors.toList());
            assertEquals(1, h.size()); assertEquals("familienakte", h.get(0).get("schreiber")); assertEquals("abgeschnitten", h.get(0).get("art")); assertEquals("Eingang-Private-Akte", h.get(0).get("ordner"));
            assertEquals("bleibt stehen, bis die Oberfläche ihn zeigt", TresorBefund.hinweise(t).size(), TresorBefund.hinweise(t).size());
            // Der sechste Brief liegt da, steht aber in keinem Verzeichnis: genannt, nicht eingetragen
            List<Map<String, Object>> o = TresorBefund.ohneEintrag(t); assertEquals(2, o.size());
            Map<String, Object> b = o.stream().filter(x -> Boolean.TRUE.equals(x.get("eingang"))).findFirst().get(); assertTrue(String.valueOf(b.get("verweis")).startsWith("Uebergaben/brief-5/")); assertEquals(true, b.get("lesbar")); assertEquals(false, b.get("quittiert")); assertEquals((long) inhalt("brief-5").length, b.get("groesse"));
            assertEquals(3, l.lage(null).offen.size());
        });
        assertEquals("Ansehen ändert im Tresor nichts", vorher, abdruck(ort));
        // Die Familienakte (neues Paket) gibt denselben Brief noch einmal: er steht danach genau einmal da, die alte Datei wird benutzt
        try (TresorOrdner fa = TresorOrdner.oeffnen(new DateiAblage(ort), Fach.FAMILIENAKTE_APP, PW)) { fa.heilenErlauben(); sende(als(fa), Fach.PRIVATE_AKTE_APP, "brief-5"); sende(als(fa), Fach.PRIVATE_AKTE_APP, "brief-4"); }
        akte(ort, (t, l) -> {
            EingangLeser.Lage a = l.lage(null); assertEquals(Arrays.asList("brief-2.pdf", "brief-3.pdf", "brief-4.pdf", "brief-5.pdf"), namen(a.offen));
            for (Map<String, Object> m : a.offen) { Map<?, ?> v = (Map<?, ?>) m.get("vertrag"); String n = String.valueOf(v.get("name")); assertArrayEquals(inhalt(n.replace(".pdf", "")), l.lesen((String) m.get("entryId"))); l.quittieren((String) m.get("entryId"), (String) v.get("sha256")); }
            EingangLeser.Lage b = l.lage(null); assertTrue(b.offen.isEmpty()); assertEquals(6, b.uebernommen.get(0).get("n")); });
        assertEquals("sechs Briefe, sechs Dateien", 6, dateien(ort, "Eingang-Private-Akte/").size());
        Map<String, String> nachher = abdruck(ort); String kaputt = vorher.keySet().stream().filter(n -> n.contains(EIN + "/familienakte/v-00000000000000000006")).findFirst().get();
        assertTrue("der unlesbare Stand bleibt byte-gleich erhalten", nachher.entrySet().stream().anyMatch(e -> e.getKey().contains("/beiseite-abgeschnitten-") && e.getValue().equals(vorher.get(kaputt))));
        for (String n : vorher.keySet()) if (n.startsWith("Eingang-")) assertEquals(n, vorher.get(n), nachher.get(n));
    }
    @Test public void weitergebenGehtWieder() throws Exception {
        File ort = halb();
        akte(ort, (t, l) -> { sende(als(t), Fach.BOOKLEDGER_APP, "beleg-2"); sende(als(t), Fach.BOOKLEDGER_APP, "beleg-0"); assertEquals(3, t.eigenesVerzeichnis(BUCH).size());
            assertTrue(TresorBefund.hinweise(t).stream().anyMatch(h -> BUCH.equals(h.get("fach")) && "private-akte".equals(h.get("schreiber")))); });
        assertEquals("derselbe Beleg wird nicht ein zweites Mal gelegt", 3, dateien(ort, "Eingang-BookLedgerPro/").size());
        // Auch wenn die Akte endete, bevor sie den Hinweis zeigte: beim nächsten Öffnen steht er wieder da, mit demselben Schlüssel und als „beiseite“
        akte(ort, (t, l) -> { Map<String, Object> h = TresorBefund.hinweise(t).stream().filter(x -> BUCH.equals(x.get("fach"))).findFirst().get(); assertEquals(true, h.get("beiseite")); });
        try (TresorOrdner b = TresorOrdner.oeffnen(new DateiAblage(ort), Fach.BOOKLEDGER_APP, PW)) { assertEquals(Arrays.asList("beleg-0.pdf", "beleg-1.pdf", "beleg-2.pdf"), namen(als(b).offen())); }
    }

    /** Ein halber Passwort-Platz sperrt nicht aus; ein falsches Passwort bleibt „falsch“ (neuer Versuch), mit Zusatz. */
    @Test public void halberPasswortPlatz() throws Exception {
        File ort = halb(); try { TresorBefund.oeffnen(new DateiAblage(ort), "Ganz-anderes-2026!"); fail(); } catch (IOException e) { assertEquals("Das Passwort passt nicht.", TresorBefund.nochmal(e)); }
        Path platz; try (Stream<Path> s = Files.list(ort.toPath().resolve("Tresorordner"))) { platz = s.filter(p -> p.getFileName().toString().startsWith("kennwort-")).findFirst().get(); }
        byte[] b = Files.readAllBytes(platz); Files.write(platz.resolveSibling("kennwort-" + UUID.randomUUID() + ".json"), Arrays.copyOf(b, b.length / 2));
        TresorBefund.oeffnen(new DateiAblage(ort), PW).close();
        try { TresorBefund.oeffnen(new DateiAblage(ort), "Ganz-anderes-2026!"); fail(); } catch (IOException e) { assertTrue(TresorBefund.nochmal(e).contains("versuche das vorherige")); }
        assertNull(TresorBefund.nochmal(new IOException("TRESOR_ORDNER_NICHT_ERREICHBAR")));
    }

    /** Heiler Bestand aus 0.9.70: öffnen, holen, abhaken, in alle drei Fächer weitergeben. Vorhandenes bleibt Byte für Byte, auch die Schlüssel der Fächer. */
    @Test public void bestandAus0970() throws Exception {
        File ort = aus("tresor-0970-bestand.zip"); Map<String, String> vorher = abdruck(ort); String[] ziele = {Fach.BOOKLEDGER_APP, Fach.FAMILIENAKTE_APP, Fach.PRIVATE_BRAIN_APP};
        akte(ort, (t, l) -> {
            EingangLeser.Lage a = l.lage(null); assertEquals(Arrays.asList("brief-1.pdf", "brief-2.pdf", "scan-0.pdf", "scan-1.pdf"), namen(a.offen)); assertTrue(TresorBefund.hinweise(t).isEmpty()); assertTrue(TresorBefund.ohneEintrag(t).isEmpty());
            for (Map<String, Object> m : a.offen) { Map<?, ?> v = (Map<?, ?>) m.get("vertrag"); assertArrayEquals(inhalt(String.valueOf(v.get("name")).replace(".pdf", "")), l.lesen((String) m.get("entryId"))); l.quittieren((String) m.get("entryId"), (String) v.get("sha256")); }
            assertTrue(l.lage(null).offen.isEmpty());
            for (String z : ziele) { sende(als(t), z, "von-hier-" + z); sende(als(t), z, "neu-" + z); } });
        for (String z : ziele) try (TresorOrdner t = TresorOrdner.oeffnen(new DateiAblage(ort), z, PW)) { assertEquals(Arrays.asList("neu-" + z + ".pdf", "von-hier-" + z + ".pdf"), namen(als(t).offen())); }
        Map<String, String> nachher = abdruck(ort); for (String n : vorher.keySet()) if (!n.contains("/verzeichnis/")) assertEquals(n, vorher.get(n), nachher.get(n));
    }
    /** Fehlt die Schlüsseldatei eines Fachs mit Inhalt oder wird sie ausgetauscht, schreibt die Akte nichts, statt einen zweiten Schlüssel zu erfinden. */
    @Test public void nieEinZweiterSchluessel() throws Exception {
        File ort = aus("tresor-0970-bestand.zip"); Path k = ort.toPath().resolve("Tresorordner/fach-eingang-bookledgerpro.json"), fremd = ort.toPath().resolve("Tresorordner/fach-eingang-familienakte.json"); byte[] echt = Files.readAllBytes(k);
        akte(ort, (t, l) -> { sende(als(t), Fach.BOOKLEDGER_APP, "eins"); Files.delete(k); Map<String, String> vor = abdruck(ort); try { sende(als(t), Fach.BOOKLEDGER_APP, "zwei"); fail(); } catch (IOException e) { assertEquals("TRESOR_FACH_SCHLUESSEL_FEHLT", e.getMessage()); } assertEquals(vor, abdruck(ort)); });
        akte(ort, (t, l) -> { try { sende(als(t), Fach.BOOKLEDGER_APP, "zwei"); fail(); } catch (IOException e) { assertEquals("TRESOR_FACH_SCHLUESSEL_FEHLT", e.getMessage()); } assertFalse(Files.exists(k)); Files.write(k, echt); sende(als(t), Fach.BOOKLEDGER_APP, "zwei"); assertEquals(3, t.eigenesVerzeichnis(BUCH).size()); });
        assertTrue(Files.exists(fremd));
    }

    // ---- Vermeiden: Endet die Akte beim Weitergeben an irgendeiner schreibenden Stelle, bleibt das Fach ohne Heilen lesbar, auch für ältere Apps. Dazu muss EingangAblage das Umbenennen durchreichen.
    private static final class Ende extends Error { }
    /** Zählt jeden schreibenden Schritt; beim `stopp`-ten endet alles. Schreiben zählt je Block, die Hälfte steht dann schon da. */
    private static final class Sterbend { final int stopp; int n; boolean tot; Sterbend(int stopp) { this.stopp = stopp; }
        void schritt() { if (tot) throw new Ende(); if (++n == stopp) { tot = true; throw new Ende(); } }
        Ablage um(File ort, boolean kannUmbenennen) { DateiAblage echt = new DateiAblage(ort);
            return (Ablage) Proxy.newProxyInstance(getClass().getClassLoader(), new Class<?>[] {Ablage.class}, (p, m, a) -> { if (tot) throw new Ende(); String w = m.getName();
                if (w.equals("umbenennen")) { if (!kannUmbenennen) return false; schritt(); }
                if (w.equals("loeschen")) schritt();
                Object r; try { r = m.invoke(echt, a); } catch (InvocationTargetException e) { throw e.getCause(); }
                if (!w.equals("neu") || !String.valueOf(a[0]).contains("/verzeichnis/")) return r; OutputStream o = (OutputStream) r;
                return new OutputStream() { @Override public void write(int b) throws IOException { write(new byte[] {(byte) b}, 0, 1); } @Override public void write(byte[] b, int s, int l) throws IOException { try { schritt(); } catch (Ende e) { o.write(b, s, l / 2); o.close(); throw e; } o.write(b, s, l); } @Override public void close() throws IOException { o.close(); } }; }); } }
    private static int unlesbarNachAbbruch(boolean kannUmbenennen) throws Exception {
        int unlesbar = 0;
        for (int stopp = 1; stopp < 60; stopp++) {
            File ort = Files.createTempDirectory("tresor-ende").toFile(); TresorOrdner.anlegen(new DateiAblage(ort), Fach.FAMILIENAKTE_APP, PW).close();
            akte(ort, (t, l) -> { sende(als(t), Fach.BOOKLEDGER_APP, "eins"); sende(als(t), Fach.BOOKLEDGER_APP, "zwei"); });
            Sterbend s = new Sterbend(stopp); boolean fertig = false;
            try { TresorOrdner t = TresorBefund.oeffnen(new EingangAblage(s.um(ort, kannUmbenennen)), PW); sende(als(t), Fach.BOOKLEDGER_APP, "drei"); fertig = true; } catch (Ende e) { /* hart beendet */ }
            try (TresorOrdner b = TresorOrdner.oeffnen(new DateiAblage(ort), Fach.BOOKLEDGER_APP, PW)) { int n = als(b).offen().size(); assertTrue("Stelle " + stopp + ": " + n, n == 2 || n == 3); } catch (IOException e) { assertEquals("TRESOR_BESCHAEDIGT", e.getMessage()); unlesbar++; }
            akte(ort, (t, l) -> { sende(als(t), Fach.BOOKLEDGER_APP, "drei"); assertEquals(3, t.eigenesVerzeichnis(BUCH).size()); }); assertEquals("Stelle " + stopp, 3, dateien(ort, "Eingang-BookLedgerPro/").size());
            if (fertig) return stopp > 3 ? unlesbar : -1;
        }
        return -2;
    }
    @Test public void eigenesSchreibenHinterlaesstNieEinHalbesVerzeichnis() throws Exception { assertEquals(0, unlesbarNachAbbruch(true)); }
    @Test public void gegenprobeOhneUmbenennen() throws Exception { assertTrue(unlesbarNachAbbruch(false) > 0); }
}

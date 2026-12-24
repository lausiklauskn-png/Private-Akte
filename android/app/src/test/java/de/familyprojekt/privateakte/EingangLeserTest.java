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

    // ---- 0.9.69: nichts fehlt mehr still. Die Familienakte schreibt wie 2.28.142 (UUID je Datei, `organizer:<Prüfsumme>`, Bezug `organizer-<Übergabe>`, zuletzt die Sortierung).
    private static void uebergeben(File ort, String app, String lauf, int n) throws IOException {
        try (TresorOrdner t = TresorOrdner.oeffnen(new DateiAblage(ort), app, PW)) { Uebergaben u = new Uebergaben(t);
            for (int i = 0; i < n; i++) u.senden(Fach.PRIVATE_AKTE_APP, java.util.UUID.nameUUIDFromBytes((app + lauf + i).getBytes()).toString(), "organizer:" + String.format("%032x", i), "organizer-" + lauf, "Müller & Söhne – Nr. " + i + ".pdf", "application/pdf", new ByteArrayInputStream(inhalt(i)));
            u.senden(Fach.PRIVATE_AKTE_APP, java.util.UUID.nameUUIDFromBytes((app + lauf + "x").getBytes()).toString(), "organizer-index:" + lauf, "organizer-" + lauf, "organizer-index.json", "application/json", new ByteArrayInputStream("{}".getBytes())); }
    }
    private interface Schritt { void mit(EingangLeser l) throws Exception; }
    private static void akte(File ort, Schritt s) throws Exception { EingangAblage a = new EingangAblage(new DateiAblage(ort)); try (TresorOrdner pa = TresorOrdner.oeffnen(a, Fach.PRIVATE_AKTE_APP, PW)) { s.mit(new EingangLeser(pa, a)); } }
    private static File leer() throws IOException { File ort = Files.createTempDirectory("tresor").toFile(); TresorOrdner.anlegen(new DateiAblage(ort), Fach.FAMILIENAKTE_APP, PW).close(); return ort; }
    private static long marken(File ort) throws IOException { Path m = ort.toPath().resolve("Tresorordner/marken/private-akte"); if (!Files.exists(m)) return 0; try (Stream<Path> s = Files.list(m)) { return s.count(); } }

    @Test public void schonUebernommenWirdGenanntUndKommtAufWunschNochEinmal() throws Exception {
        File ort = leer(); uebergeben(ort, Fach.FAMILIENAKTE_APP, "eins", 9); long vorher = System.currentTimeMillis();
        akte(ort, l -> { EingangLeser.Lage a = l.lage(null); assertEquals(10, a.offen.size()); for (Map<String, Object> m : a.offen) assertEquals(null, m.get("fehler")); assertTrue(a.uebernommen.isEmpty());
            for (Map<String, Object> m : a.offen) l.quittieren((String) m.get("entryId"), summe(m)); });
        uebergeben(ort, Fach.FAMILIENAKTE_APP, "eins", 9); // dieselbe Übergabe noch einmal: die Familienakte meldet „abgelegt“, im Fach ändert sich nichts
        akte(ort, l -> { EingangLeser.Lage a = l.lage(null); assertTrue(a.offen.isEmpty()); assertEquals(1, a.uebernommen.size());
            Map<String, Object> g = a.uebernommen.get(0); assertEquals(9, g.get("n")); assertEquals("familienakte", g.get("quelle")); assertEquals("organizer-eins", g.get("bezug")); assertTrue((Long) g.get("am") >= vorher);
            EingangLeser.Lage b = l.lage("organizer-eins"); assertEquals(10, b.offen.size()); assertTrue(b.uebernommen.isEmpty()); long m0 = marken(ort);
            for (Map<String, Object> m : b.offen) l.lesen((String) m.get("entryId")); l.quittieren((String) b.offen.get(0).get("entryId"), summe(b.offen.get(0)));
            assertEquals("keine Marke dazu, keine weg", m0, marken(ort)); assertTrue(l.lage(null).offen.isEmpty()); });
        uebergeben(ort, Fach.FAMILIENAKTE_APP, "zwei", 2); akte(ort, l -> { EingangLeser.Lage a = l.lage("organizer-gibtesnicht"); assertEquals(3, a.offen.size()); assertEquals(1, a.uebernommen.size()); });
    }
    @Test public void einBeschaedigtesVerzeichnisHaeltDieUebrigenNichtAuf() throws Exception {
        File ort = leer(); uebergeben(ort, Fach.FAMILIENAKTE_APP, "eins", 3); uebergeben(ort, Fach.DATEI_ORGANIZER_APP, "zwei", 2);
        Path neu; try (Stream<Path> s = Files.list(ort.toPath().resolve("Tresorordner/verzeichnis/eingang-private-akte/familienakte"))) { neu = s.sorted(java.util.Comparator.reverseOrder()).findFirst().get(); }
        byte[] gut = Files.readAllBytes(neu); Files.write(neu, java.util.Arrays.copyOf(gut, gut.length / 2));
        akte(ort, l -> { try { l.offen(); fail("der alte Weg bricht ganz ab"); } catch (IOException e) { /* so war es bis 0.9.68 */ }
            EingangLeser.Lage a = l.lage(null); assertEquals(3, a.offen.size()); assertEquals(1, a.beschaedigt.size()); assertEquals("familienakte", a.beschaedigt.get(0).get("quelle")); assertTrue(String.valueOf(a.beschaedigt.get(0).get("grund")).startsWith("TRESOR_"));
            assertArrayEquals(inhalt(0), l.lesen((String) a.offen.get(0).get("entryId"))); });
        Files.write(neu, gut); akte(ort, l -> { EingangLeser.Lage a = l.lage(null); assertEquals(7, a.offen.size()); assertTrue(a.beschaedigt.isEmpty()); });
    }
    @Test public void istDerTresorWegIstDasEinFehlerUndNichtLeer() throws Exception {
        File ort = leer(); uebergeben(ort, Fach.FAMILIENAKTE_APP, "eins", 1); boolean[] weg = {false};
        Ablage echt = new DateiAblage(ort), a0 = (Ablage) Proxy.newProxyInstance(getClass().getClassLoader(), new Class<?>[] {Ablage.class}, (p, m, a) -> { if (weg[0]) throw new IOException("TRESOR_ORDNER_NICHT_ERREICHBAR"); try { return m.invoke(echt, a); } catch (java.lang.reflect.InvocationTargetException e) { throw e.getCause(); } });
        EingangAblage a = new EingangAblage(a0); try (TresorOrdner pa = TresorOrdner.oeffnen(a, Fach.PRIVATE_AKTE_APP, PW)) { EingangLeser l = new EingangLeser(pa, a); assertEquals(2, l.lage(null).offen.size()); weg[0] = true;
            try { l.lage(null); fail("Tresor weg, aber kein Fehler"); } catch (IOException e) { assertEquals("TRESOR_ORDNER_NICHT_ERREICHBAR", e.getMessage()); } }
    }
    private static String abdruck(File ort) throws Exception { java.security.MessageDigest m = java.security.MessageDigest.getInstance("SHA-256"); try (Stream<Path> s = Files.walk(ort.toPath())) { for (Path p : (Iterable<Path>) s.sorted()::iterator) { m.update(ort.toPath().relativize(p).toString().getBytes()); if (Files.isRegularFile(p)) m.update(Files.readAllBytes(p)); } } return java.util.Base64.getEncoder().encodeToString(m.digest()); }

    /** Zwei Tresore auf einem Datenträger (24.12.2026): der verbundene hat das Fach gar nicht, im anderen liegt die ganze Übergabe. Gleiches und verschiedenes Passwort, Abbruch mittendrin, zweites Mal holen. */
    @Test public void einmalAusEinemAnderenTresor() throws Exception {
        for (String anderes : new String[] {PW, "Ganz-anderes-2026!"}) {
            File karte = Files.createTempDirectory("karte").toFile(), fest = new File(karte, "Family_Projekt_de"), zweiter = new File(karte, "Meine Familienakte"); assertTrue(fest.mkdir() && zweiter.mkdir());
            TresorOrdner.anlegen(new DateiAblage(fest), Fach.PRIVATE_BRAIN_APP, PW).close();
            try (TresorOrdner fa = TresorOrdner.anlegen(new DateiAblage(zweiter), Fach.FAMILIENAKTE_APP, anderes)) { Uebergaben u = new Uebergaben(fa); for (int i = 0; i < 30; i++) u.senden(Fach.PRIVATE_AKTE_APP, "t" + i, "organizer:" + i, "organizer-eins", "brief_" + i + ".pdf", "application/pdf", new ByteArrayInputStream(inhalt(i))); }
            assertEquals(de.familyprojekt.tresor.Hauptordner.MEHRERE, de.familyprojekt.tresor.Hauptordner.suchen(new DateiAblage(karte), "").art);
            akte(fest, l -> { EingangLeser.Lage a = l.lage(null); assertTrue(a.offen.isEmpty()); assertEquals("hier hat noch keine App etwas abgelegt", false, a.fachDa); });
            String vorher = abdruck(fest);
            if (!anderes.equals(PW)) try { TresorOrdner.oeffnen(new DateiAblage(zweiter), Fach.PRIVATE_AKTE_APP, PW).close(); fail("falsches Passwort angenommen"); } catch (IOException e) { /* erwartet */ }
            for (int runde = 0; runde < 2; runde++) { // erste Runde endet nach zwölf Dateien
                EingangAblage s = new EingangAblage(new DateiAblage(zweiter)); try (TresorOrdner t = TresorOrdner.oeffnen(s, Fach.PRIVATE_AKTE_APP, anderes)) { EingangLeser l = new EingangLeser(t, s); EingangLeser.Lage a = l.lage(null);
                    assertTrue(a.fachDa); assertEquals(runde == 0 ? 30 : 18, a.offen.size()); for (Map<String, Object> m : runde == 0 ? a.offen.subList(0, 12) : a.offen) { assertArrayEquals(inhalt(nr(m)), l.lesen((String) m.get("entryId"))); l.quittieren((String) m.get("entryId"), summe(m)); } } }
            EingangAblage s = new EingangAblage(new DateiAblage(zweiter)); try (TresorOrdner t = TresorOrdner.oeffnen(s, Fach.PRIVATE_AKTE_APP, anderes)) { EingangLeser.Lage a = new EingangLeser(t, s).lage(null); assertTrue(a.offen.isEmpty()); assertEquals(30, a.uebernommen.get(0).get("n")); }
            assertEquals("der verbundene Tresor ist unverändert", vorher, abdruck(fest));
        }
    }

    /** „Wähle den Ordner, in dem deine Familienakte liegt“: der Ordner selbst, der darüber, ein falscher, einer im Tresor, der schon verbundene. */
    @Test public void derAndereTresorWirdAmInhaltGefunden() throws Exception {
        File karte = Files.createTempDirectory("karte").toFile(), fest = new File(karte, "Family_Projekt_de"), fa = new File(karte, "Meine Familienakte"), bilder = new File(karte, "Bilder"); assertTrue(fest.mkdir() && fa.mkdir() && bilder.mkdir());
        TresorOrdner.anlegen(new DateiAblage(fest), Fach.PRIVATE_BRAIN_APP, PW).close(); String verbunden = TresorOrdner.kennung(new DateiAblage(fest)); assertEquals("DERSELBE", AndererTresor.finden(new DateiAblage(karte), "", verbunden).grund);
        TresorOrdner.anlegen(new DateiAblage(fa), Fach.FAMILIENAKTE_APP, PW).close(); uebergeben(fa, Fach.FAMILIENAKTE_APP, "eins", 2);
        AndererTresor selbst = AndererTresor.finden(new DateiAblage(fa), "Meine Familienakte", verbunden), darueber = AndererTresor.finden(new DateiAblage(karte), "", verbunden);
        assertEquals("", selbst.grund); assertEquals("", selbst.pfad); assertEquals("", darueber.grund); assertEquals("Meine Familienakte", darueber.pfad); assertEquals(selbst.kennung, darueber.kennung);
        assertEquals("DERSELBE", AndererTresor.finden(new DateiAblage(fest), "Family_Projekt_de", verbunden).grund); assertEquals("KEINER", AndererTresor.finden(new DateiAblage(bilder), "Bilder", verbunden).grund);
        assertEquals("DARIN", AndererTresor.finden(new DateiAblage(new File(fa, "Eingang-Private-Akte")), "Eingang-Private-Akte", verbunden).grund); assertEquals("DARIN", AndererTresor.finden(new DateiAblage(new File(fa, "Tresorordner")), "Tresorordner", verbunden).grund);
        // ein dritter ohne Übergabe stört nicht; liegt auch dort etwas, wird gefragt
        File dritter = new File(karte, "Alt"); assertTrue(dritter.mkdir()); TresorOrdner.anlegen(new DateiAblage(dritter), Fach.FAMILIENAKTE_APP, PW).close(); assertEquals("Meine Familienakte", AndererTresor.finden(new DateiAblage(karte), "", verbunden).pfad);
        uebergeben(dritter, Fach.FAMILIENAKTE_APP, "zwei", 1); AndererTresor viele = AndererTresor.finden(new DateiAblage(karte), "", verbunden); assertEquals("MEHRERE", viele.grund); assertEquals(java.util.Arrays.asList("Alt", "Meine Familienakte"), viele.namen);
    }
}

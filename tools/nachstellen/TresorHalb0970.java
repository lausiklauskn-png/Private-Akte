import de.familyprojekt.tresor.*;
import java.io.*;
import java.util.*;

/**
 * Baut den beschädigten Tresor für TresorHeilenTest mit dem Tresor-Paket, das die ausgegebene 0.9.70 benutzt (klone/familienakte @ f899907): Die Familienakte und die Akte selbst enden hart, während sie
 * ihr Inhaltsverzeichnis schreiben. Alles erfunden. Ergebnis: android/app/src/test/resources/tresor-0970-halb.zip.
 *   javac -d alt klone/familienakte/android/app/src/main/java/de/familyprojekt/tresor/{alle außer SafAblage}.java tools/nachstellen/TresorHalb0970.java && java -cp alt TresorHalb0970 <leerer Ordner>
 */
public final class TresorHalb0970 {
    static final String PW = "Passwort-Probe-2026!";
    static final class Ende extends Error { Ende() { super("hart beendet"); } }
    /** Endet beim Schreiben des nächsten Verzeichnis-Stands nach `bytes` Bytes; danach geht nichts mehr, auch kein Aufräumen. */
    static final class Sterbend implements Ablage {
        final Ablage a; final int bytes; boolean tot; Sterbend(File f, int bytes) { a = new DateiAblage(f); this.bytes = bytes; }
        private void lebt() { if (tot) throw new Ende(); }
        public List<String> liste(String o) throws IOException { lebt(); return a.liste(o); }
        public boolean istOrdner(String p) throws IOException { lebt(); return a.istOrdner(p); }
        public boolean gibtEs(String p) throws IOException { lebt(); return a.gibtEs(p); }
        public void ordner(String p) throws IOException { lebt(); a.ordner(p); }
        public byte[] lesen(String p, int g) throws IOException { lebt(); return a.lesen(p, g); }
        public Kanal kanal(String p) throws IOException { lebt(); return a.kanal(p); }
        public long groesse(String p) throws IOException { lebt(); return a.groesse(p); }
        public void loeschen(String p) throws IOException { lebt(); a.loeschen(p); }
        public OutputStream neu(String p) throws IOException { lebt(); OutputStream o = a.neu(p); if (!p.contains("/verzeichnis/")) return o;
            return new OutputStream() { int n; public void write(int b) throws IOException { if (n++ >= bytes) { o.close(); tot = true; throw new Ende(); } o.write(b); } public void close() throws IOException { o.close(); } }; }
    }
    static byte[] brief(String t) { return ("Erfundener Brief " + t).getBytes(java.nio.charset.StandardCharsets.UTF_8); }
    static void sende(Ablage a, String app, String ziel, String nr) throws IOException { try (TresorOrdner t = TresorOrdner.oeffnen(a, app, PW)) { new Uebergaben(t).senden(ziel, nr, "organizer:" + nr, "organizer-eins", nr + ".pdf", "application/pdf", new ByteArrayInputStream(brief(nr))); } }
    static void hart(File f, String app, String ziel, String nr) throws IOException { try { sende(new Sterbend(f, 700), app, ziel, nr); throw new IllegalStateException("nicht beendet"); } catch (Ende e) { System.out.println(app + " endet beim Schreiben für " + ziel); } }
    static void meldet(File f, String app, String slug) throws IOException { try (TresorOrdner t = TresorOrdner.oeffnen(new DateiAblage(f), app, PW)) { t.verzeichnis(slug); throw new IllegalStateException("lesbar"); } catch (IOException e) { System.out.println("0.9.70: " + slug + " → " + e.getMessage()); } }
    public static void main(String[] x) throws Exception {
        File f = new File(x[0]); DateiAblage a = new DateiAblage(f); TresorOrdner.anlegen(a, Fach.FAMILIENAKTE_APP, PW).close();
        for (int i = 0; i < 5; i++) sende(a, Fach.FAMILIENAKTE_APP, Fach.PRIVATE_AKTE_APP, "brief-" + i);
        try (TresorOrdner t = TresorOrdner.oeffnen(a, Fach.PRIVATE_AKTE_APP, PW)) { Uebergaben u = new Uebergaben(t); int n = 0; for (Map<String, Object> m : u.offen()) { Map<?, ?> v = (Map<?, ?>) m.get("vertrag"); if (n < 2 && ("brief-0.pdf".equals(v.get("name")) || "brief-1.pdf".equals(v.get("name")))) { u.quittieren((String) m.get("entryId"), (String) v.get("sha256")); n++; } } if (n != 2) throw new IllegalStateException(); }
        hart(f, Fach.FAMILIENAKTE_APP, Fach.PRIVATE_AKTE_APP, "brief-5");
        for (int i = 0; i < 2; i++) sende(a, Fach.PRIVATE_AKTE_APP, Fach.BOOKLEDGER_APP, "beleg-" + i);
        hart(f, Fach.PRIVATE_AKTE_APP, Fach.BOOKLEDGER_APP, "beleg-2");
        meldet(f, Fach.PRIVATE_AKTE_APP, Fach.EINGANG_PRIVATE_AKTE.slug); meldet(f, Fach.PRIVATE_AKTE_APP, Fach.EINGANG_BOOKLEDGER.slug);
    }
}

import de.familyprojekt.tresor.*;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.util.*;

/**
 * Heiler Tresor, geschrieben vom Paket der ausgegebenen 0.9.70 (klone/familienakte @ f899907): Private Brain eingezogen, Übergaben in beide Richtungen. Für TresorHeilenTest und BestandPrivateBrainTest, alles erfunden.
 * Bauen wie TresorHalb0970.java, Ergebnis android/app/src/test/resources/tresor-0970-bestand.zip.
 */
public final class TresorBestand0970 {
    static final String PW = "Passwort-Probe-2026!", TRESOR_ID = "11111111-2222-4333-8444-555555555555";
    static byte[] schluessel() { byte[] k = new byte[32]; for (int i = 0; i < 32; i++) k[i] = (byte) (i * 7 + 1); return k; }
    static void sende(Ablage a, String app, String ziel, String nr) throws IOException { try (TresorOrdner t = TresorOrdner.oeffnen(a, app, PW)) { new Uebergaben(t).senden(ziel, nr, "organizer:" + nr, "organizer-eins", nr + ".pdf", "application/pdf", new ByteArrayInputStream(("Erfundener Brief " + nr).getBytes(StandardCharsets.UTF_8))); } }
    static Eintrag zeile(String id) throws IOException { Map<String, Object> m = new LinkedHashMap<>(); m.put("id", id); m.put("name", "Erfundene Notiz " + id); m.put("art", "text/plain"); m.put("datum", 0L); m.put("groesse", 12L); m.put("auszug", ""); m.put("verweis", "katalog/" + id); m.put("schreiber", Fach.PRIVATE_BRAIN_APP); m.put("verschluesselung", "app"); m.put("sha256", ""); return Eintrag.ausMap(m); }
    public static void main(String[] x) throws Exception {
        File f = new File(x[0]), pb = new File(f, "Private Brain"); DateiAblage a = new DateiAblage(f); if (!pb.mkdirs()) throw new IOException();
        Files.write(new File(pb, "tresor.json").toPath(), ("{\"format\":\"private-brain-vault\",\"id\":\"" + TRESOR_ID + "\"}").getBytes(StandardCharsets.UTF_8)); Files.write(new File(pb, "notiz-1.pbv").toPath(), "erfunden".getBytes(StandardCharsets.UTF_8));
        try (TresorOrdner t = TresorOrdner.anlegen(a, Fach.PRIVATE_BRAIN_APP, PW)) { t.fachEinziehen("private-brain", schluessel()); t.verzeichnisSchreiben("private-brain", Arrays.asList(zeile("n1"), zeile("n2"))); }
        for (int i = 0; i < 3; i++) sende(a, Fach.FAMILIENAKTE_APP, Fach.PRIVATE_AKTE_APP, "brief-" + i);
        for (int i = 0; i < 2; i++) sende(a, Fach.DATEI_ORGANIZER_APP, Fach.PRIVATE_AKTE_APP, "scan-" + i);
        try (TresorOrdner t = TresorOrdner.oeffnen(a, Fach.PRIVATE_AKTE_APP, PW)) { Uebergaben u = new Uebergaben(t); for (Map<String, Object> m : u.offen()) { Map<?, ?> v = (Map<?, ?>) m.get("vertrag"); if ("brief-0.pdf".equals(v.get("name"))) u.quittieren((String) m.get("entryId"), (String) v.get("sha256")); } }
        for (String ziel : new String[] {Fach.BOOKLEDGER_APP, Fach.FAMILIENAKTE_APP, Fach.PRIVATE_BRAIN_APP}) sende(a, Fach.PRIVATE_AKTE_APP, ziel, "von-hier-" + ziel);
    }
}

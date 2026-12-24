package de.familyprojekt.privateakte;

import de.familyprojekt.tresor.Eintrag;
import de.familyprojekt.tresor.Fach;
import de.familyprojekt.tresor.Json;
import de.familyprojekt.tresor.TresorOrdner;
import de.familyprojekt.tresor.Uebergaben;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

/**
 * Eingangsfach der Akte bei vielen Übergaben (0.9.68; 557 Dateien am Tablet, 24.12.2026): `Uebergaben` sucht für jede Datei und jede Marke das ganze
 * Inhaltsverzeichnis neu und entschlüsselt es. Hier wird es einmal beim Auflisten gelesen und gemerkt. Dieselben Prüfungen wie dort: Vertrag (über
 * `Uebergaben.offen`), Größe und SHA-256 jeder Datei; eine Marke bekommt nur, was hier geprüft gelesen wurde. Unbekannte Kennungen gehen den alten Weg.
 */
final class EingangLeser {
    private final TresorOrdner tresor;
    private final Fach fach;
    private final Map<String, Eintrag> bekannt = new HashMap<>();
    private final Set<String> geprueft = new HashSet<>();

    private final EingangAblage sicht;

    EingangLeser(TresorOrdner tresor) throws IOException { this(tresor, null); }
    /** `sicht` = die Ablage, mit der der Tresor geöffnet wurde; ohne sie gibt es kein `lage`. */
    EingangLeser(TresorOrdner tresor, EingangAblage sicht) throws IOException { this.tresor = tresor; this.sicht = sicht; this.fach = Uebergaben.eingang(tresor.app()); }

    /** Was im Eingangsfach liegt (0.9.69): `offen` wie `offen()`, dazu – statt es still zu übergehen – `uebernommen` (je Übergabe: Zahl, Quelle, Tag der Marke) und `beschaedigt`
     *  (Schreiber, dessen Verzeichnis sich nicht lesen lässt). `nochmal` = Bezug einer Übergabe, deren Dateien trotz eigener Marke mitkommen. Liest nur: keine Marke entsteht oder verschwindet. */
    static final class Lage {
        final List<Map<String, Object>> offen = new ArrayList<>(), uebernommen = new ArrayList<>(), beschaedigt = new ArrayList<>();
        /** false = in diesem Tresor gibt es das Eingangsfach nicht: noch keine App hat etwas für die Akte abgelegt. */
        boolean fachDa = true;
    }
    Lage lage(String nochmal) throws IOException {
        Lage aus = new Lage(); aus.fachDa = tresor.fachBekannt(fach.slug); Set<String> marken = tresor.marken(fach.slug); List<Eintrag> eintraege = new ArrayList<>(); List<Map<String, Object>> alle = new ArrayList<>();
        try {
            sicht.ohneMarken = true;
            try { alle.addAll(new Uebergaben(tresor).offen()); eintraege.addAll(tresor.verzeichnis(fach.slug)); }
            catch (IOException einer) { // ein Schreiber ist nicht lesbar: jeden für sich, die übrigen kommen an
                alle.clear(); eintraege.clear(); int gut = 0;
                for (String schreiber : Fach.APPS) { sicht.nurSchreiber = schreiber;
                    try { List<Map<String, Object>> l = new Uebergaben(tresor).offen(); eintraege.addAll(tresor.verzeichnis(fach.slug)); alle.addAll(l); gut++; }
                    catch (IOException e) { Map<String, Object> m = new HashMap<>(); m.put("quelle", schreiber); m.put("grund", String.valueOf(e.getMessage())); aus.beschaedigt.add(m); } }
                if (gut == 0) throw einer; // dann liegt es nicht an einem Schreiber, sondern am Tresor (Karte weg, Freigabe fehlt)
            }
        } finally { sicht.ohneMarken = false; sicht.nurSchreiber = null; }
        Map<String, Map<String, Object>> je = new LinkedHashMap<>(); Set<String> gueltig = new HashSet<>();
        for (Map<String, Object> m : alle) { String id = (String) m.get("entryId"); Map<?, ?> v = (Map<?, ?>) m.get("vertrag"); boolean marke = marken.contains(id);
            if (m.get("fehler") == null) gueltig.add(id);
            String bezug = v == null || v.get("bezug") == null ? "" : String.valueOf(v.get("bezug"));
            if (!marke || (nochmal != null && v != null && nochmal.equals(bezug))) { aus.offen.add(m); continue; }
            if (v == null) continue; // unlesbar und schon abgehakt: erledigt
            Map<String, Object> g = je.get(v.get("quelle") + "|" + bezug);
            if (g == null) { g = new HashMap<>(); g.put("bezug", bezug); g.put("quelle", v.get("quelle")); g.put("n", 0); g.put("am", je.size() < 12 ? markeAm(id) : 0L); je.put(v.get("quelle") + "|" + bezug, g); }
            if (!"organizer-index.json".equals(v.get("name"))) g.put("n", (Integer) g.get("n") + 1);
        }
        for (Map<String, Object> g : je.values()) if ((Integer) g.get("n") > 0) aus.uebernommen.add(g);
        bekannt.clear(); geprueft.clear();
        for (Eintrag e : eintraege) if (gueltig.contains(e.id)) bekannt.put(e.id, e);
        return aus;
    }
    /** Tag der eigenen Marke; nur eine je Übergabe, denn jede kostet auf der SD-Karte eine eigene Abfrage. 0 = unbekannt. */
    private long markeAm(String id) {
        try { Object am = Json.objekt(new String(sicht.lesen("Tresorordner/marken/" + tresor.app() + "/" + fach.slug + "--" + id + ".json", 65536), StandardCharsets.UTF_8)).get("am"); return am instanceof Number ? ((Number) am).longValue() : 0; }
        catch (Exception e) { return 0; }
    }

    /** Offene Übergaben wie `Uebergaben.offen`; merkt sich die Einträge mit gültigem Vertrag. */
    List<Map<String, Object>> offen() throws IOException {
        List<Map<String, Object>> liste = new Uebergaben(tresor).offen();
        Set<String> gueltig = new HashSet<>();
        for (Map<String, Object> m : liste) if (m.get("fehler") == null) gueltig.add((String) m.get("entryId"));
        bekannt.clear(); geprueft.clear();
        if (!gueltig.isEmpty()) for (Eintrag e : tresor.verzeichnis(fach.slug)) if (gueltig.contains(e.id)) bekannt.put(e.id, e);
        return liste;
    }

    byte[] lesen(String id) throws IOException {
        Eintrag e = bekannt.get(id);
        if (e == null) return new Uebergaben(tresor).lesen(id);
        ByteArrayOutputStream aus = new ByteArrayOutputStream((int) Math.min(Math.max(e.groesse, 32), Uebergaben.MAX_BYTES));
        MessageDigest summe;
        try { summe = MessageDigest.getInstance("SHA-256"); } catch (NoSuchAlgorithmException x) { throw new IOException(x); }
        try (InputStream in = tresor.oeffnen(fach.slug, e)) {
            byte[] puffer = new byte[65536]; int n;
            while ((n = in.read(puffer)) != -1) { if (n > Uebergaben.MAX_BYTES - aus.size()) throw new IOException("TRESOR_UEBERGABE_ZU_GROSS"); aus.write(puffer, 0, n); summe.update(puffer, 0, n); }
        }
        StringBuilder hex = new StringBuilder(); for (byte b : summe.digest()) hex.append(String.format("%02x", b));
        if (aus.size() != e.groesse || !hex.toString().equals(e.sha256)) throw new IOException("TRESOR_UEBERGABE_PRUEFSUMME");
        geprueft.add(id);
        return aus.toByteArray();
    }

    /** Erst nach der dauerhaften Ablage in der Akte (oder wenn entschieden ist, dass die Datei nicht mitkommt). */
    void quittieren(String id, String erwarteteSumme) throws IOException {
        Eintrag e = bekannt.get(id);
        if (e == null) { new Uebergaben(tresor).quittieren(id, erwarteteSumme); return; }
        if (!e.sha256.equals(erwarteteSumme)) throw new IOException("TRESOR_UEBERGABE_PRUEFSUMME");
        if (!geprueft.contains(id)) lesen(id);
        tresor.markeSetzen(fach.slug, id);
    }
}

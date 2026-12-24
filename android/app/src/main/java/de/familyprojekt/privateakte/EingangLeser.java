package de.familyprojekt.privateakte;

import de.familyprojekt.tresor.Eintrag;
import de.familyprojekt.tresor.Fach;
import de.familyprojekt.tresor.TresorOrdner;
import de.familyprojekt.tresor.Uebergaben;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HashMap;
import java.util.HashSet;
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

    EingangLeser(TresorOrdner tresor) throws IOException { this.tresor = tresor; this.fach = Uebergaben.eingang(tresor.app()); }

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

package de.familyprojekt.dateiorganizer;

import de.familyprojekt.tresor.Ablage;
import de.familyprojekt.tresor.Eintrag;
import de.familyprojekt.tresor.Fach;
import de.familyprojekt.tresor.TresorOrdner;
import de.familyprojekt.tresor.Uebergaben;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.Collections;
import java.util.List;
import java.util.Map;

/**
 * Der offene Pro-Tresor im Organizer, ohne Android (0.4.63, damit die JVM-Probe ihn prüft). Nur vom Arbeits-Thread des Plugins benutzen: das
 * Tresor-Paket ist nicht für mehrere gebaut. Fällt ein unlesbares Inhaltsverzeichnis auf den Stand davor zurück, steht das in {@link #hinweise};
 * DoTresorPlugin legt sie in jede Antwort, src/tresor-befund.tsx zeigt sie. Nie das eine ohne das andere.
 */
final class TresorAnschluss {
    private TresorOrdner offen;

    /** Mit Passwort öffnen; erst {@link #uebernehmen} macht ihn zum offenen Tresor. */
    static TresorOrdner oeffnen(Ablage a, CharSequence passwort) throws IOException {
        TresorOrdner t = TresorOrdner.oeffnen(a, Fach.DATEI_ORGANIZER_APP, passwort);
        t.heilenErlauben();
        return t;
    }
    void uebernehmen(TresorOrdner t) { schliessen(); offen = t; }
    boolean istOffen() { return offen != null; }
    TresorOrdner tresor() throws IOException { if (offen == null) throw new IOException("DO_TRESOR_GESPERRT"); return offen; }
    /** Alles, was die Oberfläche zeigen muss; leer, wenn nichts ist oder der Tresor zu ist. */
    List<Map<String, Object>> hinweise() { return offen == null ? Collections.emptyList() : offen.alleHinweise(); }
    Eintrag senden(String ziel, String id, String dokumentId, String name, String mime, byte[] daten) throws IOException {
        try { return new Uebergaben(tresor()).senden(ziel, id, dokumentId, null, name, mime, new ByteArrayInputStream(daten)); }
        catch (IOException e) {
            // Schlüsseldatei des Fachs ausgetauscht: der gemerkte gilt nicht mehr. Zu machen, damit der nächste Versuch neu öffnet (einen Knopf „Sperren“ gibt es hier nicht).
            if ("TRESOR_FACH_SCHLUESSEL_ANDERS".equals(e.getMessage())) schliessen();
            throw e;
        }
    }
    void schliessen() { if (offen != null) { try { offen.close(); } catch (Exception egal) { /* zu ist zu */ } offen = null; } }

    /** Was der Passwort-Dialog nach einem falschen Passwort sagt; null = ein anderer Fehler (dann kein neuer Versuch). */
    static String nochEinmal(Exception e) {
        if (!"TRESOR_PASSWORT_FALSCH".equals(e.getMessage())) return null;
        return "Das Passwort passt nicht. Bitte noch einmal versuchen." + (TresorOrdner.PasswortFalsch.mitHalbemPlatz(e)
            ? "\n\nAußerdem ist im Tresor ein Passwort-Platz unlesbar (Schreiben abgebrochen). Bist du sicher, dass das Passwort stimmt, versuche das vorherige." : "");
    }
}

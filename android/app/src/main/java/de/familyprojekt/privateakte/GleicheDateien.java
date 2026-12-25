package de.familyprojekt.privateakte;

import android.content.res.AssetManager;
import com.getcapacitor.ProcessedRoute;
import com.getcapacitor.RouteProcessor;
import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;

/**
 * Gleiche Dateien liegen nur einmal im Paket (0.9.70, tools/native/gleiche-dateien.mjs). Fragt eine Seite nach einem ausgelassenen Pfad, öffnet Capacitors Server das behaltene
 * Exemplar mit demselben Inhalt. Adresse, Dateityp (aus der Adresse) und Teilabrufe bleiben Capacitors eigener Weg; das gilt für die Seite, die Rahmen und ihre Worker, die alle über
 * denselben Server laufen. Was Java selbst aus dem Paket öffnet, kommt hier nicht vorbei und wird darum nie ausgelassen.
 */
public final class GleicheDateien implements RouteProcessor {
    static final String LISTE = "public/gleiche-dateien.txt";
    private final Map<String, String> statt;
    GleicheDateien(Map<String, String> statt) { this.statt = statt; }

    /** Die Liste gehört fest zum Paket. Fehlt sie, ist das Paket falsch gebaut: dann lieber gleich abbrechen als eine App, in der einzelne Dateien fehlen. */
    static GleicheDateien ausPaket(AssetManager paket) {
        try (InputStream in = paket.open(LISTE)) { return new GleicheDateien(lesen(in)); }
        catch (IOException e) { throw new IllegalStateException("Paket unvollständig: " + LISTE, e); }
    }
    /** Je Zeile: ausgelassener Pfad, behaltener Pfad, SHA-256, Größe – mit Tabulator getrennt, ohne Schrägstrich am Anfang. */
    static Map<String, String> lesen(InputStream in) throws IOException {
        Map<String, String> m = new HashMap<>(); BufferedReader r = new BufferedReader(new InputStreamReader(in, StandardCharsets.UTF_8));
        for (String z; (z = r.readLine()) != null; ) { if (z.isEmpty()) continue; String[] t = z.split("\t"); if (t.length != 4) throw new IOException("Zeile unlesbar: " + z); m.put("/" + t[0], "/" + t[1]); }
        return m;
    }
    @Override public ProcessedRoute process(String basis, String pfad) {
        String p = pfad == null ? "" : pfad, ziel = statt.get(p);
        ProcessedRoute r = new ProcessedRoute(); r.setAsset(true); r.setIgnoreAssetPath(false); r.setPath((basis == null ? "" : basis) + (ziel == null ? p : ziel)); return r;
    }
}

package de.familyprojekt.privateakte;

import de.familyprojekt.tresor.Ablage;
import de.familyprojekt.tresor.Fach;
import java.io.IOException;
import java.io.OutputStream;
import java.util.ArrayList;
import java.util.List;

/**
 * Der Tresorordner, wie ihn der `EingangLeser` ansieht (0.9.69; „Im Pro-Tresor liegt nichts“, obwohl 557 Dateien übergeben waren, 24.12.2026). Reicht alles unverändert durch und kann nur beim
 * Auflisten etwas ausblenden: die eigenen Marken „übernommen“ (für „Noch einmal holen“) oder das Verzeichnis eines Schreibers (ein beschädigtes hält die übrigen nicht auf). Schreibt und löscht nichts von sich aus.
 */
final class EingangAblage implements Ablage {
    private final Ablage basis;
    boolean ohneMarken;
    /** Nur das Verzeichnis dieses Schreibers zeigen; null = alle. */
    String nurSchreiber;

    EingangAblage(Ablage basis) { this.basis = basis; }

    @Override public List<String> liste(String ordner) throws IOException {
        return ohneMarken && ordner.equals("Tresorordner/marken/" + Fach.PRIVATE_AKTE_APP) ? new ArrayList<>() : basis.liste(ordner);
    }
    @Override public boolean istOrdner(String pfad) throws IOException {
        String vor = "Tresorordner/verzeichnis/" + Fach.EINGANG_PRIVATE_AKTE.slug + "/";
        return !(nurSchreiber != null && pfad.startsWith(vor) && !pfad.equals(vor + nurSchreiber)) && basis.istOrdner(pfad);
    }
    @Override public boolean gibtEs(String pfad) throws IOException { return basis.gibtEs(pfad); }
    @Override public void ordner(String pfad) throws IOException { basis.ordner(pfad); }
    @Override public byte[] lesen(String pfad, int grenze) throws IOException { return basis.lesen(pfad, grenze); }
    @Override public OutputStream neu(String pfad) throws IOException { return basis.neu(pfad); }
    @Override public Kanal kanal(String pfad) throws IOException { return basis.kanal(pfad); }
    @Override public long groesse(String pfad) throws IOException { return basis.groesse(pfad); }
    /** Ohne diese beiden gälte der Stand der Schnittstelle („kann nicht umbenennen“), und der neue Schutz beim Schreiben des Inhaltsverzeichnisses bliebe in der Akte wirkungslos (0.9.71). */
    @Override public boolean umbenennen(String pfad, String neuerName) throws IOException { return basis.umbenennen(pfad, neuerName); }
    @Override public Vorgang vorgang() { return basis.vorgang(); }
    @Override public void loeschen(String pfad) throws IOException { basis.loeschen(pfad); }
}

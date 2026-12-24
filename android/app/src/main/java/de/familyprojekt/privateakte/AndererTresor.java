package de.familyprojekt.privateakte;

import de.familyprojekt.tresor.Ablage;
import de.familyprojekt.tresor.Fach;
import de.familyprojekt.tresor.Hauptordner;
import de.familyprojekt.tresor.TresorOrdner;
import de.familyprojekt.tresor.UnterAblage;
import java.io.IOException;
import java.util.ArrayList;
import java.util.List;

/**
 * Welcher Tresor ist gemeint, wenn jemand „den Ordner, in dem die Familienakte liegt“ wählt (0.9.69)? Der Ordner selbst oder der darüber (dann der Tresor darin, eine Ebene). Der schon verbundene zählt nicht;
 * liegen danach noch mehrere da, gewinnt der eine, in dem etwas für die Private Akte abgelegt wurde. Ein Ordner IM Tresor lässt sich erkennen, aber Android gibt von dort keinen Weg nach oben frei – dann wird neu gewählt.
 * Liest nur, ohne Passwort.
 */
final class AndererTresor {
    /** Leer = gefunden, sonst der Grund: KEINER, DARIN (Ordner im Tresor), DERSELBE (der verbundene), MEHRERE. */
    final String grund;
    final String pfad, kennung;
    final Ablage ablage;
    final List<String> namen;

    private AndererTresor(String grund, String pfad, String kennung, Ablage ablage, List<String> namen) { this.grund = grund; this.pfad = pfad; this.kennung = kennung; this.ablage = ablage; this.namen = namen; }
    private static AndererTresor nicht(String grund, List<String> namen) { return new AndererTresor(grund, "", "", null, namen); }

    static AndererTresor finden(Ablage gewaehlt, String name, String verbunden) throws IOException {
        Hauptordner.Ergebnis e = Hauptordner.suchen(gewaehlt, name);
        List<String> pfade = new ArrayList<>();
        if (e.gefunden()) pfade.add(e.pfad); else if (Hauptordner.MEHRERE.equals(e.art)) pfade.addAll(e.kandidaten);
        else return nicht(Hauptordner.UNTERORDNER.equals(e.art) ? "DARIN" : "KEINER", new ArrayList<>());
        List<AndererTresor> andere = new ArrayList<>(), mitFach = new ArrayList<>(); List<String> namen = new ArrayList<>();
        for (String p : pfade) {
            Ablage a = p.isEmpty() ? gewaehlt : new UnterAblage(gewaehlt, p); String id = TresorOrdner.kennung(a);
            if (id.equals(verbunden)) continue;
            AndererTresor t = new AndererTresor("", p, id, a, new ArrayList<>()); andere.add(t); namen.add(p);
            if (a.gibtEs("Tresorordner/fach-" + Fach.EINGANG_PRIVATE_AKTE.slug + ".json")) mitFach.add(t);
        }
        if (andere.isEmpty()) return nicht("DERSELBE", new ArrayList<>());
        if (andere.size() == 1) return andere.get(0);
        return mitFach.size() == 1 ? mitFach.get(0) : nicht("MEHRERE", namen);
    }
}

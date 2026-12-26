package de.familyprojekt.privateakte;

import de.familyprojekt.tresor.Ablage;
import de.familyprojekt.tresor.Fach;
import de.familyprojekt.tresor.TresorOrdner;
import java.io.IOException;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

/**
 * Halbes Inhaltsverzeichnis im Pro-Tresor (0.9.71; bis 0.9.70 blieb ein Fach danach dauerhaft unlesbar): Die Akte öffnet jeden Tresor über diese Klasse. Sie erlaubt dem Paket, den Stand davor zu nehmen, und
 * reicht dafür jeden Hinweis an die Oberfläche weiter – nie still. Dateien ohne Eintrag werden nur genannt; eingetragen werden sie allein dadurch, dass der Absender sie noch einmal gibt. Gelöscht wird nichts.
 */
final class TresorBefund {
    /** Eigenes Eingangsfach und die Fächer, in die die Akte weitergibt (`PaTresorPlugin.senden`). */
    private static final List<Fach> FAECHER = Arrays.asList(Fach.EINGANG_PRIVATE_AKTE, Fach.EINGANG_BOOKLEDGER, Fach.EINGANG_FAMILIENAKTE, Fach.EINGANG_PRIVATE_BRAIN);
    private TresorBefund() { }

    static TresorOrdner oeffnen(Ablage ablage, CharSequence passwort) throws IOException {
        TresorOrdner t = TresorOrdner.oeffnen(ablage, Fach.PRIVATE_AKTE_APP, passwort);
        t.heilenErlauben();
        return t;
    }
    /** Satz für den nächsten Versuch im Passwort-Dialog; null = kein falsches Passwort, sondern ein anderer Fehler. Ein halber Passwort-Platz (Schreiben abgebrochen) kann der Grund sein, darum der Zusatz. */
    static String nochmal(Exception e) {
        if (!"TRESOR_PASSWORT_FALSCH".equals(e.getMessage())) return null;
        return "Das Passwort passt nicht." + (TresorOrdner.PasswortFalsch.mitHalbemPlatz(e) ? " Im Tresor ist außerdem ein Passwort nicht lesbar, weil das Schreiben abgebrochen ist. Bist du sicher, dass es stimmt, versuche das vorherige." : "");
    }
    /** Für jede Antwort an die Oberfläche; sie zeigt jeden Hinweis einmal. */
    static List<Map<String, Object>> hinweise(TresorOrdner t) { return t == null ? new ArrayList<>() : t.alleHinweise(); }

    /** Dateien ohne Eintrag in den Fächern, in denen ein Stand unlesbar war oder ist. Teuer auf der SD-Karte: nur auf einen Tipp. */
    static List<Map<String, Object>> ohneEintrag(TresorOrdner t) throws IOException {
        Set<Object> gemeldet = new HashSet<>(); for (Map<String, Object> h : hinweise(t)) gemeldet.add(h.get("fach"));
        List<Map<String, Object>> aus = new ArrayList<>();
        for (Fach f : FAECHER) {
            if (!t.fachBekannt(f.slug) || !gemeldet.contains(f.slug) && !t.hatBeiseite(f.slug)) continue;
            for (Map<String, Object> m : t.ohneEintrag(f.slug)) { Map<String, Object> n = new LinkedHashMap<>(m); n.put("ordner", f.ordner); n.put("eingang", f == Fach.EINGANG_PRIVATE_AKTE); aus.add(n); }
        }
        return aus;
    }
}

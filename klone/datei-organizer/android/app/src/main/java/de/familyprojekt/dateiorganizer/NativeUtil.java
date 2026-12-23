package de.familyprojekt.dateiorganizer;

import java.util.Locale;

/** Kleine Helfer der Hülle. Rein, ohne Android, in JVM-Proben geprüft (NativeUtilTest). */
final class NativeUtil {
    /** Lesestück für die Brücke (1 MiB, wie im Ordnerweg der Familienakte und in src/quellen.ts STUECK). */
    static final int STUECK = 1024 * 1024;
    /** Größte Datei, die die Seite über die Brücke schreiben darf (organizer-index.json mit Text). */
    static final long MAX_SCHREIBEN = 64L * 1024 * 1024;
    private NativeUtil() { }

    static String hex(byte[] value) {
        StringBuilder out = new StringBuilder(value.length * 2);
        for (byte b : value) out.append(String.format(Locale.ROOT, "%02x", b & 255));
        return out.toString();
    }

    /**
     * Zahl aus einem Brücken-Aufruf. Nie Capacitors getLong für kleine Zahlen: die kommen aus dem JSON als Integer an, getLong
     * gibt dann den Ersatzwert zurück (Familienakte, Gerätetest 11.11.2026: „Größe -1 statt 0“). Darum jede Zahl annehmen.
     */
    static long zahl(Object wert, long ersatz) {
        if (!(wert instanceof Number)) return ersatz;
        double d = ((Number) wert).doubleValue();
        if (!Double.isFinite(d) || d != Math.rint(d)) return ersatz;
        return ((Number) wert).longValue();
    }

    /** Relativer Pfad im gewählten Ordner: Teile mit „/“, keine leeren Teile, kein „.“/„..“, keine Steuerzeichen. "" = Wurzel. */
    static boolean pfadGueltig(String pfad) {
        if (pfad == null) return false;
        if (pfad.isEmpty()) return true;
        if (pfad.length() > 4096) return false;
        for (String teil : pfad.split("/", -1)) if (!nameGueltig(teil)) return false;
        return true;
    }
    static boolean nameGueltig(String name) {
        return name != null && !name.isEmpty() && name.length() <= 255 && !name.equals(".") && !name.equals("..")
            && !name.contains("/") && !name.contains("\\") && !name.matches(".*\\p{Cntrl}.*");
    }
    /** Schreiben ist nur für eine Datei direkt im gewählten Ordner erlaubt (organizer-index.json), nie in Unterordnern. */
    static boolean schreibNameGueltig(String name) {
        return nameGueltig(name) && name.endsWith(".json") && !name.startsWith(".");
    }

    /** Arbeitsordner (Klaus 14.11.: „nur das Laufwerk wählen, der richtige Ordner entsteht von selbst“). Gleich in DesktopOrdner und src/arbeit.ts. */
    static final String ARBEIT = "Datei-Organizer-Arbeit";
    /** Ein Arbeitsplatz (Klaus 03.12.2026): der Arbeitsordner liegt im gemeinsamen Pro-Tresor; fehlt der, entsteht dieser Ordner. Gleich in DesktopOrdner. */
    static final String FAMILY = "Family_Projekt_de";
    /** Fester Backup-Ordner (Klaus 03.12.2026: „nur den Speicher wählen“). Gleich in DesktopOrdner und lib/organizer-sicherung.ts. */
    static final String BACKUP = "Datei-Organizer-Backup";
    /** Schreiben: eine .json direkt im Ordner (organizer-index.json), eine .json direkt im Arbeitsordner (auch <Tresor>/Datei-Organizer-Arbeit/…)
     *  oder ein eigenes Backup direkt im Backup-Ordner – sonst nichts, nie tiefer. */
    static boolean schreibPfadGueltig(String pfad) {
        if (schreibNameGueltig(pfad)) return true;
        if (pfad == null) return false;
        String[] t = pfad.split("/", -1);
        if (t.length == 2 && ARBEIT.equals(t[0])) return schreibNameGueltig(t[1]);
        if (t.length == 3 && ARBEIT.equals(t[1])) return nameGueltig(t[0]) && !t[0].startsWith(".") && schreibNameGueltig(t[2]);
        if (t.length == 2 && BACKUP.equals(t[0])) return sicherungsName(t[1]);
        return false;
    }

    /** Backup des Organizers (0.4.36): „Datei-Organizer_Sicherung_<Zeit>[_n].json“ direkt im gewählten Ordner. Nur solche Dateien darf die
     *  App am zweiten Ort wieder löschen (ältere eigene Backups aufräumen). Gleich in DesktopOrdner und lib/organizer-sicherung.ts. */
    static boolean sicherungsName(String name) {
        return name != null && name.matches("Datei-Organizer_Sicherung_[0-9TZ_-]{10,40}(_[0-9]{1,3})?\\.json");
    }

    /** Klaus' eigene Apps unter lausiklauskn-png.github.io dürfen auch ohne Tipp im Browser geöffnet werden. */
    static boolean eigeneAdresse(String scheme, String host) {
        return "https".equals(scheme) && "lausiklauskn-png.github.io".equals(host);
    }

    /** Zwischenkopie von „Speichern unter …“: nach einem Absturz blieb sie als lesbare Datei im Zwischenspeicher liegen (HS5 23.12.2026, Fund Workflow PDF Pro).
     *  Geräumt wird beim Start, was älter als ein Tag ist (oder weit in der Zukunft, verstellte Uhr) – jünger bleibt, ein offener Dialog braucht sie noch. */
    static int zwischenkopienRaeumen(java.io.File cache, long jetzt) {
        int n = 0;
        java.io.File[] alle = cache == null ? null : new java.io.File(cache, "speichern").listFiles();
        if (alle != null) for (java.io.File f : alle) {
            long t = f.lastModified(), tag = 24L * 3600_000L;
            if (f.isFile() && (t < jetzt - tag || t > jetzt + tag) && f.delete()) n++;
        }
        return n;
    }
}

package de.familyprojekt.privateakte;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.regex.Pattern;
import javax.crypto.Cipher;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;

/**
 * Wartende Meldungen der gewählten Bank-App (Haushaltsbuch, Klaus 24.12.2026), ohne Android prüfbar. Aufgehoben wird nur, was nach einer Kartenzahlung mit Betrag aussieht;
 * Einmal-Codes und TANs nie. Auf dem Gerät liegt die Liste verschlüsselt (AES-GCM, Schlüssel im Schlüsselspeicher von Android), höchstens {@link #HOECHSTENS} Stück.
 */
final class BankMeldungen {
    static final int HOECHSTENS = 300, LANG = 400;
    private static final Pattern GELD = Pattern.compile("\\d[.,]\\d{2}(?!\\d)");
    private static final Pattern NIE = Pattern.compile("\\btan\\b|\\bpin\\b|passwort|sicherheitscode|einmal-?\\s?(?:code|passwort)|freigabe|freigeben", Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE);
    /** Kennung, Titel, Text, Zeit der Meldung */
    static final class Eintrag { final String id, titel, text; final long zeit; Eintrag(String id, String titel, String text, long zeit) { this.id = id; this.titel = titel; this.text = text; this.zeit = zeit; } }
    private final Map<String, Eintrag> liste = new LinkedHashMap<>();

    static boolean brauchbar(String titel, String text) { String t = titel + "\n" + text; return GELD.matcher(t).find() && !NIE.matcher(t).find(); }
    private static String kurz(CharSequence t) { String s = t == null ? "" : t.toString().replaceAll("[\\p{Cntrl}\\s]+", " ").trim(); return s.length() > LANG ? s.substring(0, LANG) : s; }
    /** Android meldet dieselbe Mitteilung oft mehrmals (Aktualisierung, Neustart des Dienstes): derselbe Text binnen einer Minute ist eine. */
    boolean dazu(CharSequence titel, CharSequence text, long zeit) {
        String a = kurz(titel), b = kurz(text); if (!brauchbar(a, b)) return false;
        String id = Long.toString(zeit, 36) + "-" + Integer.toHexString((a + "\n" + b).hashCode()); if (liste.containsKey(id)) return false;
        for (Eintrag e : liste.values()) if (Math.abs(e.zeit - zeit) < 60000 && e.titel.equals(a) && e.text.equals(b)) return false;
        liste.put(id, new Eintrag(id, a, b, zeit)); while (liste.size() > HOECHSTENS) liste.remove(liste.keySet().iterator().next()); return true;
    }
    List<Eintrag> alle() { return new ArrayList<>(liste.values()); }
    boolean weg(List<String> ids) { return liste.keySet().removeAll(ids); }
    int zahl() { return liste.size(); }

    /** Eine Zeile je Meldung, mit Tab getrennt; Tabs und Umbrüche kommen in den Texten nicht vor (`kurz`). */
    byte[] schreiben(SecretKey schluessel) throws GeneralSecurityException {
        StringBuilder s = new StringBuilder("1\n"); for (Eintrag e : liste.values()) s.append(e.id).append('\t').append(String.format(Locale.ROOT, "%d", e.zeit)).append('\t').append(e.titel).append('\t').append(e.text).append('\n');
        Cipher c = Cipher.getInstance("AES/GCM/NoPadding"); c.init(Cipher.ENCRYPT_MODE, schluessel); byte[] iv = c.getIV(), zu = c.doFinal(s.toString().getBytes(StandardCharsets.UTF_8)), aus = new byte[1 + iv.length + zu.length];
        aus[0] = (byte) iv.length; System.arraycopy(iv, 0, aus, 1, iv.length); System.arraycopy(zu, 0, aus, 1 + iv.length, zu.length); return aus;
    }
    static BankMeldungen lesen(byte[] b, SecretKey schluessel) throws GeneralSecurityException, IOException {
        BankMeldungen m = new BankMeldungen(); if (b == null || b.length == 0) return m; int n = b[0]; if (n < 12 || n > 16 || b.length < 1 + n + 16) throw new IOException("BESCHAEDIGT");
        Cipher c = Cipher.getInstance("AES/GCM/NoPadding"); c.init(Cipher.DECRYPT_MODE, schluessel, new GCMParameterSpec(128, Arrays.copyOfRange(b, 1, 1 + n)));
        for (String z : new String(c.doFinal(b, 1 + n, b.length - 1 - n), StandardCharsets.UTF_8).split("\n")) { String[] f = z.split("\t", -1); if (f.length == 4) try { m.liste.put(f[0], new Eintrag(f[0], f[2], f[3], Long.parseLong(f[1]))); } catch (NumberFormatException ignored) { /* Zeile weg, die übrigen bleiben */ } }
        return m;
    }
}

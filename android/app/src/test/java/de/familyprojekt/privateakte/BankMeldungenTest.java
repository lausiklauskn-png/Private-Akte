package de.familyprojekt.privateakte;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertTrue;
import static org.junit.Assert.fail;

import java.util.Arrays;
import java.util.Collections;
import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;
import org.junit.Test;

/** Wartende Meldungen der Bank-App: was aufgehoben wird, was nie, verschlüsselt hin und zurück. Alles erfunden. */
public class BankMeldungenTest {
    private static final SecretKey K = new SecretKeySpec(new byte[32], "AES");
    @Test public void nurZahlungenMitBetrag() {
        assertTrue(BankMeldungen.brauchbar("Kartenzahlung autorisiert", "12,34 EUR, MARKT MUSTER")); assertFalse(BankMeldungen.brauchbar("Neue Nachricht", "Ihr Postfach ist voll"));
        for (String t : new String[] {"Ihre TAN 123456 für 12,34 EUR", "Freigabe für 12,34 EUR", "Einmal-Code 4711 für 12,34 EUR", "PIN geändert 1.00"}) assertFalse(t, BankMeldungen.brauchbar("Bank", t));
    }
    @Test public void dieselbeMeldungNurEinmalAberZweiGleicheEinkaeufeSindZwei() {
        BankMeldungen m = new BankMeldungen(); assertTrue(m.dazu("Kartenzahlung", "5,00 EUR, MARKT", 1000)); assertFalse(m.dazu("Kartenzahlung", "5,00 EUR, MARKT", 1000)); assertFalse(m.dazu("Kartenzahlung", "5,00 EUR, MARKT", 9000)); assertTrue(m.dazu("Kartenzahlung", "5,00 EUR, MARKT", 200000)); assertEquals(2, m.zahl());
    }
    @Test public void verschluesseltHinUndZurueck() throws Exception {
        BankMeldungen m = new BankMeldungen(); m.dazu("Karten\tzahlung", "5,00 EUR,\nBÄCKEREI MUSTER", 1000); m.dazu("Kartenzahlung", "6,00 EUR", 2000); byte[] b = m.schreiben(K);
        assertFalse(new String(b, "ISO-8859-1").contains("5,00")); BankMeldungen z = BankMeldungen.lesen(b, K); assertEquals("5,00 EUR, BÄCKEREI MUSTER", z.alle().get(0).text); assertEquals(1000, z.alle().get(0).zeit);
        assertTrue(z.weg(Collections.singletonList(z.alle().get(0).id))); assertEquals(1, z.zahl()); assertFalse(z.weg(Arrays.asList("gibt es nicht")));
        b[b.length - 1] ^= 1; try { BankMeldungen.lesen(b, K); fail("verändert, aber angenommen"); } catch (java.security.GeneralSecurityException erwartet) { /* gut */ }
    }
    @Test public void nieMehrAlsDieGrenze() { BankMeldungen m = new BankMeldungen(); for (int i = 0; i < 400; i++) m.dazu("Karte", "1,00 EUR " + i, i); assertEquals(BankMeldungen.HOECHSTENS, m.zahl()); assertEquals(100, m.alle().get(0).zeit); }
}

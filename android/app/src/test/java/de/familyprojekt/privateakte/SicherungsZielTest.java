package de.familyprojekt.privateakte;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertNotEquals;
import static org.junit.Assert.assertTrue;

import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import org.junit.Test;

/** Welcher Grund genannt wird, wenn mehreres zugleich nicht geht (0.9.70), und dass ein lesbarer Ordner immer zählt (0.9.80). Ohne Gerät; ob Android die Angaben richtig liefert, zeigt erst ein echter Datenträger. */
public class SicherungsZielTest {
    private static final String SSD = "0E59-8A6D"; private static final List<String> NUR_KARTE = Collections.singletonList("1A2B-3C4D");
    /** Die Regel bis 0.9.79, für die Gegenprobe: nur Androids Liste, und sie zuerst. */
    private static String alt(boolean lesbar, boolean freigabe, List<String> gemeldet) { return !gemeldet.contains(SSD) ? SicherungsZiel.SPEICHER_FEHLT : !freigabe ? SicherungsZiel.FREIGABE_FEHLT : !lesbar ? SicherungsZiel.ORDNER_FEHLT : SicherungsZiel.DA; }

    @Test public void lesbarIstDaAuchWennAndroidDenDatentraegerNichtNennt() {
        assertEquals(SicherungsZiel.DA, SicherungsZiel.stand(true, true, SicherungsZiel.bekannt(SSD, NUR_KARTE, null)));
        assertNotEquals("Gegenprobe: die alte Regel sagt hier „nicht eingesteckt“", SicherungsZiel.DA, alt(true, true, NUR_KARTE));
    }
    @Test public void unterStorageGenannteZaehlenAlsEingesteckt() {
        String[] storage = {"emulated", "self", "0e59-8a6d"}; assertTrue(SicherungsZiel.bekannt(SSD, NUR_KARTE, storage));
        assertEquals("steckt, aber der Ordner fehlt", SicherungsZiel.ORDNER_FEHLT, SicherungsZiel.stand(false, true, SicherungsZiel.bekannt(SSD, NUR_KARTE, storage)));
        assertEquals("Gegenprobe", SicherungsZiel.SPEICHER_FEHLT, alt(false, true, NUR_KARTE));
    }
    @Test public void nichtEingestecktNurWennNiemandIhnKennt() {
        assertFalse(SicherungsZiel.bekannt(SSD, NUR_KARTE, new String[] {"emulated", "1A2B-3C4D"})); assertFalse(SicherungsZiel.bekannt(SSD, Collections.<String>emptyList(), null));
        assertTrue(SicherungsZiel.bekannt(SSD, Arrays.asList("1A2B-3C4D", "0e59-8a6d"), null));
        assertEquals(SicherungsZiel.SPEICHER_FEHLT, SicherungsZiel.stand(false, false, false)); assertEquals(SicherungsZiel.SPEICHER_FEHLT, SicherungsZiel.stand(false, true, false));
    }
    @Test public void ohneFreigabeNichtsUeberDenOrdner() { assertEquals(SicherungsZiel.FREIGABE_FEHLT, SicherungsZiel.stand(false, false, true)); assertEquals(SicherungsZiel.FREIGABE_FEHLT, SicherungsZiel.stand(true, false, true)); }
    @Test public void nurDerOrdnerFehlt() { assertEquals(SicherungsZiel.ORDNER_FEHLT, SicherungsZiel.stand(false, true, true)); }
    @Test public void ohneNamenStehtDieKennungDa() { assertEquals("USB-Speicher (0E59-8A6D)", SicherungsZiel.ohneNamen("0e59-8a6d")); }
}

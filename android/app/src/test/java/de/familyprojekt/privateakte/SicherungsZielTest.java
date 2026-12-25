package de.familyprojekt.privateakte;

import static org.junit.Assert.assertEquals;

import org.junit.Test;

/** Welcher Grund genannt wird, wenn mehreres zugleich nicht geht (0.9.70). Ohne Gerät; ob Android die drei Angaben richtig liefert, zeigt erst ein echter Datenträger. */
public class SicherungsZielTest {
    @Test public void allesDa() { assertEquals(SicherungsZiel.DA, SicherungsZiel.stand(true, true, true)); }
    @Test public void ohneDatentraegerZaehltNurDas() { assertEquals(SicherungsZiel.SPEICHER_FEHLT, SicherungsZiel.stand(false, false, false)); assertEquals(SicherungsZiel.SPEICHER_FEHLT, SicherungsZiel.stand(false, true, false)); }
    @Test public void ohneFreigabeNichtsUeberDenOrdner() { assertEquals(SicherungsZiel.FREIGABE_FEHLT, SicherungsZiel.stand(true, false, false)); }
    @Test public void nurDerOrdnerFehlt() { assertEquals(SicherungsZiel.ORDNER_FEHLT, SicherungsZiel.stand(true, true, false)); }
}

package de.familyprojekt.privateakte;

import android.content.Context;
import android.content.pm.PackageManager;
import android.content.pm.ServiceInfo;
import android.util.Log;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;
import androidx.test.uiautomator.UiDevice;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.util.List;
import org.junit.After;
import org.junit.Test;
import org.junit.runner.RunWith;
import static org.junit.Assert.*;

/**
 * Bank-Mitteilungen in einem echten Android (Emulator): der Dienst, der Schlüsselspeicher und die Mitteilungen sind echt, die Texte erfunden. Als „Bank-App“ dient die Shell
 * (`cmd notification post`); Texte ohne Leerzeichen, weil der Befehl hier keine Anführungszeichen kennt. Lauf: tools/ci/paket-emulator.sh. Kein echtes Gerät, keine echte Bank.
 */
@RunWith(AndroidJUnit4.class)
public final class BankMeldungDienstTest {
    private static final String SHELL = "com.android.shell", FREMD = "test.example.bank";
    private final Context c = InstrumentationRegistry.getInstrumentation().getTargetContext();
    private final UiDevice geraet = UiDevice.getInstance(InstrumentationRegistry.getInstrumentation());
    private final String dienst = BankAblage.dienst(c).flattenToString();

    private String sh(String b) throws Exception { return geraet.executeShellCommand(b).trim(); }
    private void melden(String marke, String text) throws Exception {
        sh("cmd notification post -t Kartenzahlung " + marke + " " + text); String alle = "";
        for (int i = 0; i < 20; i++) { alle = sh("dumpsys notification --noredact"); if (alle.contains(marke)) return; Thread.sleep(250); } fail("Android zeigt die Mitteilung nicht an: " + marke);
    }
    /** Ist der Dienst gerade mit Android verbunden? Ohne das sagte „nichts gespeichert“ nichts aus. */
    private boolean verbunden() throws Exception { String d = sh("dumpsys notification"); int a = d.indexOf("Live notification listeners"); if (a < 0) return false; int e = d.indexOf("Snoozed notification listeners", a); return d.substring(a, e < 0 ? Math.min(d.length(), a + 3000) : e).contains("BankMeldungDienst"); }
    private void warteVerbunden(boolean soll) throws Exception { for (int i = 0; i < 60; i++) { if (verbunden() == soll) return; Thread.sleep(500); } fail(soll ? "Dienst wurde nie verbunden" : "Dienst ist nach dem Ausschalten noch verbunden"); }
    private List<BankMeldungen.Eintrag> warte(int zahl) throws Exception { List<BankMeldungen.Eintrag> l = null; for (int i = 0; i < 40; i++) { l = BankAblage.alle(c); if (l.size() >= zahl) break; Thread.sleep(250); } assertEquals("wartende Mitteilungen", zahl, l.size()); return l; }
    private void nichts(String wann) throws Exception { Thread.sleep(4000); assertTrue(wann + ": nichts aufgehoben", BankAblage.alle(c).isEmpty()); assertFalse(wann + ": keine Datei", BankAblage.datei(c).exists()); Log.i("PA-Bank", wann + ": nichts gelesen, keine Datei"); }

    @After public void aufraeumen() throws Exception { sh("cmd notification disallow_listener " + dienst); BankAblage.schalten(c, "", ""); }

    @Test public void liestNurDieGewaehlteAppUndNurNachDemEinschalten() throws Exception {
        PackageManager pm = c.getPackageManager(); ServiceInfo ab = pm.getServiceInfo(BankAblage.dienst(c), PackageManager.MATCH_DISABLED_COMPONENTS);
        assertFalse("ab Werk abgeschaltet", ab.enabled); assertEquals("", BankAblage.paket(c)); melden("pa1", "1,11EUR,MARKTEINS"); nichts("ab Werk");

        // Erlaubt und verbunden, gewählt ist eine andere App
        BankAblage.schalten(c, FREMD, "Fremd"); sh("cmd notification allow_listener " + dienst); warteVerbunden(true); melden("pa2", "2,22EUR,MARKTZWEI"); nichts("andere App gewählt, Dienst verbunden");

        // Aus und mit der richtigen App wieder an: dieselbe Art Mitteilung kommt jetzt an (Gegenprobe zu eben), auch was noch in der Leiste steht
        BankAblage.schalten(c, "", ""); warteVerbunden(false); BankAblage.schalten(c, SHELL, "Shell"); warteVerbunden(true); List<BankMeldungen.Eintrag> l = warte(2);
        melden("pa3", "3,33EUR,MARKTDREI"); l = warte(3); assertEquals("Kartenzahlung", l.get(2).titel); assertEquals("3,33EUR,MARKTDREI", l.get(2).text); Log.i("PA-Bank", "gewählte App: 3 aufgehoben");
        melden("pa4", "TAN:123456,4,44EUR"); melden("pa5", "Freigabe,5,55EUR"); melden("pa7", "smsTAN:483920,5,55EUR"); melden("pa8", "MUSTERSHOP:483920,5,55EUR"); melden("pa9", "5,55EUR,bestätigen"); Thread.sleep(3000); assertEquals("Codes und Freigaben nie", 3, BankAblage.alle(c).size());
        byte[] b = Files.readAllBytes(BankAblage.datei(c).toPath()); String roh = new String(b, StandardCharsets.ISO_8859_1); assertFalse("verschlüsselt", roh.contains("MARKT") || roh.contains("3,33")); assertTrue("nicht im Backup", BankAblage.datei(c).getPath().startsWith(c.getNoBackupFilesDir().getPath()));

        // Ausschalten löscht das Wartende und trennt den Dienst, obwohl die Erlaubnis in Android noch steht
        BankAblage.schalten(c, "", ""); warteVerbunden(false); assertEquals(PackageManager.COMPONENT_ENABLED_STATE_DISABLED, pm.getComponentEnabledSetting(BankAblage.dienst(c))); melden("pa6", "6,66EUR,MARKTSECHS"); nichts("nach dem Ausschalten");

        // Kommt eine Mitteilung genau im Augenblick des Ausschaltens an, findet sie keine Wahl mehr
        BankAblage.dazu(c, SHELL, "Kartenzahlung", "7,77 EUR, MARKT", 1); nichts("verspätet nach dem Ausschalten");
    }
}

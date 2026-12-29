package de.familyprojekt.privateakte;

import android.content.Context;
import android.content.Intent;
import android.util.Log;
import android.webkit.WebView;
import androidx.test.core.app.ActivityScenario;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;
import androidx.test.uiautomator.UiDevice;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;
import org.junit.Test;
import org.junit.runner.RunWith;
import static org.junit.Assert.*;

/**
 * Verbinden ohne Ziffern (0.9.78) in einem echten Android: wer keinen Absender nennt (hier die Shell), wird abgewiesen; ein Angebot mit bekanntem Absender kommt genau einmal in der Seite an und fragt dort.
 * Der Absender ist hier diese App selbst (gleicher Prüfschlüssel), nicht Mein Rezeptbuch; der Schlüssel ist erfunden. Lauf: tools/ci/paket-emulator.sh. Kein echtes Gerät.
 */
@RunWith(AndroidJUnit4.class)
public final class ListeAnnehmenEmulatorTest {
    private static final String MARKE = "PA-Liste", L = "0123456789abcdef".repeat(4), S = "https://dateien.example";
    private final Context c = InstrumentationRegistry.getInstrumentation().getTargetContext();
    private MainActivity app;

    private String js(String code) throws Exception {
        CountDownLatch f = new CountDownLatch(1); AtomicReference<String> w = new AtomicReference<>(); WebView v = app.getBridge().getWebView();
        app.runOnUiThread(() -> v.evaluateJavascript(code, r -> { w.set(r); f.countDown(); })); assertTrue("WebView antwortet nicht", f.await(30, TimeUnit.SECONDS)); return w.get();
    }
    private void warte(String code, int sek) throws Exception { long ende = System.nanoTime() + TimeUnit.SECONDS.toNanos(sek); while (!"true".equals(js("!!(" + code + ")"))) { if (System.nanoTime() > ende) fail("Zeit abgelaufen: " + code); Thread.sleep(300); } }

    @Test public void nurMitAbsenderUndNurEinmal() throws Exception {
        org.junit.Assume.assumeTrue("nur über tools/ci/paket-emulator.sh", InstrumentationRegistry.getArguments().getString("liste") != null);
        String am = UiDevice.getInstance(InstrumentationRegistry.getInstrumentation()).executeShellCommand("am start -n " + c.getPackageName() + "/" + ListeAnnehmen.class.getName() + " --ei v 1 --es liste " + L + " --es server " + S);
        assertTrue("die Shell erreicht die Stelle: " + am, am.contains("Starting: Intent") && !am.contains("Error")); Thread.sleep(3000); assertFalse("ohne Absender abgewiesen", ListeAnnehmen.wartet()); Log.i(MARKE, "ohne Absender abgewiesen");
        try (ActivityScenario<MainActivity> s = ActivityScenario.launch(MainActivity.class)) {
            s.onActivity(a -> app = a); warte("document.querySelector('#echt')?.dataset.bereit==='1'&&window.hbAngebot", 180); assertEquals("nichts zu fragen", "false", js("!!document.querySelector('#fremdfrage')"));
            app.runOnUiThread(() -> app.startActivityForResult(new Intent(c, ListeAnnehmen.class).putExtra("v", 1).putExtra("liste", L).putExtra("server", S), 77));
            warte("/Einkaufsliste verbinden/.test(document.querySelector('#fremdfrage')?.textContent||'')", 30); assertFalse("danach liegt es nicht mehr hier", ListeAnnehmen.wartet()); assertNull(ListeAnnehmen.abholen()); Log.i(MARKE, "mit Absender: die Seite fragt");
            js("document.querySelector('[data-ff=nein]').click();true"); warte("!document.querySelector('#fremdfrage')", 10);
            app.runOnUiThread(() -> app.startActivityForResult(new Intent(c, ListeAnnehmen.class).putExtra("v", 1).putExtra("liste", "kurz").putExtra("server", S), 78)); Thread.sleep(2500); assertEquals("Unbrauchbares fragt nicht", "false", js("!!document.querySelector('#fremdfrage')"));
            Log.i(MARKE, "Unbrauchbares abgewiesen, danach frei");
        }
    }
}

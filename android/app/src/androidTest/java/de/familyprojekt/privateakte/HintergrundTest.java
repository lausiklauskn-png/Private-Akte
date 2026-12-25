package de.familyprojekt.privateakte;

import android.os.ParcelFileDescriptor;
import android.util.Log;
import android.webkit.WebView;
import androidx.test.core.app.ActivityScenario;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;
import java.io.FileInputStream;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;
import org.json.JSONArray;
import org.json.JSONObject;
import org.junit.Test;
import org.junit.runner.RunWith;
import static org.junit.Assert.*;

/**
 * Legt die Akte weiter ab, wenn eine andere App vorn ist oder der Bildschirm aus ist (0.9.70; am Tablet blieb das Ablegen von 557 Briefen beim dunklen Bildschirm stehen)? Echte WebView, echter Dienst, echter Tresor,
 * erfundene Briefe. Ohne den Baustein friert Android die Seite nach fünf Minuten ein, darum dauert „dunkel“ länger als das. Ein Emulator schläft nicht wie ein Gerät. Lauf: tools/ci/paket-emulator.sh.
 */
@RunWith(AndroidJUnit4.class)
public final class HintergrundTest {
    private static final String MARKE = "PA-Hintergrund";
    private MainActivity app;

    private String js(String code) throws Exception {
        CountDownLatch f = new CountDownLatch(1); AtomicReference<String> w = new AtomicReference<>(); WebView v = app.getBridge().getWebView();
        app.runOnUiThread(() -> v.evaluateJavascript(code, r -> { w.set(r); f.countDown(); })); assertTrue("WebView antwortet nicht", f.await(30, TimeUnit.SECONDS)); return w.get();
    }
    private void warte(String code, int sek) throws Exception { long ende = System.nanoTime() + TimeUnit.SECONDS.toNanos(sek); while (!"true".equals(js("!!(" + code + ")"))) { if (System.nanoTime() > ende) fail("Zeit abgelaufen: " + code + " · " + js("JSON.stringify(window.__hg||null)")); Thread.sleep(300); } }
    private String shell(String befehl) throws Exception { ParcelFileDescriptor p = InstrumentationRegistry.getInstrumentation().getUiAutomation().executeShellCommand(befehl); try (FileInputStream in = new ParcelFileDescriptor.AutoCloseInputStream(p)) { return new String(in.readAllBytes(), StandardCharsets.UTF_8); } }
    private JSONObject stand() throws Exception { return new JSONObject(new JSONArray("[" + js("JSON.stringify(__hg)") + "]").getString(0)); }
    private void messen(String lage, int sekunden) throws Exception {
        int a = stand().getInt("n"); Thread.sleep(sekunden * 1000L); JSONObject b = stand(); int neu = b.getInt("n") - a;
        Log.i(MARKE, lage + ": " + neu + " Briefe in " + sekunden + " s"); assertEquals(lage + ": " + b, "", b.getString("fehler")); assertTrue(lage + ": es wird weiter abgelegt, " + b, neu >= sekunden / 6);
    }

    @Test public void ablegenLaeuftBeiDunklemBildschirmWeiter() throws Exception {
        org.junit.Assume.assumeTrue("nur über tools/ci/paket-emulator.sh", InstrumentationRegistry.getArguments().getString("hintergrund") != null);
        try (ActivityScenario<MainActivity> s = ActivityScenario.launch(MainActivity.class)) {
            s.onActivity(a -> app = a); warte("document.querySelector('#echt')?.dataset.bereit==='1'&&window.ProHintergrund", 180);
            js("window.__hg={n:0,fehler:'',lauf:true,fertig:false};window.__a=hintergrund('ablegen','Private Akte legt ab');(async()=>{try{while(__hg.lauf){const i=__hg.n;await PrivateAkteTresor.ablegen(new File(['Erfundener Brief '+i],'brief_'+i+'.txt',{type:'text/plain'}),{bereich:'Sonstiges'});__hg.n++;__a.stand('noch '+(9999-__hg.n)+' von 9999',__hg.n,9999);await new Promise(r=>setTimeout(r,700));}}catch(e){__hg.fehler=String(e&&e.message||e);}__hg.fertig=true;})();true");
            try {
                warte("__hg.n>2||__hg.fehler", 60); messen("sichtbar", 20);
                assertTrue("der Dienst läuft im Vordergrund", shell("dumpsys activity services de.familyprojekt.hintergrund.ProHintergrundDienst").contains("isForeground=true"));
                shell("input keyevent KEYCODE_HOME"); Thread.sleep(3000); messen("andere App vorn", 40);
                shell("dumpsys battery unplug"); shell("input keyevent KEYCODE_SLEEP"); Thread.sleep(2000); shell("dumpsys deviceidle enable deep"); shell("dumpsys deviceidle force-idle deep");
                String wach = shell("dumpsys power"); assertFalse("Bildschirm ist aus", wach.contains("mWakefulness=Awake")); assertTrue("die App hält den Prozessor wach", wach.contains("pro-hintergrund:aufgabe"));
                messen("Bildschirm aus, erste 5,5 Minuten", 330); messen("Bildschirm aus, danach", 60);
                js("__hg.lauf=false;true"); warte("__hg.fertig", 60); js("__a.ende();true"); Thread.sleep(1500);
                assertFalse("danach darf der Prozessor schlafen", shell("dumpsys power").replaceAll("(?s)Wake Lock Log.*", "").matches("(?s).*PARTIAL_WAKE_LOCK\\s+'pro-hintergrund:aufgabe'.*")); Log.i(MARKE, "danach frei");
            } finally {
                shell("dumpsys deviceidle unforce"); shell("dumpsys battery reset"); shell("input keyevent KEYCODE_WAKEUP"); shell("wm dismiss-keyguard");
                shell("am start -n " + InstrumentationRegistry.getInstrumentation().getTargetContext().getPackageName() + "/de.familyprojekt.privateakte.MainActivity"); Thread.sleep(2000); js("__hg.lauf=false;__a.ende();true");
            }
        }
    }
}

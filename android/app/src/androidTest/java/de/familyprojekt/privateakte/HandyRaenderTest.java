package de.familyprojekt.privateakte;

import android.os.Build;
import android.os.Bundle;
import android.util.Log;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.WebView;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.test.core.app.ActivityScenario;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;
import androidx.test.uiautomator.UiDevice;
import java.io.File;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;
import org.json.JSONArray;
import org.json.JSONObject;
import org.junit.Test;
import org.junit.runner.RunWith;
import static org.junit.Assert.*;

/**
 * Handy-Ränder im Emulator (0.9.62, Muster NativeFreiesFensterTest aus Workflow PDF Pro): hochkant, quer und im freien Fenster liegt die Seite neben
 * Statusleiste, Tasten und Fensterleiste, ohne Lücke und ohne doppelten Rand. Lauf: tools/ci/handy-raender.sh (Schalter für freie Fenster und
 * Neustart des Emulators dort). Kein echtes Gerät, kein Samsung DeX.
 */
@RunWith(AndroidJUnit4.class)
public final class HandyRaenderTest {
    private static final String MARKE = "PA-Raender";
    private final android.app.Instrumentation instr = InstrumentationRegistry.getInstrumentation();
    private final UiDevice geraet = UiDevice.getInstance(instr);
    private final List<String> maengel = new ArrayList<>();
    private MainActivity app;

    private String sh(String b) throws Exception { return geraet.executeShellCommand(b).trim(); }
    private String js(String code) throws Exception {
        CountDownLatch f = new CountDownLatch(1); AtomicReference<String> w = new AtomicReference<>();
        instr.runOnMainSync(() -> app.getBridge().getWebView().evaluateJavascript(code, r -> { w.set(r); f.countDown(); }));
        assertTrue("WebView antwortet nicht", f.await(20, TimeUnit.SECONDS)); return w.get();
    }
    private void warte(String code, int sek) throws Exception {
        long ende = System.nanoTime() + TimeUnit.SECONDS.toNanos(sek);
        while (!"true".equals(js(code))) { if (System.nanoTime() > ende) fail("Zeit abgelaufen: " + code + " · " + js("document.title+' '+document.readyState+' '+(document.body?document.body.innerText.slice(0,200):'')")); Thread.sleep(200); }
    }
    /** Fensterleiste, die unter Android 12/12L als Teil der App im Fenster liegt. */
    private static View leiste(View v) {
        String id = ""; try { if (v.getId() != View.NO_ID) id = v.getResources().getResourceEntryName(v.getId()); } catch (Exception e) { /* ohne Namen */ }
        if (id.equals("caption") && v.getVisibility() == View.VISIBLE && v.getHeight() > 0) return v;
        if (v instanceof ViewGroup && !(v instanceof WebView)) for (int i = 0; i < ((ViewGroup) v).getChildCount(); i++) { View t = leiste(((ViewGroup) v).getChildAt(i)); if (t != null) return t; }
        return null;
    }
    private void messen(String wo) throws Exception {
        Thread.sleep(2000); int[] w = new int[4], f = new int[2], c = {-1, -1}; AtomicReference<Insets> rand = new AtomicReference<>(Insets.NONE);
        instr.runOnMainSync(() -> {
            View d = app.getWindow().getDecorView(), v = app.getBridge().getWebView(); int[] o = new int[2]; v.getLocationInWindow(o);
            w[0] = o[0]; w[1] = o[1]; w[2] = o[0] + v.getWidth(); w[3] = o[1] + v.getHeight(); f[0] = d.getWidth(); f[1] = d.getHeight();
            WindowInsetsCompat i = ViewCompat.getRootWindowInsets(d); if (i != null) rand.set(i.getInsets(WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout()));
            View l = leiste(d); if (l != null) { l.getLocationInWindow(o); c[0] = o[1]; c[1] = o[1] + l.getHeight(); }
        });
        JSONObject a = new JSONObject(new JSONArray("[" + js("(()=>{const m=p=>{const e=document.createElement('div');e.style.cssText='position:fixed;visibility:hidden;padding:'+p;document.body.append(e);const c=getComputedStyle(e),t=[c.paddingTop,c.paddingRight,c.paddingBottom,c.paddingLeft].map(parseFloat);e.remove();return t};"
            + "const k=[...document.querySelectorAll('.kopf button,.kopf a')].map(e=>e.getBoundingClientRect()).filter(r=>r.width>4&&r.height>4);"
            + "return JSON.stringify({env:m('env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)'),sicher:m('var(--sicher-oben) var(--sicher-rechts) var(--sicher-unten) var(--sicher-links)'),kopf:k.length?Math.min(...k.map(r=>r.top)):-1,dpr:devicePixelRatio,css:innerWidth+'x'+innerHeight})})()") + "]").getString(0));
        Insets r = rand.get(); double dpr = a.getDouble("dpr"), kopf = a.getDouble("kopf"); int knopf = (int) Math.round(w[1] + kopf * dpr); List<String> m = new ArrayList<>();
        JSONArray env = a.getJSONArray("env"), sicher = a.getJSONArray("sicher"); int oben = Math.max(r.top, c[1]);
        // Sichtbar frei: wo die Seite anfängt plus das, was sie selbst einrückt (alter Stand)
        double[] ein = new double[4]; for (int i = 0; i < 4; i++) ein[i] = sicher.getDouble(i) * dpr;
        if (w[1] + ein[0] < oben - 2) m.add("OBEN VERDECKT um " + Math.round(oben - w[1] - ein[0]));
        if (f[0] - w[2] + ein[1] < r.right - 2) m.add("RECHTS VERDECKT"); if (f[1] - w[3] + ein[2] < r.bottom - 2) m.add("UNTEN VERDECKT"); if (w[0] + ein[3] < r.left - 2) m.add("LINKS VERDECKT");
        if (w[1] + ein[0] > oben + 2 * dpr || f[0] - w[2] + ein[1] > r.right + 2 * dpr || f[1] - w[3] + ein[2] > r.bottom + 2 * dpr || w[0] + ein[3] > r.left + 2 * dpr) m.add("LEERER ODER DOPPELTER RAND");
        if (c[0] > 1) m.add("FENSTERLEISTE VERSCHOBEN um " + c[0]);
        if (kopf < 0) m.add("KOPF FEHLT"); else if (knopf < oben) m.add("KOPF UNTER DER LEISTE um " + (oben - knopf));
        Log.i(MARKE, wo + " · " + (m.isEmpty() ? "frei" : String.join(" · ", m)) + " · Seite " + w[0] + "," + w[1] + "–" + w[2] + "," + w[3] + " im Fenster " + f[0] + "x" + f[1] + " · Leisten " + r.left + "," + r.top + "," + r.right + "," + r.bottom
            + " · Fensterleiste " + (c[1] < 0 ? "keine" : c[0] + "…" + c[1]) + " · env " + env + " · sicher " + sicher + " · erster Knopf " + knopf + " · css " + a.getString("css"));
        if (!m.isEmpty()) maengel.add(wo + ": " + String.join(", ", m));
        File ort = new File(app.getFilesDir(), "raender"); ort.mkdirs(); geraet.takeScreenshot(new File(ort, wo.replaceAll("[^A-Za-z0-9]+", "-") + ".png"), 0.4f, 80);
    }
    private void groesse(int l, int o, int r, int u) throws Exception { sh("am task resize " + app.getTaskId() + " " + l + " " + o + " " + r + " " + u); }

    @Test public void seiteLiegtNebenAllenLeisten() throws Exception {
        Bundle arg = InstrumentationRegistry.getArguments(); org.junit.Assume.assumeTrue("nur über tools/ci/handy-raender.sh", arg.getString("stand") != null);
        try (ActivityScenario<MainActivity> s = ActivityScenario.launch(MainActivity.class)) {
            s.onActivity(a -> app = a); warte("document.querySelector('#echt')?document.querySelector('#echt').dataset.bereit==='1':false", 120);
            Log.i(MARKE, "Stand " + arg.getString("stand") + " · API " + Build.VERSION.SDK_INT + " · WebView " + js("(navigator.userAgent.match(/Chrome\\/([\\d.]+)/)||[])[1]"));
            // Die Probe gilt nur mit echten drei Tasten: 48 dp hoch, die Wischleiste hat höchstens 24
            AtomicReference<Integer> hoehe = new AtomicReference<>(0);
            instr.runOnMainSync(() -> { WindowInsetsCompat i = ViewCompat.getRootWindowInsets(app.getWindow().getDecorView()); if (i != null) hoehe.set(Math.round(i.getInsets(WindowInsetsCompat.Type.navigationBars()).bottom / app.getResources().getDisplayMetrics().density)); });
            assertTrue("Drei-Tasten-Leiste nicht eingeschaltet, gemeldete Höhe " + hoehe.get() + " dp", hoehe.get() >= 40);
            messen("1 hochkant");
            geraet.setOrientationLeft(); messen("2 quer links"); geraet.setOrientationRight(); messen("3 quer rechts"); geraet.setOrientationNatural(); geraet.waitForIdle();
            // Erst wenn das Zurückdrehen fertig ist: mitten in der Drehung überging Android 16 den Wechsel ins freie Fenster (22.12.2026)
            for (int i = 0; i < 40 && (geraet.getDisplayWidth() > geraet.getDisplayHeight() || app.getResources().getConfiguration().orientation != android.content.res.Configuration.ORIENTATION_PORTRAIT); i++) Thread.sleep(250);
            Thread.sleep(1500);
            int b = geraet.getDisplayWidth(), h = geraet.getDisplayHeight();
            for (int versuch = 1; versuch <= 4 && !app.isInMultiWindowMode(); versuch++) {
                String antwort = sh("am start -n " + app.getPackageName() + "/" + MainActivity.class.getName() + " --windowingMode 5"); for (int i = 0; i < 20 && !app.isInMultiWindowMode(); i++) Thread.sleep(250);
                Log.i(MARKE, "Freies Fenster, Versuch " + versuch + ": " + (app.isInMultiWindowMode() ? "ja" : "nein") + " · " + antwort.replaceAll("\\s+", " "));
            }
            if (!app.isInMultiWindowMode()) fail("Freies Fenster nicht verfügbar");
            groesse(60, 200, b * 3 / 4, h * 2 / 3); Thread.sleep(1500);
            messen("4 freies Fenster"); groesse(40, 160, b - 40, h - 300); messen("5 freies Fenster gross"); js("location.reload();true"); Thread.sleep(2500);
            warte("document.querySelector('#echt')?document.querySelector('#echt').dataset.bereit==='1':false", 90); messen("6 freies Fenster neu geladen");
        }
        assertTrue(maengel.size() + " Mängel:\n" + String.join("\n", maengel), maengel.isEmpty());
    }
}

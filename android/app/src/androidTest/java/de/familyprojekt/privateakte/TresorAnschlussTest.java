package de.familyprojekt.privateakte;

import android.content.Context;
import android.net.Uri;
import android.provider.DocumentsContract;
import android.util.Log;
import android.webkit.WebView;
import androidx.test.core.app.ActivityScenario;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;
import de.familyprojekt.tresor.Fach;
import de.familyprojekt.tresor.SafAblage;
import de.familyprojekt.tresor.TresorOrdner;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.lang.reflect.Field;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;
import org.json.JSONArray;
import org.json.JSONObject;
import org.junit.Test;
import org.junit.runner.RunWith;
import static org.junit.Assert.*;

/**
 * Der eigene Anschluss am Pro-Tresor in der laufenden App (0.9.71): Seite → Brücke → PaTresorPlugin → Tresor-Paket → Androids Speicherzugriff, mit dem Tresor, den das Paket aus 0.9.70 beschädigt hat. Ordnerauswahl und
 * Passwort-Dialog gehören Android und sind übersprungen: der Tresor wird dem Plugin geöffnet übergeben. Gestellter Speicher (ProbeSpeicher), keine SD-Karte. Lauf: tools/ci/paket-emulator.sh.
 */
@RunWith(AndroidJUnit4.class)
public final class TresorAnschlussTest {
    private static final String MARKE = "PA-Tresor", PW = "Passwort-Probe-2026!";
    private final Context ctx = InstrumentationRegistry.getInstrumentation().getTargetContext();
    private MainActivity app;

    private String js(String code) throws Exception {
        CountDownLatch f = new CountDownLatch(1); AtomicReference<String> w = new AtomicReference<>(); WebView v = app.getBridge().getWebView();
        app.runOnUiThread(() -> v.evaluateJavascript(code, r -> { w.set(r); f.countDown(); })); assertTrue("WebView antwortet nicht", f.await(30, TimeUnit.SECONDS)); return w.get();
    }
    private void warte(String code, int sek) throws Exception { long ende = System.nanoTime() + TimeUnit.SECONDS.toNanos(sek); while (!"true".equals(js("!!(" + code + ")"))) { if (System.nanoTime() > ende) fail("Zeit abgelaufen: " + code + " · " + js("JSON.stringify(window.__e||null)")); Thread.sleep(300); } }
    /** Ruft das Plugin so, wie die Seite es ruft. */
    private JSONObject ruf(String was, String args) throws Exception {
        js("window.__e=null;(async()=>{try{window.__e={gut:await paTresor()." + was + "(" + args + ")}}catch(e){window.__e={fehler:String(e&&e.code||e)}}})();true"); warte("window.__e", 60);
        JSONObject r = new JSONObject(new JSONArray("[" + js("JSON.stringify(__e)") + "]").getString(0)); assertFalse(was + ": " + r, r.has("fehler")); return r.optJSONObject("gut") == null ? new JSONObject() : r.getJSONObject("gut");
    }
    private static void weg(File f) { File[] l = f.listFiles(); if (l != null) for (File x : l) weg(x); f.delete(); }
    private static void setze(Object o, String feld, Object wert) throws Exception { Field f = PaTresorPlugin.class.getDeclaredField(feld); f.setAccessible(true); f.set(o, wert); }
    private int dateien(File f) { File[] l = f.listFiles(); if (l == null) return f.isFile() ? 1 : 0; int n = 0; for (File x : l) n += dateien(x); return n; }

    @Test public void beschaedigtesFachGehtInDerAppWiederAuf() throws Exception {
        org.junit.Assume.assumeTrue("nur über tools/ci/paket-emulator.sh", InstrumentationRegistry.getArguments().getString("tresor") != null);
        File ort = new File(ctx.getCacheDir(), ProbeSpeicher.ORDNER + "/tresor"); weg(ort); assertTrue(ort.mkdirs());
        try (InputStream roh = getClass().getResourceAsStream("/tresor-0970-halb.zip"); ZipInputStream z = new ZipInputStream(roh)) {
            for (ZipEntry e; (e = z.getNextEntry()) != null; ) { File f = new File(ort, e.getName()); if (!f.getCanonicalPath().startsWith(ort.getCanonicalPath() + File.separator)) throw new IOException(e.getName()); if (e.isDirectory()) { f.mkdirs(); continue; } f.getParentFile().mkdirs(); try (FileOutputStream o = new FileOutputStream(f)) { byte[] b = new byte[8192]; for (int n; (n = z.read(b)) > 0; ) o.write(b, 0, n); } }
        }
        Uri baum = DocumentsContract.buildTreeDocumentUri(ctx.getPackageName() + ".probe.speicher", "tresor");
        // Gegenprobe: ohne das Heilen bleibt es wie mit 0.9.70
        try (TresorOrdner t = TresorOrdner.oeffnen(new SafAblage(ctx.getContentResolver(), baum), Fach.PRIVATE_AKTE_APP, PW)) { t.verzeichnis(Fach.EINGANG_PRIVATE_AKTE.slug); fail("ohne Heilen lesbar"); } catch (IOException e) { assertEquals("TRESOR_BESCHAEDIGT", e.getMessage()); }
        Log.i(MARKE, "ohne Heilen beschädigt");
        try (ActivityScenario<MainActivity> s = ActivityScenario.launch(MainActivity.class)) {
            s.onActivity(a -> app = a); warte("document.querySelector('#echt')?.dataset.bereit==='1'", 180);
            Object plugin = app.getBridge().getPlugin("PaTresor").getInstance(); Field w = PaTresorPlugin.class.getDeclaredField("worker"); w.setAccessible(true);
            ((ExecutorService) w.get(null)).submit(() -> { EingangAblage a = new EingangAblage(new SafAblage(ctx.getContentResolver(), baum)); setze(plugin, "offen", TresorBefund.oeffnen(a, PW)); setze(plugin, "sicht", a); return null; }).get(60, TimeUnit.SECONDS);
            JSONObject e = ruf("eingang", "{}"); assertEquals(e.toString(), 3, e.getJSONArray("items").length()); assertEquals("beide Fächer gemeldet", 2, e.getJSONArray("tresorHinweise").length()); assertEquals(0, e.getJSONArray("beschaedigt").length());
            warte("document.querySelector('#tresor-befund')&&document.querySelector('#tresor-befund').getClientRects().length&&/nicht lesbar/.test(document.querySelector('#tresor-befund').textContent)", 10); Log.i(MARKE, "Eingang offen, Meldung steht da");
            JSONObject b = e.getJSONArray("items").getJSONObject(0), v = b.getJSONObject("vertrag"); String nr = v.getString("name").replace(".pdf", "");
            assertEquals("Erfundener Brief " + nr, new String(android.util.Base64.decode(ruf("lesen", "{entryId:'" + b.getString("entryId") + "'}").getString("data"), 0), "UTF-8"));
            ruf("quittieren", "{entryId:'" + b.getString("entryId") + "',sha256:'" + v.getString("sha256") + "'}"); assertEquals(2, ruf("eingang", "{}").getJSONArray("items").length());
            assertEquals("Briefe ohne Eintrag werden genannt", 2, ruf("ohneEintrag", "{}").getJSONArray("items").length());
            File beleg = new File(ort, "Eingang-BookLedgerPro/Uebergaben"), staende = new File(ort, "Tresorordner/verzeichnis/eingang-bookledgerpro/private-akte"); assertEquals(3, dateien(beleg));
            for (int i = 0; i < 2; i++) assertEquals("weitergegeben", ruf("senden", "{ziel:'bookledgerpro',transferId:'beleg-2',documentId:'organizer:beleg-2',bezug:'organizer-eins',name:'beleg-2.pdf',mime:'application/pdf',data:btoa('Erfundener Brief beleg-2')}").getString("stand"));
            assertEquals("kein zweites Mal gelegt", 3, dateien(beleg)); int beiseite = 0; for (String n : staende.list()) { assertFalse("nichts Halbes bleibt: " + n, n.startsWith("neu-")); if (n.startsWith("beiseite-abgeschnitten-")) beiseite++; } assertEquals(1, beiseite);
            assertEquals("nur der Brief der Familienakte fehlt noch", 1, ruf("ohneEintrag", "{}").getJSONArray("items").length()); Log.i(MARKE, "weitergegeben ohne Doppel, danach frei");
            ruf("sperren", "{}");
        } finally { weg(ort); }
    }
}

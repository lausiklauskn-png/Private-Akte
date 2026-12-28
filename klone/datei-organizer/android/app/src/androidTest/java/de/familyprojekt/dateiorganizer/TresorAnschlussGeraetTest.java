package de.familyprojekt.dateiorganizer;

import static org.junit.Assert.*;

import android.app.Instrumentation;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.DocumentsContract;
import android.view.View;
import android.view.ViewGroup;
import android.view.inspector.WindowInspector;
import android.widget.EditText;
import android.widget.TextView;
import androidx.test.core.app.ActivityScenario;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;
import de.familyprojekt.tresor.Fach;
import de.familyprojekt.tresor.SafAblage;
import de.familyprojekt.tresor.TresorOrdner;
import de.familyprojekt.tresor.Uebergaben;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;
import org.junit.Test;
import org.junit.runner.RunWith;

/**
 * 0.4.63 im Emulator, über die echte Oberfläche und den echten Passwort-Dialog: Dateien an die Familienakte übergeben, neuesten Stand des
 * Inhaltsverzeichnisses halbieren, Fenster neu, entsperren → der Hinweis erscheint, der Brief davor ist lesbar, erneutes Übergeben macht kein Doppel.
 * Die Gegenseite ist das Tresor-Paket als „familienakte“, nicht die echte App. Nur erfundene Daten.
 */
@RunWith(AndroidJUnit4.class)
public class TresorAnschlussGeraetTest {
    private static final String WORT = "Erfundenes Kennwort 1";
    private final Instrumentation in = InstrumentationRegistry.getInstrumentation();
    private final Context app = in.getTargetContext();
    private final String pruef = in.getContext().getPackageName();

    private String befehl(String mehr) throws Exception {
        String zeile = "am broadcast --include-stopped-packages -n " + pruef + "/de.familyprojekt.dateiorganizer.pruef.PruefBefehl " + mehr;
        try (InputStream i = new ParcelFileDescriptor.AutoCloseInputStream(in.getUiAutomation().executeShellCommand(zeile))) {
            ByteArrayOutputStream aus = new ByteArrayOutputStream(); byte[] b = new byte[4096]; for (int n; (n = i.read(b)) > 0; ) aus.write(b, 0, n);
            String s = aus.toString("UTF-8"); assertTrue(s, s.contains("fertig")); return s;
        }
    }
    private static String js(ActivityScenario<MainActivity> s, String code) throws Exception {
        CountDownLatch da = new CountDownLatch(1); AtomicReference<String> r = new AtomicReference<>();
        s.onActivity(a -> a.getBridge().getWebView().evaluateJavascript(code, w -> { r.set(w); da.countDown(); }));
        assertTrue("keine Antwort der Seite", da.await(20, TimeUnit.SECONDS)); return r.get();
    }
    private static void bis(ActivityScenario<MainActivity> s, String was, String bedingung) throws Exception {
        long ende = System.nanoTime() + TimeUnit.SECONDS.toNanos(120);
        while (System.nanoTime() < ende) { if ("true".equals(js(s, "Boolean(" + bedingung + ")"))) return; Thread.sleep(200); }
        fail(was + " – Seite: " + js(s, "document.body.innerText.slice(0,1500)"));
    }
    private static String da(String waehler) { return "document.querySelector('" + waehler + "')"; }
    private static void tippen(ActivityScenario<MainActivity> s, String waehler) throws Exception { bis(s, waehler + " fehlt", da(waehler) + "&&!" + da(waehler) + ".disabled"); js(s, da(waehler) + ".click();true"); }

    private static <T extends View> T suche(View v, Class<T> art) {
        if (art.isInstance(v)) return art.cast(v);
        if (v instanceof ViewGroup) for (int i = 0; i < ((ViewGroup) v).getChildCount(); i++) { T t = suche(((ViewGroup) v).getChildAt(i), art); if (t != null) return t; }
        return null;
    }
    /** Wartet auf den Passwort-Dialog, dessen Hinweis {@code meldung} enthält, tippt {@code wort} ein und drückt „Entsperren“. */
    private void passwort(String meldung, String wort) throws Exception {
        long ende = System.nanoTime() + TimeUnit.SECONDS.toNanos(60); boolean[] ok = { false }; String[] gesehen = { "" };
        while (!ok[0] && System.nanoTime() < ende) {
            in.runOnMainSync(() -> {
                for (View w : WindowInspector.getGlobalWindowViews()) {
                    View knopf = w.findViewById(android.R.id.button1); EditText feld = suche(w, EditText.class);
                    if (knopf == null || feld == null || !w.isShown()) continue;
                    TextView m = w.findViewById(android.R.id.message); String t = m == null ? "" : m.getText().toString(); gesehen[0] = t;
                    if (meldung == null ? !t.isEmpty() : !t.contains(meldung)) continue;
                    feld.setText(wort); knopf.performClick(); ok[0] = true; return;
                }
            });
            if (!ok[0]) Thread.sleep(200);
        }
        assertTrue("Passwort-Dialog mit „" + meldung + "“ kam nicht, zuletzt: " + gesehen[0], ok[0]);
    }
    private static void bereit(ActivityScenario<MainActivity> s) throws Exception { bis(s, "App startet nicht", da("[data-app-name]") + "&&document.querySelector('nav')"); js(s, "window.confirm=()=>true;true"); }
    private static void entsperrt(ActivityScenario<MainActivity> s) throws Exception { bis(s, "nicht entsperrt", da("[data-tresor-verbindung=offen]")); }
    private static boolean heisst(Map<String, Object> m, String name) { return m.get("vertrag") instanceof Map && name.equals(((Map<?, ?>) m.get("vertrag")).get("name")); }
    private static int zahl(List<Map<String, Object>> l, String name) { int n = 0; for (Map<String, Object> m : l) if (heisst(m, name)) n++; return n; }
    private static String brief(Uebergaben u, String name) throws Exception {
        for (Map<String, Object> m : u.offen()) if (heisst(m, name)) return new String(u.lesen((String) m.get("entryId")), StandardCharsets.UTF_8);
        return null;
    }

    @Test public void halberStandFensterBriefDavorUndKeinDoppel() throws Exception {
        befehl("--es was neu --es app " + app.getPackageName());
        Uri baum = DocumentsContract.buildTreeDocumentUri(pruef + ".speicher", "karte");
        app.getContentResolver().takePersistableUriPermission(baum, Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION);
        try (TresorOrdner fa = TresorOrdner.anlegen(new SafAblage(app.getContentResolver(), baum), Fach.FAMILIENAKTE_APP, WORT)) {
            Uebergaben u = new Uebergaben(fa);
            assertTrue(app.getSharedPreferences("datei-organizer-pro-tresor", 0).edit().putString("uri", baum.toString()).putString("pfad", "").putString("id", fa.id()).putString("ort", "Prüfkarte").commit());
            try (ActivityScenario<MainActivity> s = ActivityScenario.launch(MainActivity.class)) {
                bereit(s); js(s, "localStorage.removeItem('do-tresor-befund-v1');location.hash='ordner';true");
                bis(s, "Dateiwahl fehlt", da("[data-dateien-eingabe]"));
                js(s, "(()=>{const d=new DataTransfer();for(const n of [1,2])d.items.add(new File(['Stadtwerke Beispielstadt GmbH, Brief '+n],'notiz_'+n+'.txt',{type:'text/plain',lastModified:1767225600000}));const e=" + da("[data-dateien-eingabe]") + ";e.files=d.files;e.dispatchEvent(new Event('change',{bubbles:true}));return true})()");
                bis(s, "Dateien nicht eingelesen", "document.body.innerText.includes('notiz_2')"); Thread.sleep(6000); // die Liste ist gemerkt
                js(s, "location.hash='akte';true");
                tippen(s, "[data-tresor-entsperren]");
                passwort(null, "Ganz falsches Wort"); passwort("Das Passwort passt nicht", WORT); entsperrt(s); // neuer Versuch statt Abbruch
                tippen(s, "[data-uebergeben-tresor=familienakte]");
                bis(s, "nicht übergeben", "document.body.innerText.includes('liegen im Pro-Tresor')");
                assertEquals("zwei Briefe und die Sortierung", 3, u.offen().size()); assertEquals("false", js(s, "Boolean(" + da("[data-tresor-befund]") + ")"));

                befehl("--es was halb --es pfad karte/Tresorordner/verzeichnis/eingang-familienakte/datei-organizer");
                s.recreate(); bereit(s); js(s, "location.hash='akte';true");
                tippen(s, "[data-tresor-entsperren]"); passwort(null, WORT);
                bis(s, "Fenster kam nicht", da("[data-tresor-befund]"));
                String t = js(s, da("[data-tresor-befund]") + ".innerText"); assertTrue(t, t.contains("abgeschnitten") && t.contains("Datei-Organizer") && t.contains("nichts gelöscht"));
                fa.heilenErlauben(); assertEquals("Stadtwerke Beispielstadt GmbH, Brief 1", brief(u, "notiz_1.txt"));

                tippen(s, "[data-tresor-befund-zu]"); bis(s, "Fenster geht nicht zu", "!" + da("[data-tresor-befund]"));
                tippen(s, "[data-uebergeben-tresor=familienakte]"); bis(s, "nicht noch einmal übergeben", "document.body.innerText.includes('liegen im Pro-Tresor')");
                List<Map<String, Object>> offen = u.offen();
                assertEquals("kein Doppel " + offen, 1, zahl(offen, "notiz_1.txt")); assertEquals("kein Doppel", 1, zahl(offen, "notiz_2.txt"));
                assertEquals("Stadtwerke Beispielstadt GmbH, Brief 2", brief(u, "notiz_2.txt"));
            }
        }
    }
}

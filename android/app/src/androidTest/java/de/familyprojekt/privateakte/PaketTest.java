package de.familyprojekt.privateakte;

import android.util.Log;
import android.webkit.WebView;
import androidx.test.core.app.ActivityScenario;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;
import com.getcapacitor.Bridge;
import com.getcapacitor.ProcessedRoute;
import com.getcapacitor.RouteProcessor;
import java.lang.reflect.Field;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;
import org.json.JSONArray;
import org.json.JSONObject;
import org.junit.Test;
import org.junit.runner.RunWith;
import static org.junit.Assert.*;

/**
 * Gleiche Dateien nur einmal im Paket (0.9.70), in der laufenden App und ohne Netz: jeder ausgelassene Pfad liefert in der Seite, im Rahmen und im Worker den Inhalt aus der Liste (SHA-256),
 * Teilabrufe verhalten sich wie am behaltenen Exemplar, ein Film spielt und springt. Gegenprobe: ohne Umleitung kommt nichts. Lauf: tools/ci/paket-emulator.sh. Kein echtes Gerät.
 */
@RunWith(AndroidJUnit4.class)
public final class PaketTest {
    private static final String MARKE = "PA-Paket";
    private final android.app.Instrumentation instr = InstrumentationRegistry.getInstrumentation();
    private MainActivity app;

    private String js(String code) throws Exception {
        CountDownLatch f = new CountDownLatch(1); AtomicReference<String> w = new AtomicReference<>(); WebView v = app.getBridge().getWebView();
        instr.runOnMainSync(() -> v.evaluateJavascript(code, r -> { w.set(r); f.countDown(); })); assertTrue("WebView antwortet nicht", f.await(30, TimeUnit.SECONDS)); return w.get();
    }
    private void warte(String code, int sek) throws Exception { long ende = System.nanoTime() + TimeUnit.SECONDS.toNanos(sek); while (!"true".equals(js(code))) { if (System.nanoTime() > ende) fail("Zeit abgelaufen: " + code + " · " + js("String(window.__stand||'')")); Thread.sleep(200); } }
    /** Führt asynchronen Code in der Seite aus und gibt sein Ergebnis zurück. */
    private JSONObject lauf(String rumpf, int sek) throws Exception {
        js("window.__r=null;(async()=>{" + rumpf + "})().then(x=>window.__r=JSON.stringify(x),e=>window.__r=JSON.stringify({fehler:String(e)}));true"); warte("window.__r!==null", sek);
        return new JSONObject(new JSONArray("[" + js("window.__r") + "]").getString(0));
    }
    private static final String HILFE = "const summe=async b=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(x=>x.toString(16).padStart(2,'0')).join(''),url=p=>'/'+p.split('/').map(encodeURIComponent).join('/'),"
        + "liste=(await (await fetch('/gleiche-dateien.txt')).text()).split('\\n').filter(Boolean).map(z=>z.split('\\t'));";
    private void umleitung(RouteProcessor r) throws Exception { Field f = Bridge.class.getDeclaredField("routeProcessor"); f.setAccessible(true); f.set(app.getBridge(), r); }

    @Test public void jederAusgelassenePfadLiefertSeinenInhalt() throws Exception {
        org.junit.Assume.assumeTrue("nur über tools/ci/paket-emulator.sh", InstrumentationRegistry.getArguments().getString("paket") != null);
        try (ActivityScenario<MainActivity> s = ActivityScenario.launch(MainActivity.class)) {
            s.onActivity(a -> app = a); warte("document.querySelector('#echt')?document.querySelector('#echt').dataset.bereit==='1':false", 180);
            JSONObject a = lauf(HILFE + "const falsch=[];let n=0;for(const [weg,,sha,bytes] of liste){window.__stand=weg;try{const b=await (await fetch(url(weg),{cache:'no-store'})).arrayBuffer();if(b.byteLength!==+bytes||await summe(b)!==sha)falsch.push(weg+' ('+b.byteLength+')');}catch(e){falsch.push(weg+': '+e);}n++;}"
                + "return {n,falsch,netz:navigator.onLine};", 900);
            Log.i(MARKE, "Seite: " + a); assertFalse(a.toString(), a.has("fehler")); assertTrue("Liste leer oder zu kurz: " + a, a.getInt("n") > 50); assertEquals(a.toString(), 0, a.getJSONArray("falsch").length()); assertFalse("Der Lauf soll ohne Netz sein", a.getBoolean("netz"));

            JSONObject w = lauf(HILFE + "const ziel=liste.filter(z=>/\\.(js|wasm|onnx|traineddata)$/.test(z[0])).slice(0,12).map(z=>[location.origin+url(z[0]),z[2]]);"
                + "const code=`onmessage=async e=>{const falsch=[];for(const [u,sha] of e.data){try{const b=await (await fetch(u)).arrayBuffer();const h=[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(x=>x.toString(16).padStart(2,'0')).join('');if(h!==sha)falsch.push(u);}catch(x){falsch.push(u+': '+x);}}postMessage(falsch);}`;"
                + "const wk=new Worker(URL.createObjectURL(new Blob([code],{type:'text/javascript'})));const falsch=await new Promise((ja,nein)=>{wk.onmessage=e=>ja(e.data);wk.onerror=e=>nein(e.message);wk.postMessage(ziel);});"
                + "const f=document.createElement('iframe');f.src='/rechtliches.html';document.body.append(f);await new Promise(r=>f.onload=r);for(const [u,sha] of ziel.slice(0,4)){const b=await (await f.contentWindow.fetch(u)).arrayBuffer();if(await summe(b)!==sha)falsch.push('Rahmen '+u);}f.remove();return {n:ziel.length,falsch};", 300);
            Log.i(MARKE, "Worker und Rahmen: " + w); assertFalse(w.toString(), w.has("fehler")); assertTrue(w.toString(), w.getInt("n") > 5 && w.getJSONArray("falsch").length() == 0);

            JSONObject f = lauf(HILFE + "const film=liste.find(z=>/\\.mp4$/.test(z[0]));if(!film)return {fehler:'kein Film in der Liste'};const teil=async p=>{const r=await fetch(url(p),{headers:{Range:'bytes=1000-1999'},cache:'no-store'});const b=await r.arrayBuffer();return [r.status,r.headers.get('content-range'),r.headers.get('content-type'),b.byteLength,await summe(b)].join('|');};"
                + "const weg=await teil(film[0]),da=await teil(film[1]);const v=document.createElement('video');v.muted=true;v.playsInline=true;v.src=url(film[0]);document.body.append(v);await new Promise((ja,nein)=>{v.onloadeddata=ja;v.onerror=()=>nein('Film: '+(v.error&&v.error.message));v.load();});"
                + "const ziel=v.duration/2;await new Promise((ja,nein)=>{v.onseeked=ja;v.onerror=()=>nein('Springen: '+(v.error&&v.error.message));v.currentTime=ziel;});const r={film:film[0],weg,da,dauer:v.duration,stelle:v.currentTime,ziel,breite:v.videoWidth};v.remove();return r;", 120);
            Log.i(MARKE, "Film: " + f); assertFalse(f.toString(), f.has("fehler")); assertEquals("Teilabruf wie am behaltenen Exemplar", f.getString("da"), f.getString("weg")); assertTrue(f.toString(), f.getInt("breite") > 0 && Math.abs(f.getDouble("stelle") - f.getDouble("ziel")) < 1);

            // Gegenprobe: ohne Umleitung ist von den ausgelassenen Pfaden keiner da
            umleitung((basis, pfad) -> { ProcessedRoute r = new ProcessedRoute(); r.setAsset(true); r.setPath((basis == null ? "" : basis) + pfad); return r; });
            JSONObject g = lauf(HILFE + "let da=0;for(const [weg,,sha] of liste.slice(0,20)){try{const b=await (await fetch(url(weg)+'?ohne',{cache:'no-store'})).arrayBuffer();if(await summe(b)===sha)da++;}catch(e){}}return {da};", 120);
            Log.i(MARKE, "Gegenprobe ohne Umleitung: " + g); assertEquals(g.toString(), 0, g.getInt("da"));
        }
    }
}

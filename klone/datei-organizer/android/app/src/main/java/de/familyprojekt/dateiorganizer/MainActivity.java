package de.familyprojekt.dateiorganizer;

import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import androidx.activity.OnBackPressedCallback;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.BridgeWebViewClient;
import java.util.Arrays;

/** Hülle „Datei-Organizer Pro“ um die unveränderte Web-App (Klaus 13.11.2026, Vorbild BookLedgerPro). Eigene Seiten nur von
 *  https://localhost; jede andere Adresse geht an den Browser bzw. die zuständige App, nie in dieses Fenster mit seiner Brücke. */
public class MainActivity extends BridgeActivity {
    @Override public void onCreate(Bundle state) {
        registerPlugin(DoOrdnerPlugin.class);
        registerPlugin(DoUpdatesPlugin.class);
        registerPlugin(DoEingangPlugin.class);
        registerPlugin(DoDateienPlugin.class);
        registerPlugin(DoSpeechPlugin.class);
        registerPlugin(DoTresorPlugin.class);
        registerPlugin(ModellAblagePlugin.class);
        registerPlugin(AndroidDiktatPlugin.class);
        registerPlugin(de.familyprojekt.hintergrund.ProHintergrundPlugin.class); // Stapel prüfen läuft bei Bildschirm aus weiter
        super.onCreate(state);
        if (bridge == null) return;
        // Wie BookLedgerPro: die WebView übernimmt sonst die Systemschrift (textZoom) und die App wirkt größer als die PWA.
        bridge.getWebView().getSettings().setTextZoom(100);
        bridge.setWebViewClient(new BridgeWebViewClient(bridge) {
            @Override public void onPageFinished(WebView view, String url) { super.onPageFinished(view, url); untenFreiSenden(); }
            // Gemeinsame Ablage der Sprachmodelle (ModellAblagePlugin, Nachtsitzung 01.12.2026): Lese-Weg /_modellablage/ und die
            // Kopfzeilen für mehrere Kerne hängen hier, weil dieser WebViewClient den des Plugins ersetzt.
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                ModellAblagePlugin m = ModellAblagePlugin.aktiv;
                WebResourceResponse eigen = m == null ? null : m.liefereFuer(request);
                if (eigen != null) return eigen;
                return ModellAblagePlugin.isoliert(request, super.shouldInterceptRequest(view, request));
            }
            // Fällt die Anzeige aus (z. B. Speichermangel bei großen Mengen), Fenster neu aufbauen statt die App zu beenden.
            // Die Sortierung liegt gemerkt in der App (IndexedDB), der Ordner muss danach neu gewählt werden.
            @Override public boolean onRenderProcessGone(WebView view, android.webkit.RenderProcessGoneDetail detail) {
                android.util.Log.e("DateiOrganizer", "Anzeige ausgefallen, Fenster wird neu aufgebaut");
                try { android.view.ViewParent p = view.getParent(); if (p instanceof android.view.ViewGroup) ((android.view.ViewGroup) p).removeView(view); }
                catch (Exception egal) { /* weiter mit Neuaufbau */ }
                runOnUiThread(MainActivity.this::recreate);
                return true;
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if ("https".equals(uri.getScheme()) && "localhost".equals(uri.getHost()) && uri.getPort() == -1)
                    return super.shouldOverrideUrlLoading(view, request);
                boolean erlaubt = request.isForMainFrame() && Arrays.asList("http", "https", "mailto", "tel").contains(uri.getScheme())
                    && (request.hasGesture() || NativeUtil.eigeneAdresse(uri.getScheme(), uri.getHost()));
                if (erlaubt) {
                    try { startActivity(new Intent(Intent.ACTION_VIEW, uri).addCategory(Intent.CATEGORY_BROWSABLE)); }
                    catch (Exception none) { android.widget.Toast.makeText(MainActivity.this, "Keine App für diese Adresse", android.widget.Toast.LENGTH_SHORT).show(); }
                }
                return true;
            }
        });
        untenFreiBeobachten(bridge.getWebView());
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override public void handleOnBackPressed() {
                if (bridge == null) { moveTaskToBack(true); return; }
                WebView web = bridge.getWebView();
                if (web.canGoBack()) { web.goBack(); return; }
                // Am Anfang (0.4.36, wie die Familienakte): die Seite fragt nach dem Backup, wenn eins nötig ist und kein Auto-Backup läuft.
                // Antwortet sie nicht mit true, geht die App wie bisher in den Hintergrund.
                web.evaluateJavascript("(function(){try{return !!(window.__doAmAnfang&&window.__doAmAnfang());}catch(e){return false;}})()",
                    (antwort) -> { if (!"true".equals(antwort)) moveTaskToBack(true); });
            }
        });
    }

    /**
     * 0.4.49 Unten frei (HS5 21.12.2026, wie Familienakte 2.28.133 #451 – Gerätefund Klaus: Tablet quer, Android-Navigationsleiste eingeblendet,
     * Leisten unten lagen darunter). Die Seite zeichnet bis an den Rand (viewport-fit=cover); liegt die sichtbare Navigationsleiste über ihr, bekommt
     * sie deren Höhe abzüglich des schon gehaltenen Rands (Polster der Fensterwurzel, das Capacitors SystemBars setzt) als CSS-Variable
     * `--unten-frei` in CSS-Pixeln; 0 = Variable weg (dann gilt env(safe-area-inset-bottom)). Der eigene Hörer sitzt an der WebView (den der
     * Fensterwurzel hält SystemBars) und gibt die Ränder unverändert an die WebView weiter.
     */
    private int untenFreiPx = 0;
    private void untenFreiBeobachten(WebView web) {
        if (web == null) return;
        ViewCompat.setOnApplyWindowInsetsListener(web, (v, insets) -> {
            android.view.View wurzel = getWindow().getDecorView();
            WindowInsetsCompat roh = ViewCompat.getRootWindowInsets(wurzel);
            untenFreiMessen(roh != null ? roh : insets, wurzel.getPaddingBottom());
            return ViewCompat.onApplyWindowInsets(v, insets);
        });
        ViewCompat.requestApplyInsets(web);
    }
    private void untenFreiMessen(WindowInsetsCompat insets, int schonFrei) {
        int leiste = insets.isVisible(WindowInsetsCompat.Type.navigationBars())
            ? Math.max(insets.getInsets(WindowInsetsCompat.Type.navigationBars()).bottom, insets.getInsetsIgnoringVisibility(WindowInsetsCompat.Type.navigationBars()).bottom) : 0;
        float dichte = getResources().getDisplayMetrics().density;
        int px = Math.round(Math.max(0, leiste - schonFrei) / (dichte > 0 ? dichte : 1));
        if (px == untenFreiPx) return;
        untenFreiPx = px;
        untenFreiSenden();
    }
    private void untenFreiSenden() {
        if (bridge == null || bridge.getWebView() == null) return;
        String js = untenFreiPx > 0
            ? "document.documentElement.style.setProperty('--unten-frei','" + untenFreiPx + "px')"
            : "document.documentElement.style.removeProperty('--unten-frei')";
        bridge.getWebView().post(() -> bridge.getWebView().evaluateJavascript(js, null));
    }
}

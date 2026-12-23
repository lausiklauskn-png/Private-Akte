package de.familyprojekt.dateiorganizer;

import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import androidx.activity.OnBackPressedCallback;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.BridgeWebViewClient;
import java.util.Arrays;

/** Hülle „Datei-Organizer Pro“ um die unveränderte Web-App (Klaus 13.11.2026, Vorbild BookLedgerPro). Eigene Seiten nur von
 *  https://localhost; jede andere Adresse geht an den Browser bzw. die zuständige App, nie in dieses Fenster mit seiner Brücke. */
public class MainActivity extends BridgeActivity {
    private de.familyprojekt.fenster.TastaturHilfe tastaturHilfe;
    @Override public boolean dispatchTouchEvent(android.view.MotionEvent e) { if (tastaturHilfe != null) tastaturHilfe.beruehrt(e); return super.dispatchTouchEvent(e); }
    @Override public void onConfigurationChanged(android.content.res.Configuration neu) {
        super.onConfigurationChanged(neu); // Capacitor setzt hier den Stil der Leisten neu, darum danach
        de.familyprojekt.fenster.TastenStreifen.anwenden(this);
    }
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
        de.familyprojekt.fenster.FensterRaender.anInhalt(this); // Leisten, Handy-Tasten, Fensterleiste, Tastatur; Capacitors eigener Abstand ist aus (insetsHandling)
        de.familyprojekt.fenster.TastenStreifen.anwenden(this); // Android 15, dunkles System: Tasten sonst kaum zu sehen
        if (bridge == null) return;
        // Wie BookLedgerPro: die WebView übernimmt sonst die Systemschrift (textZoom) und die App wirkt größer als die PWA.
        bridge.getWebView().getSettings().setTextZoom(100);
        bridge.setWebViewClient(new BridgeWebViewClient(bridge) {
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
        tastaturHilfe = new de.familyprojekt.fenster.TastaturHilfe(this, bridge.getWebView()); // Tastatur geht nach dem Antippen selten nicht auf (0.4.56)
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
}

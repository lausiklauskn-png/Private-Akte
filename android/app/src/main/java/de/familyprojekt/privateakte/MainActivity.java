package de.familyprojekt.privateakte;

import android.content.res.Configuration;
import android.os.Bundle;
import android.view.View;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;

/** Hülle „Private Akte Pro“ (Klaus 18.11.2026) um dieselbe Seite wie die PWA. Gerätezugriffe kommen unverändert aus den Klonen
 *  (Familienakte: Ordner auf Gerät/SD-Karte/USB für Backup und Organizer, Gerätekalender; Datei-Organizer: Eingang, Speichern unter,
 *  Updates vom eigenen Server – das Ziel steht in den Meta-Daten des Manifests).
 *
 *  Mail nativ (Klaus 19.11.2026, Brief 0.9.0 Punkt 2): die Hülle erbt von der unveränderten MainActivity aus dem Klon Private Brain Pro
 *  (über tools/native/klon-quellen.mjs, byte-gleich). Die meldet dessen Plugins an (ProMail, ProVault, ProFolders …), hält die
 *  Gmail-Anmeldung, auf die ProMailPlugin über genau diese Klasse zugreift, beantwortet Modell-Adressen aus dem App-Speicher und regelt
 *  Links (fremde Adressen an den Browser), Zurück (die Seite der Akte geht über ihre Geschichte zurück, am Anfang in den Hintergrund)
 *  und den Neuaufbau nach einem Absturz der WebView. Hier kommen nur die Plugins der Akte dazu – vor dem Aufbau der Brücke. */
public class MainActivity extends de.familyprojekt.privatebrain.pro.MainActivity {
    @Override public void onCreate(Bundle state) {
        registerPlugin(de.familyprojekt.familienakte.FamilienakteOrdnerPlugin.class);
        registerPlugin(de.familyprojekt.dateiorganizer.DoEingangPlugin.class);
        registerPlugin(de.familyprojekt.dateiorganizer.DoDateienPlugin.class);
        registerPlugin(de.familyprojekt.dateiorganizer.DoUpdatesPlugin.class);
        registerPlugin(de.familyprojekt.familienakte.FamilienakteKalenderPlugin.class);
        registerPlugin(PaTresorPlugin.class);
        // Stapel prüfen (0.9.44): Dauer-Meldung, damit das Lesen großer Stapel bei ausgeschaltetem Bildschirm weiterläuft.
        registerPlugin(de.familyprojekt.familienakte.FamilienakteArbeitPlugin.class);
        // Whisper auf mehreren Kernen bräuchte COOP/COEP auf der Hauptseite (ModellAblage.isolation, von Private Brain im Rahmen bei der
        // Wahl „Auf dem Gerät“ gesetzt). In der Akte würde COEP aber jede Seite im Rahmen sperren (Organizer, Workflow PDF, Private Brain,
        // Kalender senden keinen COEP-Kopf). Darum hier vor dem Laden der Seite aus: Whisper rechnet in der Akte auf einem Kern.
        getSharedPreferences("modellablage", MODE_PRIVATE).edit().putBoolean("isolation", false).commit();
        super.onCreate(state);
        untenFreiAnbinden();
    }

    /**
     * 0.9.56 Unten frei (wie Familienakte 2.28.133 #451; Gerätefund Klaus: Tablet quer, Navigationsleiste eingeblendet – Leisten und Meldungen
     * unten lagen darunter). Liegt eine sichtbare Navigationsleiste ÜBER der Seite, bekommt die Seite ihre Höhe abzüglich des Rands, den die
     * Hülle (SystemBars von Capacitor) schon hält, als CSS-Variable `--sicher-unten` in CSS-Pixeln; 0 = Variable weg (dann gilt env(…)).
     * Gemessen an den rohen Insets des Fensters gegen die Unterkante der WebView – der Listener von SystemBars am DecorView bleibt unberührt;
     * an der WebView selbst läuft der eigene Umgang mit den Insets weiter (ViewCompat.onApplyWindowInsets). Der Wert steht auch im Speicher
     * der Seite (`pa_unten_frei`), damit er nach einem Neuladen gleich gilt (app.js).
     */
    private int untenFreiPx = -1;
    private void untenFreiAnbinden() {
        if (bridge == null || bridge.getWebView() == null) return;
        View wv = bridge.getWebView();
        ViewCompat.setOnApplyWindowInsetsListener(wv, (v, insets) -> { WindowInsetsCompat r = ViewCompat.onApplyWindowInsets(v, insets); v.post(this::untenFreiMessen); return r; });
        wv.getViewTreeObserver().addOnGlobalLayoutListener(this::untenFreiMessen);
        ViewCompat.requestApplyInsets(wv);
    }
    private void untenFreiMessen() {
        if (bridge == null || bridge.getWebView() == null) return;
        View wv = bridge.getWebView(), decor = getWindow().getDecorView();
        WindowInsetsCompat roh = ViewCompat.getRootWindowInsets(decor);
        int leiste = roh != null && roh.isVisible(WindowInsetsCompat.Type.navigationBars())
            ? Math.max(roh.getInsets(WindowInsetsCompat.Type.navigationBars()).bottom, roh.getInsetsIgnoringVisibility(WindowInsetsCompat.Type.navigationBars()).bottom) : 0;
        int[] ort = new int[2]; wv.getLocationInWindow(ort);
        int schonFrei = Math.max(0, decor.getHeight() - (ort[1] + wv.getHeight()));
        float dichte = getResources().getDisplayMetrics().density;
        int px = Math.round(Math.max(0, leiste - schonFrei) / (dichte > 0 ? dichte : 1));
        if (px == untenFreiPx) return;
        untenFreiPx = px;
        untenFreiSenden();
    }
    private void untenFreiSenden() {
        if (bridge == null || bridge.getWebView() == null || untenFreiPx < 0) return;
        String js = untenFreiPx > 0
            ? "document.documentElement.style.setProperty('--sicher-unten','" + untenFreiPx + "px');try{localStorage.setItem('pa_unten_frei','" + untenFreiPx + "')}catch(e){}"
            : "document.documentElement.style.removeProperty('--sicher-unten');try{localStorage.removeItem('pa_unten_frei')}catch(e){}";
        bridge.getWebView().post(() -> bridge.getWebView().evaluateJavascript(js, null));
    }
    @Override public void onResume() { super.onResume(); untenFreiSenden(); }

    /**
     * 0.9.58 Kein Neuaufbau mitten in der Eingabe: ändern sich Schriftgröße, Schriftstärke, Leserichtung, Farbraum oder Zeigegerät (z. B. beim
     * Klappen, am DeX-Monitor, mit Maus), baut Android die Seite nicht mehr neu auf (configChanges im Manifest) – Getipptes bleibt stehen. Die
     * Schriftgröße des Geräts nimmt die WebView nur beim Erzeugen; darum wird sie hier nachgezogen (derselbe Wert wie dort).
     */
    @Override public void onConfigurationChanged(Configuration neu) {
        super.onConfigurationChanged(neu);
        if (bridge != null && bridge.getWebView() != null && neu.fontScale > 0) bridge.getWebView().getSettings().setTextZoom(Math.round(100 * neu.fontScale));
    }
}

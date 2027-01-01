package de.familyprojekt.privateakte;

import android.content.res.Configuration;
import android.os.Bundle;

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
    private de.familyprojekt.fenster.TastaturHilfe tastaturHilfe;
    @Override public boolean dispatchTouchEvent(android.view.MotionEvent e) { if (tastaturHilfe != null) tastaturHilfe.beruehrt(e); return super.dispatchTouchEvent(e); }
    @Override public void onCreate(Bundle state) {
        de.familyprojekt.familienakte.AkteZwischenkopien.raeumen(getApplicationContext());   // Kamerafotos und Kopien zum Teilen, älter als ein Tag (0.9.88)
        registerPlugin(de.familyprojekt.familienakte.FamilienakteOrdnerPlugin.class);
        registerPlugin(de.familyprojekt.dateiorganizer.DoEingangPlugin.class);
        registerPlugin(de.familyprojekt.dateiorganizer.DoDateienPlugin.class);
        registerPlugin(de.familyprojekt.dateiorganizer.DoUpdatesPlugin.class);
        registerPlugin(de.familyprojekt.familienakte.FamilienakteKalenderPlugin.class);
        registerPlugin(PaTresorPlugin.class);
        registerPlugin(PaBankPlugin.class);
        registerPlugin(PaListePlugin.class);
        // Stapel prüfen (0.9.44): Dauer-Meldung, damit das Lesen großer Stapel bei ausgeschaltetem Bildschirm weiterläuft.
        registerPlugin(de.familyprojekt.familienakte.FamilienakteArbeitPlugin.class);
        // Gleiche Dateien liegen nur einmal im Paket (0.9.70): vor dem Aufbau der Brücke, damit schon die erste Anfrage den richtigen Ort findet.
        bridgeBuilder.setRouteProcessor(GleicheDateien.ausPaket(getAssets()));
        // Whisper auf mehreren Kernen bräuchte COOP/COEP auf der Hauptseite (ModellAblage.isolation, von Private Brain im Rahmen bei der
        // Wahl „Auf dem Gerät“ gesetzt). In der Akte würde COEP aber jede Seite im Rahmen sperren (Organizer, Workflow PDF, Private Brain,
        // Kalender senden keinen COEP-Kopf). Darum hier vor dem Laden der Seite aus: Whisper rechnet in der Akte auf einem Kern.
        getSharedPreferences("modellablage", MODE_PRIVATE).edit().putBoolean("isolation", false).commit();
        super.onCreate(state);
        // Handy-Ränder (0.9.63, ein Weg für alle Pro-Apps): Android hält die Seite neben Statusleiste, Tasten, Fensterleiste und Tastatur; Capacitors
        // eigener Abstand ist aus (capacitor.config.json) und das Paket verlangt kein viewport-fit=cover (tools/native/web-paket.mjs).
        de.familyprojekt.fenster.FensterRaender.anInhalt(this);
        de.familyprojekt.fenster.TastenStreifen.anwenden(this);   // Android 15 mit dunklem System: die drei Tasten wären sonst kaum zu sehen (0.9.66)
        // Tastatur-Hilfe (0.9.66): geht die Bildschirmtastatur nach dem Antippen eines Textfelds nicht auf, verlangt die App die Verbindung einmal neu
        if (bridge != null && bridge.getWebView() != null) tastaturHilfe = new de.familyprojekt.fenster.TastaturHilfe(this, bridge.getWebView());
    }

    /**
     * 0.9.58 Kein Neuaufbau mitten in der Eingabe: ändern sich Schriftgröße, Schriftstärke, Leserichtung, Farbraum oder Zeigegerät (z. B. beim
     * Klappen, am DeX-Monitor, mit Maus), baut Android die Seite nicht mehr neu auf (configChanges im Manifest) – Getipptes bleibt stehen.
     * 0.9.86 Die Schrift bleibt bei 100 wie in Private Brain und Familienakte; größer oder kleiner stellt man sie in der App („A··A“). Bis 0.9.85 zog
     * diese Stelle die Systemschrift nach: beim Start 100, nach dem ersten Drehen oder am Monitor plötzlich alles größer (Klaus 31.12.2026).
     */
    @Override public void onConfigurationChanged(Configuration neu) {
        super.onConfigurationChanged(neu);
        if (bridge != null && bridge.getWebView() != null) bridge.getWebView().getSettings().setTextZoom(100);
        de.familyprojekt.fenster.TastenStreifen.anwenden(this);   // zuletzt: Capacitor setzt den Stil der Leisten hier neu
    }
}

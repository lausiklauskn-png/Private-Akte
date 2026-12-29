package de.familyprojekt.privateakte;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Reicht das Angebot aus Mein Rezeptbuch (ListeAnnehmen) an die Seite weiter. „da“ sagt nur, dass etwas wartet; der Schlüssel geht erst mit `holen` hinüber und ist danach hier weg. */
@CapacitorPlugin(name = "PaListe")
public final class PaListePlugin extends Plugin {
    /** Kommt die Akte nach vorn (auch beim ersten Start, dann wartet das Ereignis auf die Seite), sieht sie nach. */
    @Override protected void handleOnResume() { super.handleOnResume(); if (ListeAnnehmen.wartet()) notifyListeners("da", new JSObject(), true); }
    @PluginMethod public void holen(PluginCall call) {
        ListeAnnehmen.Angebot a = ListeAnnehmen.abholen(); JSObject o = new JSObject(); if (a != null) o.put("v", 1).put("liste", a.liste).put("server", a.server); call.resolve(o);
    }
}

package de.familyprojekt.privateakte;

import android.app.Notification;
import android.os.Bundle;
import android.service.notification.NotificationListenerService;
import android.service.notification.StatusBarNotification;

/**
 * Liest Kartenzahlungen aus den Mitteilungen EINER gewählten Bank-App (Haushaltsbuch, Klaus 24.12.2026). Android gibt einem solchen Dienst alle Mitteilungen; hier wird zuerst der
 * Paketname geprüft, vor jedem Blick in den Inhalt – alles andere ist sofort weg. Der Dienst zeigt nichts an, löscht keine Mitteilung, antwortet nie und hat keinen Weg ins Netz.
 */
public class BankMeldungDienst extends NotificationListenerService {
    @Override public void onNotificationPosted(StatusBarNotification s) {
        String paket = BankAblage.paket(this); if (s == null || paket.isEmpty() || !paket.equals(s.getPackageName())) return;
        nehmen(s);
    }
    /** Nach dem Einschalten oder einem Neustart: was von der Bank-App noch oben in der Leiste steht. */
    @Override public void onListenerConnected() {
        String paket = BankAblage.paket(this); if (paket.isEmpty()) return;
        try { StatusBarNotification[] da = getActiveNotifications(); if (da != null) for (StatusBarNotification s : da) if (paket.equals(s.getPackageName())) nehmen(s); } catch (RuntimeException ignored) { /* Dienst noch nicht verbunden */ }
    }
    private void nehmen(StatusBarNotification s) {
        Notification n = s.getNotification(); if (n == null || n.extras == null || (n.flags & Notification.FLAG_GROUP_SUMMARY) != 0) return; Bundle e = n.extras;
        CharSequence lang = e.getCharSequence(Notification.EXTRA_BIG_TEXT), text = lang != null && lang.length() > 0 ? lang : e.getCharSequence(Notification.EXTRA_TEXT);
        BankAblage.dazu(this, s.getPackageName(), e.getCharSequence(Notification.EXTRA_TITLE), text, s.getPostTime());
    }
}

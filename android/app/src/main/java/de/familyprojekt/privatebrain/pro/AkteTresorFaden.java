package de.familyprojekt.privatebrain.pro;

import java.util.concurrent.ExecutorService;

/**
 * Hülle der Privaten Akte (0.9.71), nicht Teil des Klons: gibt den einen Tresor-Thread von Private Brain Pro ({@link TresorFaden}, nur in diesem Paket sichtbar) an {@code PaTresorPlugin} weiter. Akte und Private Brain
 * laufen hier in EINER App und fassen denselben Pro-Tresor an; die Ablage ist nicht für mehrere Threads gebaut. Auf diesem Thread nie auf ein Fenster warten.
 */
public final class AkteTresorFaden {
    private AkteTresorFaden() { }
    public static ExecutorService dienst() { return TresorFaden.DIENST; }
    /** Name eines Datenträgers, wie Private Brain ihn kennt und sich merkt ({@link Datentraeger}); leer, wenn Android ihn nie genannt hat. */
    public static String datentraeger(android.content.Context c, String kennung) { return Datentraeger.name(c, kennung); }
}

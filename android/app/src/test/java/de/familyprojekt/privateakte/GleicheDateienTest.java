package de.familyprojekt.privateakte;

import static org.junit.Assert.*;

import com.getcapacitor.ProcessedRoute;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.Map;
import org.junit.Test;

/** Umleitung gleicher Dateien (0.9.70), ohne Gerät: welcher Pfad geöffnet wird. Ob in der App jeder Pfad den richtigen Inhalt liefert, prüft PaketTest im Emulator. */
public class GleicheDateienTest {
    private static Map<String, String> liste(String t) throws IOException { return GleicheDateien.lesen(new ByteArrayInputStream(t.getBytes(StandardCharsets.UTF_8))); }
    private final GleicheDateien g; public GleicheDateienTest() throws IOException { g = new GleicheDateien(liste("b/film.mp4\ta/film.mp4\tabc\t5\nc/Über uns/x y.wasm\ta/x.wasm\tdef\t7\n")); }

    @Test public void ausgelassenerPfadOeffnetDasEineExemplar() { assertEquals("/a/film.mp4", g.process("", "/b/film.mp4").getPath()); }
    @Test public void umlautUndLeerzeichen() { assertEquals("/a/x.wasm", g.process("", "/c/Über uns/x y.wasm").getPath()); }
    @Test public void allesAndereBleibt() { for (String p : new String[] { "/a/film.mp4", "/index.html", "/b/film.mp4x", "/B/film.mp4", "/gibt/es/nicht.js" }) assertEquals(p, g.process("", p).getPath()); }
    @Test public void startseiteMitGrundpfad() { ProcessedRoute r = g.process("public", "/index.html"); assertEquals("public/index.html", r.getPath()); assertTrue(r.isAsset()); }
    @Test public void grundpfadSetztCapacitorSelbst() { ProcessedRoute r = g.process("", "/index.html"); assertTrue(r.isAsset()); assertFalse(r.isIgnoreAssetPath()); }
    @Test public void leereListe() throws IOException { assertEquals("/x.js", new GleicheDateien(liste("")).process("", "/x.js").getPath()); }
    @Test(expected = IOException.class) public void kaputteZeileFaelltAuf() throws IOException { liste("nur ein Pfad\n"); }
}

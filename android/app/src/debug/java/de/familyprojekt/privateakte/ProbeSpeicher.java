package de.familyprojekt.privateakte;

import android.database.Cursor;
import android.database.MatrixCursor;
import android.os.CancellationSignal;
import android.os.ParcelFileDescriptor;
import android.provider.DocumentsContract;
import android.provider.DocumentsContract.Document;
import android.provider.DocumentsProvider;
import java.io.File;
import java.io.FileNotFoundException;
import java.io.IOException;
import java.util.LinkedList;

/** Nur im Debug-Bau: Androids Speicherzugriff (SAF) auf einen Ordner im Cache der App, für den Emulator-Lauf (Vorbild FixtureDocuments in Workflow PDF Pro). */
public final class ProbeSpeicher extends DocumentsProvider {
    static final String ORDNER = "probe-speicher";
    private static final String[] SPALTEN = {Document.COLUMN_DOCUMENT_ID, Document.COLUMN_DISPLAY_NAME, Document.COLUMN_MIME_TYPE, Document.COLUMN_SIZE, Document.COLUMN_FLAGS};
    private File wurzel;
    @Override public boolean onCreate() { wurzel = new File(getContext().getCacheDir(), ORDNER); wurzel.mkdirs(); return true; }
    private File datei(String id) throws FileNotFoundException {
        try { File f = new File(wurzel, id).getCanonicalFile(); if (f.getPath().startsWith(wurzel.getCanonicalPath() + File.separator)) return f; } catch (IOException e) { /* unten */ }
        throw new FileNotFoundException();
    }
    private void zeile(MatrixCursor c, String id) throws FileNotFoundException {
        File f = datei(id); if (!f.exists()) throw new FileNotFoundException(); MatrixCursor.RowBuilder z = c.newRow();
        for (String s : c.getColumnNames()) switch (s) {
            case Document.COLUMN_DOCUMENT_ID: z.add(id); break;
            case Document.COLUMN_DISPLAY_NAME: z.add(f.getName()); break;
            case Document.COLUMN_MIME_TYPE: z.add(f.isDirectory() ? Document.MIME_TYPE_DIR : "application/octet-stream"); break;
            case Document.COLUMN_SIZE: z.add(f.length()); break;
            case Document.COLUMN_FLAGS: z.add(f.isDirectory() ? Document.FLAG_DIR_SUPPORTS_CREATE : Document.FLAG_SUPPORTS_WRITE | Document.FLAG_SUPPORTS_DELETE | Document.FLAG_SUPPORTS_RENAME); break;
            default: z.add(null);
        }
    }
    @Override public Cursor queryRoots(String[] p) { return new MatrixCursor(p == null ? new String[] {"root_id"} : p); }
    @Override public Cursor queryDocument(String id, String[] p) throws FileNotFoundException { MatrixCursor c = new MatrixCursor(p == null ? SPALTEN : p); zeile(c, id); return c; }
    @Override public Cursor queryChildDocuments(String ordner, String[] p, String sort) throws FileNotFoundException {
        File[] l = datei(ordner).listFiles(); if (l == null) throw new FileNotFoundException(); MatrixCursor c = new MatrixCursor(p == null ? SPALTEN : p); for (File f : l) zeile(c, ordner + "/" + f.getName()); return c;
    }
    @Override public ParcelFileDescriptor openDocument(String id, String art, CancellationSignal s) throws FileNotFoundException { return ParcelFileDescriptor.open(datei(id), ParcelFileDescriptor.parseMode(art)); }
    @Override public String createDocument(String ordner, String mime, String name) throws FileNotFoundException {
        if (name.contains("/")) throw new FileNotFoundException(); String id = ordner + "/" + name; File f = datei(id);
        try { if (Document.MIME_TYPE_DIR.equals(mime) ? !f.mkdir() : !f.createNewFile()) throw new IOException(); } catch (IOException e) { throw new FileNotFoundException(); } return id;
    }
    @Override public String renameDocument(String id, String name) throws FileNotFoundException {
        String neu = id.substring(0, id.lastIndexOf('/') + 1) + name; if (name.contains("/") || !datei(id).exists() || datei(neu).exists() || !datei(id).renameTo(datei(neu))) throw new FileNotFoundException(); return neu;
    }
    @Override public void deleteDocument(String id) throws FileNotFoundException { if (!datei(id).delete()) throw new FileNotFoundException(); }
    @Override public boolean isChildDocument(String oben, String id) { return id.startsWith(oben + "/"); }
    @Override public DocumentsContract.Path findDocumentPath(String oben, String id) throws FileNotFoundException {
        if (!datei(id).exists() || oben != null && !id.equals(oben) && !id.startsWith(oben + "/")) throw new FileNotFoundException();
        LinkedList<String> weg = new LinkedList<>(); for (String x = id; x != null; x = x.equals(oben) || x.lastIndexOf('/') < 0 ? null : x.substring(0, x.lastIndexOf('/'))) weg.addFirst(x);
        return new DocumentsContract.Path(oben == null ? "root" : null, weg);
    }
}

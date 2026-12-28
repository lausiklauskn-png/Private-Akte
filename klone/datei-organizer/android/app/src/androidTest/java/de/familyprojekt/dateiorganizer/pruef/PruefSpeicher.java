package de.familyprojekt.dateiorganizer.pruef;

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

/** Speicher-Anbieter nur für den Emulator-Lauf (Vorlage FixtureDocuments aus Workflow PDF Pro); die Dokument-Kennung ist der Pfad. */
public class PruefSpeicher extends DocumentsProvider {
    static File wurzel(android.content.Context c) { return new File(c.getFilesDir(), "speicher"); }
    private static final String[] SPALTEN = { Document.COLUMN_DOCUMENT_ID, Document.COLUMN_DISPLAY_NAME, Document.COLUMN_MIME_TYPE, Document.COLUMN_SIZE, Document.COLUMN_FLAGS };

    @Override public boolean onCreate() { return true; }
    private File datei(String id) throws FileNotFoundException {
        if (("/" + id + "/").contains("/../")) throw new FileNotFoundException();
        return new File(wurzel(getContext()), id);
    }
    private void zeile(MatrixCursor c, String id) throws FileNotFoundException {
        File f = datei(id); if (!f.exists()) throw new FileNotFoundException();
        MatrixCursor.RowBuilder r = c.newRow();
        for (String s : c.getColumnNames()) switch (s) {
            case Document.COLUMN_DOCUMENT_ID: r.add(id); break;
            case Document.COLUMN_DISPLAY_NAME: r.add(f.getName()); break;
            case Document.COLUMN_MIME_TYPE: r.add(f.isDirectory() ? Document.MIME_TYPE_DIR : "application/octet-stream"); break;
            case Document.COLUMN_SIZE: r.add(f.length()); break;
            case Document.COLUMN_FLAGS: r.add(f.isDirectory() ? Document.FLAG_DIR_SUPPORTS_CREATE : Document.FLAG_SUPPORTS_WRITE | Document.FLAG_SUPPORTS_DELETE | Document.FLAG_SUPPORTS_RENAME); break;
            default: r.add(null);
        }
    }
    @Override public Cursor queryRoots(String[] p) { return new MatrixCursor(p == null ? new String[] { "root_id" } : p); }
    @Override public Cursor queryDocument(String id, String[] p) throws FileNotFoundException { MatrixCursor c = new MatrixCursor(p == null ? SPALTEN : p); zeile(c, id); return c; }
    @Override public Cursor queryChildDocuments(String eltern, String[] p, String sort) throws FileNotFoundException {
        MatrixCursor c = new MatrixCursor(p == null ? SPALTEN : p); String[] namen = datei(eltern).list();
        if (namen == null) throw new FileNotFoundException();
        for (String n : namen) zeile(c, eltern + "/" + n);
        return c;
    }
    @Override public ParcelFileDescriptor openDocument(String id, String modus, CancellationSignal s) throws FileNotFoundException { return ParcelFileDescriptor.open(datei(id), ParcelFileDescriptor.parseMode(modus)); }
    @Override public String createDocument(String eltern, String mime, String name) throws FileNotFoundException {
        if (name.contains("/")) throw new FileNotFoundException();
        String id = eltern + "/" + name; File f = datei(id);
        try { if (Document.MIME_TYPE_DIR.equals(mime) ? !f.mkdir() : !f.createNewFile()) throw new IOException(); } catch (IOException e) { throw new FileNotFoundException(); }
        return id;
    }
    @Override public String renameDocument(String id, String name) throws FileNotFoundException {
        String neu = id.substring(0, id.lastIndexOf('/') + 1) + name;
        if (name.contains("/") || datei(neu).exists() || !datei(id).renameTo(datei(neu))) throw new FileNotFoundException();
        return neu;
    }
    @Override public void deleteDocument(String id) throws FileNotFoundException { if (!datei(id).delete()) throw new FileNotFoundException(); }
    @Override public boolean isChildDocument(String eltern, String kind) { return kind.startsWith(eltern + "/"); }
    @Override public DocumentsContract.Path findDocumentPath(String eltern, String kind) throws FileNotFoundException {
        if (!datei(kind).exists() || eltern != null && !kind.equals(eltern) && !kind.startsWith(eltern + "/")) throw new FileNotFoundException();
        LinkedList<String> weg = new LinkedList<>();
        for (String id = kind; id != null; id = id.equals(eltern) || id.lastIndexOf('/') < 0 ? null : id.substring(0, id.lastIndexOf('/'))) weg.addFirst(id);
        return new DocumentsContract.Path(eltern == null ? "wurzel" : null, weg);
    }
}

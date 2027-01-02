/** Namen der Privaten Akte für den Abgleich über den Server (bis 0.9.90 in `src/briefe.ts`). Eigene Datei, weil auch der Kalender im Rahmen sie braucht: er ist ein eigenes Bündel und sähe sonst die Verbindung der Familienakte.
 *  ⛔ `zweck` nie ändern, sonst findet kein Gerät mehr den Stand der anderen. */
import { abgleichFuer } from "../klone/familienakte/app/server-abgleich.ts";
abgleichFuer({ zweck: "akte-dokumente|private-akte", merk: "PrivateAkteServer1", verbindung: "PrivateAkteAbgleich1", eintrag: "jetzt", sperre: "pa-server-abgleich", merker: "private-akte" });

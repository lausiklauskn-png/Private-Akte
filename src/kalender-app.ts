/** Private Akte und Familienakte können denselben Gerätekalender benutzen: jeder Eintrag trägt eine Kennung aus App und Frist (Familienakte 2.28.157). Ohne diese Zeile hielte sich die Private Akte für die Familienakte und
 *  könnte deren Einträge ändern oder löschen. Muss in jedem Bündel stehen, das den Kalender anfasst, vor dem ersten Lauf. ⛔ Den Namen nie ändern, sonst erkennt die App ihre eigenen Einträge nicht mehr. */
import { kalenderAppSetzen } from "../klone/familienakte/lib/kalender-geraet.ts";
kalenderAppSetzen("private-akte");

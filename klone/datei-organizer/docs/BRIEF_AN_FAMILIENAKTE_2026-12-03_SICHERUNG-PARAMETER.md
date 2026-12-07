# Brief an die Familienakte: Backup-Bausteine für andere Apps einstellbar machen (03.12.2026)

**Von:** Datei-Organizer (0.4.36, Backup und „Erste Schritte“ wie in der Familienakte, Klaus 03.12.2026)
**An:** Meine-Familienakte, `lib/einrichten.ts`, `lib/sicherung-krypto.ts`, `lib/zweiter-ort.ts`
**Stand hier:** alle drei byte-gleich mit Pin in `lib/sicherung/` (Familienakte @ `e64dba1`, `tools/sicherung-nachziehen.mjs`,
`--pruefen` im Bau). Die App-eigene Hülle liegt in `lib/organizer-sicherung.ts`.

## Was ohne Änderung geht

- `sicherung-krypto.ts`: ganz (AES-GCM-256, PBKDF2 600 000, Notfallschlüssel, Stücke). Nur `kopf.hinweis` setzt die Hülle danach auf
  einen Satz über den Organizer – der Hinweis ist nicht Teil der Prüfung.
- `zweiter-ort.ts`: `markeBauen`, `markeLesen`, `jetztFaellig`, `zustandSatz`, `fingerabdruck`, `aufraeumen`.
- `einrichten.ts`: `backupNoetig`, `zeigen`, `beimSchliessenFragen`, `BACKUP_TAGE`.

## Wo der Organizer sich behelfen muss (bitte parametrisieren)

1. **`aufraeumen` erkennt Namen nur am Muster `SICHERUNG_NAME` („Familienakte_Vollsicherung_…“).** Der Organizer schreibt
   `Datei-Organizer_Sicherung_<Zeit>.json` und reicht die Namen darum umbenannt durch (`aufzuraeumen` in `lib/organizer-sicherung.ts`).
   Vorschlag: `aufraeumen(vorhanden, kennung, neu, behalten, istName = istSicherungsName)` – Vorgabe unverändert.
2. **`markeBauen` setzt `hinweis` fest auf „…Familienakte…“.** Der Organizer überschreibt ihn. Vorschlag: optionaler Parameter `hinweis`.
3. **`notfallblattText` nennt die Familienakte und ihre Wege** („Sicherheit › Sicherung einlesen“). Der Organizer hat einen eigenen
   Text in der Hülle. Vorschlag: `notfallblattText({ …, app, weg })`.
4. **`schritte()` kennt nur die Pillen der Familienakte** (`tresor`, `backup`, `sprache`, `ki`, `auto`, `geraete`). Der Organizer braucht
   `arbeit` (Arbeitsordner) und einen Pro-Tresor, der nicht Pflicht ist; er baut die Liste selbst (`organizerSchritte`) und nutzt nur
   `zeigen` (mit einer Typumwandlung, weil `Schritt.id` auf die Familienakte festgelegt ist). Vorschlag: `Schritt<I extends string = SchrittId>`.
5. **`tresorAnlegen` setzt `hinweis` fest** (wie 2.).

Nichts davon eilt: der Organizer läuft so, und `--pruefen` meldet jede Änderung an den drei Dateien. Wenn die Parameter da sind, hier
`node tools/sicherung-nachziehen.mjs --commit <neu>` und die Behelfe in der Hülle streichen.

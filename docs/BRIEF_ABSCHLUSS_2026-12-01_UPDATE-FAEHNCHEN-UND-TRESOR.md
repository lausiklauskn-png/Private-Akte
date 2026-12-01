# Abschluss 01.12.2026: Update-Fähnchen, Schlüssel, Pro-Tresor am Tablet, Gesamtplan

## Erledigt

- **Update-Fähnchen in allen Pro-Apps** (Brief Sage `BRIEF_SITZUNG_2026-12-02_UPDATE-FAEHNCHEN-ALLE-PRO-APPS.md` vollständig):
  Bau Rezeptbuch #564, Mixarium #343, Familienbüro #32, Private Brain Pro #177, Workflow PDF Pro #87; öffentliche Schlüssel eingetragen
  Rezeptbuch #565, Mixarium #344, Familienbüro #33, Private Brain Pro #179, Workflow PDF Pro #89 (alle gemergt).
- **Klaus in Termux:** fünf Ed25519-Schlüsselpaare erzeugt, mit `age` gesichert (`~/update-schluessel/update-schluessel-2026-12-01.tar.gz.age`,
  offene `.pem` gelöscht), `UPDATE_SIGNING_KEY` und `UPDATE_UPLOAD_KEY` (Hochlade-Schlüssel von BookLedgerPro) in `android-production` aller
  fünf Repos, Server-Ordner `updates/{rezeptbuch,mixarium,familienbuero,privat-brain-pro,workflow-pdf-pro}/` angelegt und von außen geprüft.
  Alle `.age`-Sicherungen plus die offenen Schlüssel (neu verschlüsselt) in `Download/Schluessel-Sicherung`.
- **Pro-Tresor am Tablet** (`SD-Karte/Family_Projekt_de`, `tresorordner.json` vom 11.11. unverändert = kein zweiter Tresor):
  BookLedgerPro und Workflow PDF Pro eingezogen, Private Akte verbunden, Kopie der Private Akte in `SD-Karte/Private-Akte-Kopie`.
- **Pläne festgehalten:** Tresor-APK (Datei-Organizer #124, #125), Familienbüro im Pro-Tresor (Familienbüro #34), Portemonnaie über den
  Tresor mit Herkunft/Ziel wählbar (Private Akte #130, #131; Verweis BookLedgerPro #488), **Gesamtplan** `docs/GESAMTPLAN.md`.

## Nicht veröffentlicht, nicht am Gerät

Keine App ausgegeben. Das Fähnchen wirkt erst ab der übernächsten Fassung jeder App (die nächste Fassung trägt Schlüssel und legt den Feed;
sie wird einmal von Hand installiert). Gradle der neuen Teile nur in der CI.

## Weiter

Der Gesamtplan `docs/GESAMTPLAN.md` (Repo Private-Akte) ist ab jetzt die eine Liste. Nächster Punkt: Abschnitt 1, dann 2.

## Startauftrag zum Einfügen

```
Neue Sitzung. Lies im Repo Private-Akte docs/GESAMTPLAN.md und arbeite die Reihe von oben ab (erledigte Punkte dort abhaken).
Repos je Punkt selbst holen. Sichtbares erst als Vorschau, veröffentlichen nur auf mein Wort, keine Schlüssel im Chat, Codex ist raus.
Qualität vor Menge: wenn es zu viel wird, Brief schreiben und sauber aufhören. Sparsam mit Tokens.
```

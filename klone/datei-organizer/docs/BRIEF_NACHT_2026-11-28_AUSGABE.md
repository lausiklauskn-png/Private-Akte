# Nachtauftrag 28./29.11.2026: durcharbeiten bis morgen früh, fertige APK und Windows-Dateien

**Tokens sparen** (Klaus 28.11. abends: „damit wir das noch schaffen morgen“): kurze Antworten, keine langen Berichte, keine Testrunden
über das Nötige hinaus, keine Dateien ganz lesen, wenn ein Ausschnitt reicht, Unteragenten nur wenn es wirklich schneller geht.
**Durcharbeiten bis morgen früh**, ohne auf Klaus zu warten. Klaus ist kein Programmierer: Deutsch, kurz.

**Selbstständig (Klaus 28.11. abends):** Fragen selbst beantworten und entscheiden (nach Logik und Benutzerfreundlichkeit, Entscheidung
im Abschlussbrief nennen), selbst merken (CLAUDE.md/Brief nachführen), fehlende Repos selbst hinzufügen (`add_repo`, auch mit `push`, z. B.
Privat-Brain-Pro, PseudoDoc), lange Läufe im Hintergrund, im Chat nur das Nötigste schreiben.

## Ziel bis morgen früh

Fertige, signierte **Android-APK und Windows-Installer** je App, öffentlich herunterladbar am **GitHub-Release `v<Fassung>`** (dort holt der
Pro-Marktplatz von family-project und PWA Toolpoint die Dateien) und auf dem Update-Server. **Klaus' Wort 28.11. abends:** „fertige APK und
Windows-Dateien zur Verfügung stellen, damit sie im Pro-Marktplatz angeboten und heruntergeladen werden können“ – das ist die Freigabe zum
Veröffentlichen für diese Fassungen, sobald alle Proben grün sind. Aktualisieren über das Fähnchen geht ohnehin.

| App | Fassung | Repo |
|---|---|---|
| Datei-Organizer Pro | 0.4.26 (Code 66) | Datei-Organizer |
| Familienakte Pro | 2.28.80 | Meine-Familienakte |
| Private Akte Pro | 0.9.13 (Code 103) | Private-Akte |
| Private Brain Pro | 1.0.61 | Privat-Brain-Pro |

## Reihenfolge (je Schritt frisch von origin/main, Proben grün, selbst mergen)

1. **Bauen nach** `docs/BRIEF_SITZUNG_2026-11-29_PRO-AUSGABE-KI-SORTIEREN.md`, Abschnitt „Zu tun“ Punkt 1 und „Ein Weg zur KI“. Reihenfolge nach
   Nutzen, wenn die Zeit knapp wird:
   a) Private Akte: Klon `datei-organizer` nachziehen (Organizer im Rahmen mit Pseudo- und KI-Kern, `vendor/maske/` im Web-Paket), Fenster
      `fKiSort` mit „Was sieht die KI?“ / „Wer ist wer?“ / „KI fragt erst nach“.
   b) Familienakte: `sortierkern-nachziehen`, Eingang-Fenster wie a); Knopf ✦ auf den Pseudo-Kern (mit Diktat und Dateien).
   c) Private Brain Pro: „KI beim Schreiben“ auf den Ablauf des Organizers; danach Klon in der Privaten Akte nachziehen.
   **Kein festes Zeitlimit** (Klaus 28.11.: „auch bis 6 oder bis 10 – durcharbeiten, bis es fertig ist“). **Gegen 4 Uhr ein kurzer
   Zwischenstand** (`docs/BRIEF_ABSCHLUSS_2026-11-29_NACHT-AUSGABE.md` anlegen/fortschreiben: fertig, offen, nächster Schritt) – damit Klaus
   ihn mit seinem verbleibenden Nutzungslimit vergleichen kann. **Um 4 Uhr nicht anhalten**, sondern weiterarbeiten. Selbst abschätzen: was
   die Arbeit bisher verbraucht hat gegen das, was noch offen ist; reicht es nicht mehr für alles, zuerst fertig und sicher ausgeben, was
   schon grün ist, und den Rest im Abschlussbrief übergeben. Was am Ende nicht fertig und grün ist, **nicht** in
   die Fassung nehmen (lieber kleiner und sicher) und im Abschlussbrief nennen.
2. **Fassung erhöhen** (je Repo alle Stellen, wie in der jeweiligen CLAUDE.md beschrieben), Proben grün, zusammenführen.
3. **Veröffentlichen**, je App **erst Android, dann Windows** (nie gleichzeitig: derselbe Server, sonst „Another instance of rrsync“).
   Android-Ausgabe erst starten, wenn der Prüflauf `android` auf dem main-Stand grün ist. Nur von `main`.
4. **Prüfen, dass APK und Installer am GitHub-Release `v<Fassung>` hängen** (der Marktplatz holt dort). Fehlt der Installer am Release,
   so anhängen wie in PseudoDoc (`windows-release.yml` hängt an; Vorlage `windows-an-release.yml`). Downloads anonym laden, SHA-256 und Größe
   gegen die Prüfsummen, Nachweis `docs/VEROEFFENTLICHUNG-<Fassung>` je Repo.
5. **Kurzer Abschlussbrief** (Datei-Organizer `docs/BRIEF_ABSCHLUSS_2026-11-29_NACHT-AUSGABE.md`): je App Fassung, Release-Link, SHA-256,
   was drin ist, was nicht geschafft wurde. CLAUDE.md der Repos je eine Zeile. Die Einträge im Marktplatz selbst (Repo family-project,
   PWA Toolpoint) macht diese Sitzung nicht – nur die Links für Klaus bereitstellen.

## Feste Regeln

Keine Fassung zweimal ausgeben (vorher die tatsächlichen Releases prüfen). Keine Prüfung abschalten oder überspringen. Keine Geheimnisse
im Repo oder Chat. Klone nie von Hand ändern, nur nachziehen. Bei rotem Release-Lauf: Ursache finden, höchstens einmal neu starten.
Codex ist raus.

## Startauftrag

```
Lies im Datei-Organizer docs/BRIEF_NACHT_2026-11-28_AUSGABE.md und arbeite ihn durch bis morgen früh.
Tokens sparen, kurze Antworten, im Hintergrund arbeiten. Fragen selbst beantworten, selbst merken, Repos bei Bedarf selbst hinzufügen. Selbst mergen. Veröffentlichen ist freigegeben
(fertige APK und Windows-Dateien am GitHub-Release für den Pro-Marktplatz), sobald alle Proben grün sind.
```

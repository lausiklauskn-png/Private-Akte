# Abschluss Nachtauftrag 28./29.11.2026: Pro-Fassungen für den Marktplatz ausgegeben

Auftrag: `docs/BRIEF_NACHT_2026-11-28_AUSGABE.md`. Alles gebaut, gemergt (CI grün) und veröffentlicht; je App APK und Windows-Installer
am GitHub-Release `v<Fassung>` (dort holt der Pro-Marktplatz), Downloads ohne Anmeldung geladen und per SHA-256 geprüft.

| App | Fassung | Release | APK (Bytes · SHA-256) | Windows (Bytes · SHA-256) |
|---|---|---|---|---|
| Datei-Organizer Pro | 0.4.26 (Code 66) | [v0.4.26](https://github.com/lausiklauskn-png/Datei-Organizer/releases/tag/v0.4.26) | 72.119.172 · `eb2447f5…9644` | 87.288.143 · `e6ac6dc0…8716` |
| Private Akte Pro | 0.9.13 (Code 103) | [v0.9.13](https://github.com/lausiklauskn-png/Private-Akte/releases/tag/v0.9.13) | 225.785.031 · `666f41a6…e1bf` | 103.160.392 · `772f79cf…2cdf` |
| Private Brain Pro | 1.0.61 (Code 61) | [v1.0.61](https://github.com/lausiklauskn-png/Privat-Brain-Pro/releases/tag/v1.0.61) | 62.250.871 · `84f2f707…5e0c` | 102.467.696 · `7e5eedab…f5d5` |
| Familienakte Pro | 2.28.80 | [v2.28.80](https://github.com/lausiklauskn-png/Meine-Familienakte/releases/tag/v2.28.80) | 82.371.795 · `1f2289bb…7142` | 96.631.281 · `94ac8312…2458` |

Volle Prüfsummen und Läufe: Nachweise `docs/VEROEFFENTLICHUNG-<Fassung>` je Repo. Alle auch auf dem Update-Server (Fähnchen), außer Windows
der Privaten Akte (dort gibt es keine Updates).

## Was drin ist

- **Datei-Organizer 0.4.26:** „Mit großer KI sortieren“ (Pseudo-Kern, „KI fragt erst nach“, „Wer ist wer?“, Lehrfälle) jetzt auch in Android und Windows.
- **Familienakte 2.28.80** (#245): Sortier-Kern nachgezogen; Eingang „Mit großer KI sortieren“ mit „KI fragt erst nach“, „Was sieht die KI?“,
  „Wer ist wer?“, Auge an der Plan-Zeile; Knopf ✦ „Mit KI arbeiten“ auf denselben Weg (`lib/ki-weg.ts`: Maske, Firmen lesbar, Diktat, mehrere
  Dateien D01 …, Claude/ChatGPT/Gemini oder Datei, Rückweg-Prüfung, Ergebnis zurück ins zuletzt benutzte Textfeld).
- **Private Akte 0.9.13** (#110, #111): Klon Datei-Organizer (KI-Karte im Rahmen, Übergabe bringt die KI-Einordnung mit, `vendor/maske/` im Paket),
  Eingang-Fenster mit Rückfragen/„Was sieht die KI?“/„Wer ist wer?“, Klon Private Brain Pro 1.0.61.
- **Private Brain Pro 1.0.61** (#171): Mail › „KI beim Schreiben“ wie im Organizer (Pseudo-Kern mit Pin, Firmen lesbar, Anbieter-Knöpfe,
  „Als Datei“, Rückfragen, beide Klappfenster, Rückweg-Prüfung; Mistral bleibt wahlweise).
- **Neu für den Marktplatz:** Windows-Installer hängt jetzt auch am Release `v<Fassung>` – Datei-Organizer `windows-release.yml`,
  Familienakte und Private Brain Pro neuer Ablauf `marktplatz-release.yml` (holt APK/Installer aus den vorhandenen Releases, legt sie an
  `v<Fassung>`, prüft von außen). Private Akte konnte das schon.

## Entscheidungen (selbst getroffen)

- Drei Helfer haben parallel gebaut (Familienakte, Private Akte, Private Brain Pro); die Ausgaben habe ich der Reihe nach selbst gestartet,
  nie zwei auf denselben Update-Server zugleich.
- Familienakte: Windows-Probe war zweimal an verschiedenen, schon auf main bekannten wackeligen Stellen rot (Swing-Speicherdialog,
  Modell-Suchknopf). Nicht abgeschaltet; ein erlaubter Neustart, danach mit dem fälligen Eintrag in `lib/app-stand.ts` neu geprüft – grün.
- Private Akte, Web-Probe: kurz vor Mitternacht UTC rot, weil der Probe-Termin „heute + Uhrzeit“ über 0 Uhr rutscht; mit Zeitzone mittags 551 grün.
  Gehört in die Probe, nicht in die App (offen, siehe unten).

## Nicht geschafft / offen

- Pseudo-Fenster und Mail-Versand der Familienakte haben noch keine Rückfragen und kein „Wer ist wer?“ (Brief sah es als „mitziehen“ vor).
- ✦ in der Familienakte: gemerkte KI-Sitzungen entfallen; Russisch/Polnisch zeigen neue Sätze in Private Brain Pro auf Deutsch; Mistral fragt nicht nach.
- Probe der Privaten Akte um Mitternacht (Termin „heute + Uhrzeit“) zeitfest machen.
- Alles am Gerät ungeprüft; der Prüflauf mit echten Daten (Brief Punkt 3) steht aus.
- Einträge im Marktplatz selbst (family-project, PWA Toolpoint) macht eine andere Sitzung – die Links oben genügen.

## Startauftrag

```
Lies im Datei-Organizer docs/BRIEF_ABSCHLUSS_2026-11-29_NACHT-AUSGABE.md. Ein Prüflauf mit echten Daten am Gerät nach
docs/BRIEF_SITZUNG_2026-11-29_PRO-AUSGABE-KI-SORTIEREN.md Punkt 3; nur Blocker beheben, Rest in eine Liste. Kurz, tokensparend.
```

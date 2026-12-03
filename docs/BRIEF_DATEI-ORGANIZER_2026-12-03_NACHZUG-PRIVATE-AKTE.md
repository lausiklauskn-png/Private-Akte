# Brief an die Datei-Organizer-Sitzung – Nachzug in die Private Akte (03.12.2026)

Klaus 03.12.2026: die Datei-Organizer-Sitzung zieht ihren fertigen Stand selbst in die Private Akte nach
(und in die Familienakte), **sobald die Sitzung der Privaten Akte mit 0.9.28 fertig ist** – Klaus sagt Bescheid.

## Vorher

- Repo `lausiklauskn-png/Private-Akte` in die Sitzung holen, `CLAUDE.md` dort lesen (Abschnitt „Feste Regeln“).
- Den Stand im Datei-Organizer erst auf dessen `main` zusammenführen; nachgezogen wird ein Commit von `main`.
- Stand heute: Klon `datei-organizer` @ `d37e179` (`klone/datei-organizer.herkunft.json`). Nächste Fassung der Akte: 0.9.29 – Code 119
  (falls 0.9.28 dann schon veröffentlicht ist; sonst steht die nächste Fassung oben in der `CLAUDE.md` der Akte).

## Nachziehen

```
node tools/klon-nachziehen.mjs datei-organizer --quelle <pfad-zum-datei-organizer> --stand <commit>
git add -f klone/ && node tools/klon-nachziehen.mjs --pruefen
npm run bau            # Rahmen-Seiten und Bündel neu; danach npm run bau:pruefen
```

Klone nie von Hand ändern. Farben des Organizers in der Akte: `rahmen/organizer-thema.css` (nur Farben).

## Proben (Server: `python3 -m http.server 8765` im Repo, Ordner `p/` anlegen)

`node tests/probe.cjs` (mit Organizer im Rahmen, Übergabe, Eingang), `tests/akte-0926.cjs` (ähnlich wie … über `pdfkennung.ts`),
`tests/eingang-bereich.cjs`, `tests/handy-dicht.cjs`, `tests/copilot.cjs`, `node tools/native/test-native.mjs`. Alle grün.

## Fassung und Ausgabe

- Fassung an allen Stellen erhöhen: `sw.js`, `app.js` (`FASSUNG`), `index.html` (`?v=`), `android/app/build.gradle` (versionCode/-Name),
  `windows/package.json`, `windows/package-lock.json`, `windows/src-tauri/tauri.conf.json`, `Cargo.toml`, `Cargo.lock`,
  `tests/probe.cjs` und `tests/copilot.cjs` (Fassung in der Probe).
- PR, CI grün, zusammenführen. Dann „Android-App signiert“ von `main` mit `veroeffentlichen = ja`, danach „Windows-App“ ebenso.
  Download von außen prüfen (`SHA256SUMS`, `SHA256SUMS-windows`), Nachweis `docs/VEROEFFENTLICHUNG-<Fassung>.md` wie 0.9.27,
  in `CLAUDE.md` vermerken („veröffentlicht …, nicht erneut auslösen; nächste …“). Eine Fassung nur einmal ausgeben.
- Die Web-App (PWA) ist `main` über Pages – kommt mit dem Zusammenführen von selbst.

## Familienakte

Dort gilt deren eigene `CLAUDE.md` (Klon-Werkzeug und Ausgabe nach deren Regeln). Die Sitzung der Privaten Akte arbeitet dort nicht.

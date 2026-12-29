#!/usr/bin/env bash
# Gleiche Dateien nur einmal im Paket (0.9.70): die gebaute App im Emulator, ohne Netz. Aufruf aus dem Emulator-Schritt der CI; die APKs liegen in work/paket/.
set -uo pipefail
cd "$(dirname "$0")/../.." || exit 1
app=de.familyprojekt.privateakte.debug; raus=work/paket
einbauen(){ local v; for v in 1 2 3 4; do timeout 300 adb install -r -t -d "$1" && return 0; sleep 12; done; return 1; }
# 0.9.73: Stürzt die App mitten in einer Probe ab, sagt der Testlauf nur „Process crashed“. Dann stehen hier die Spuren des Systems (Java, nativ, WebView, Speichermangel).
spuren(){ echo "--- Spuren des Absturzes ($1)"; timeout 30 adb logcat -d -b main,system,crash -v time AndroidRuntime:E DEBUG:F libc:F chromium:F lowmemorykiller:I lmkd:I ActivityManager:W Process:I '*:S' | grep -vE 'Slow|Unable to start service' | tail -70 | tee "$raus/spuren-$1.txt"; timeout 20 adb shell cat /proc/meminfo | head -3; }
adb shell input keyevent 82
einbauen "$raus/app.apk" && einbauen "$raus/test.apk" || exit 1
# Bank-Mitteilungen (Portemonnaie): echter Dienst, echter Schlüsselspeicher, erfundene Mitteilungen der Shell. Vor dem Lauf ohne Netz, damit ein Fehler dort ihn nicht verdeckt.
bank=0; adb logcat -c; timeout 420 adb shell am instrument -w -r -e class de.familyprojekt.privateakte.BankMeldungDienstTest "$app.test/androidx.test.runner.AndroidJUnitRunner" > "$raus/bank.txt" 2>&1
timeout 30 adb logcat -d -v time PA-Bank:I '*:S' | sed -nE 's/.*PA-Bank *\( *[0-9]+\): //p' | tee "$raus/bank-werte.txt"
if grep -q '^OK (1 test' "$raus/bank.txt" && [ "$(grep -c 'nichts gelesen' "$raus/bank-werte.txt")" = 4 ]; then echo "BANK gruen"; else echo "BANK ROT"; spuren bank; grep -A14 'stack=' "$raus/bank.txt" | head -30; tail -5 "$raus/bank.txt"; bank=1; fi
# Eigener Anschluss am Pro-Tresor (0.9.71): beschädigtes Fach aus 0.9.70 durch Seite, Brücke, Plugin und Androids Speicherzugriff.
adb logcat -c; timeout 420 adb shell am instrument -w -r -e tresor 1 -e class de.familyprojekt.privateakte.TresorAnschlussTest "$app.test/androidx.test.runner.AndroidJUnitRunner" > "$raus/tresor.txt" 2>&1
timeout 30 adb logcat -d -v time PA-Tresor:I '*:S' | sed -nE 's/.*PA-Tresor *\( *[0-9]+\): //p' | tee "$raus/tresor-werte.txt"
if grep -q '^OK (1 test' "$raus/tresor.txt" && grep -q 'danach frei' "$raus/tresor-werte.txt"; then echo "TRESOR gruen"; else echo "TRESOR ROT"; spuren tresor; grep -A14 'stack=' "$raus/tresor.txt" | head -30; tail -5 "$raus/tresor.txt"; bank=1; fi
# Einkaufsliste ohne Ziffern (0.9.78): ohne Absender abgewiesen, mit Absender fragt die Seite genau einmal.
adb logcat -c; timeout 420 adb shell am instrument -w -r -e liste 1 -e class de.familyprojekt.privateakte.ListeAnnehmenEmulatorTest "$app.test/androidx.test.runner.AndroidJUnitRunner" > "$raus/liste.txt" 2>&1
timeout 30 adb logcat -d -v time PA-Liste:I '*:S' | sed -nE 's/.*PA-Liste *\( *[0-9]+\): //p' | tee "$raus/liste-werte.txt"
if grep -q '^OK (1 test' "$raus/liste.txt" && grep -q 'danach frei' "$raus/liste-werte.txt"; then echo "LISTE gruen"; else echo "LISTE ROT"; spuren liste; grep -A14 'stack=' "$raus/liste.txt" | head -30; tail -5 "$raus/liste.txt"; bank=1; fi
# Ablegen bei dunklem Bildschirm (0.9.70): gut sieben Minuten, weil Android eine verdeckte Seite erst nach fünf einfriert.
adb logcat -c; timeout 1200 adb shell am instrument -w -r -e hintergrund 1 -e class de.familyprojekt.privateakte.HintergrundTest "$app.test/androidx.test.runner.AndroidJUnitRunner" > "$raus/hintergrund.txt" 2>&1
timeout 30 adb logcat -d -v time PA-Hintergrund:I '*:S' | sed -nE 's/.*PA-Hintergrund *\( *[0-9]+\): //p' | tee "$raus/hintergrund-werte.txt"
if grep -q '^OK (1 test' "$raus/hintergrund.txt" && grep -q 'danach frei' "$raus/hintergrund-werte.txt"; then echo "HINTERGRUND gruen"; else echo "HINTERGRUND ROT"; spuren hintergrund; grep -A14 'stack=' "$raus/hintergrund.txt" | head -30; tail -5 "$raus/hintergrund.txt"; bank=1; fi
# Wirklich ohne Netz: WLAN und Daten abschalten allein ließ den Emulator verbunden (25.12.2026). Gemessen wird mit einem Verbindungsversuch, nicht mit navigator.onLine.
adb shell cmd connectivity airplane-mode enable; adb shell svc wifi disable; adb shell svc data disable; ohne=""
for i in $(seq 12); do sleep 5; if ! timeout 10 adb shell ping -c 1 -W 3 8.8.8.8 >/dev/null 2>&1; then ohne=1; break; fi; done
adb shell dumpsys connectivity | grep -i "active default network" | head -1
[ -n "$ohne" ] || { echo "::error::Der Emulator bleibt verbunden – der Lauf ohne Netz sagt so nichts aus"; exit 1; }
echo "OHNE NETZ"; adb logcat -c
timeout 1500 adb shell am instrument -w -r -e paket 1 -e class de.familyprojekt.privateakte.PaketTest "$app.test/androidx.test.runner.AndroidJUnitRunner" > "$raus/lauf.txt" 2>&1
timeout 30 adb logcat -d -v time PA-Paket:I '*:S' | sed -nE 's/.*PA-Paket *\( *[0-9]+\): //p' | tee "$raus/werte.txt"
if grep -q '^OK (1 test' "$raus/lauf.txt" && grep -q 'Gegenprobe ohne Umleitung' "$raus/werte.txt"; then echo "PAKET gruen"; else echo "PAKET ROT"; grep -A14 'stack=' "$raus/lauf.txt" | head -30; tail -5 "$raus/lauf.txt"; exit 1; fi
exit $bank

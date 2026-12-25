#!/usr/bin/env bash
# Gleiche Dateien nur einmal im Paket (0.9.70): die gebaute App im Emulator, ohne Netz. Aufruf aus dem Emulator-Schritt der CI; die APKs liegen in work/paket/.
set -uo pipefail
cd "$(dirname "$0")/../.." || exit 1
app=de.familyprojekt.privateakte.debug; raus=work/paket
einbauen(){ local v; for v in 1 2 3 4; do timeout 300 adb install -r -t -d "$1" && return 0; sleep 12; done; return 1; }
adb shell input keyevent 82
einbauen "$raus/app.apk" && einbauen "$raus/test.apk" || exit 1
adb shell svc wifi disable; adb shell svc data disable; sleep 5; adb logcat -c
timeout 1500 adb shell am instrument -w -r -e paket 1 -e class de.familyprojekt.privateakte.PaketTest "$app.test/androidx.test.runner.AndroidJUnitRunner" > "$raus/lauf.txt" 2>&1
timeout 30 adb logcat -d -v time PA-Paket:I '*:S' | sed -nE 's/.*PA-Paket *\( *[0-9]+\): //p' | tee "$raus/werte.txt"
if grep -q '^OK (1 test' "$raus/lauf.txt" && grep -q 'Gegenprobe ohne Umleitung' "$raus/werte.txt"; then echo "PAKET gruen"; else echo "PAKET ROT"; grep -A14 'stack=' "$raus/lauf.txt" | head -30; tail -5 "$raus/lauf.txt"; exit 1; fi

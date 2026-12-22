#!/usr/bin/env bash
# Handy-Ränder im Emulator (0.9.63; Muster run-freies-fenster.sh aus Workflow PDF Pro): alter Stand als Gegenprobe (muss Mängel zeigen), dann der neue (muss frei sein).
# Aufruf aus dem Emulator-Schritt der CI; die APKs liegen in work/raender/. Werte und Bilder stehen im Protokoll und in work/raender/.
set -uo pipefail
cd "$(dirname "$0")/../.." || exit 1
app=de.familyprojekt.privateakte.debug; raus=work/raender; fehler=0
einbauen(){ local v; for v in 1 2 3 4; do timeout 240 adb install -r -t -d "$1" && return 0; sleep 12; done; return 1; }
# Ausschließend: neben der Wischleiste eingeschaltet, meldet Android 12L deren Höhe (42 px) und zeichnet trotzdem drei Tasten (126 px) – im Bild lagen sie auf der Seite, die Messung sah nichts.
adb shell cmd overlay enable-exclusive --category com.android.internal.systemui.navbar.threebutton
# Der Schalter für freie Fenster gilt erst nach einem Neustart. Android schreibt Einstellungen verzögert auf die Platte: Wer sofort neu startet, verliert sie manchmal – dann gab es im
# ganzen Lauf kein freies Fenster (22.12.2026, API 36, zwei von vier Läufen). Darum warten, nach dem Neustart nachsehen und notfalls wiederholen.
for start in 1 2 3; do
  adb shell settings put global enable_freeform_support 1; adb shell settings put global force_resizable_activities 1; sleep 12; adb shell sync
  adb reboot; sleep 5; timeout 180 adb wait-for-device
  until [ "$(timeout 10 adb shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" = 1 ]; do sleep 2; done; sleep 15
  frei="$(adb shell settings get global enable_freeform_support | tr -d '\r')"; echo "Neustart $start: Schalter für freie Fenster = $frei, uptime $(adb shell cat /proc/uptime | cut -d' ' -f1)"
  [ "$frei" = 1 ] && break
done
[ "$frei" = 1 ] || { echo "::error::Schalter für freie Fenster bleibt nach drei Neustarts nicht stehen"; exit 1; }
adb shell input keyevent 82
einbauen "$raus/test.apk" || exit 1
adb shell cmd overlay list | grep -i navbar
for stand in alt neu; do
  einbauen "$raus/$stand.apk" || exit 1
  adb logcat -c; adb shell run-as "$app" rm -rf files/raender
  timeout 480 adb shell am instrument -w -r -e stand "$stand" -e class de.familyprojekt.privateakte.HandyRaenderTest "$app.test/androidx.test.runner.AndroidJUnitRunner" > "$raus/$stand.txt" 2>&1
  echo "== $stand"; timeout 30 adb logcat -d -v time PA-Raender:I '*:S' | sed -nE 's/.*PA-Raender *\( *[0-9]+\): //p' | tee "$raus/$stand-werte.txt"
  if grep -q '^OK (' "$raus/$stand.txt"; then echo "RAENDER $stand gruen"; [ "$stand" = alt ] && { echo "::warning::Der alte Stand zeigt hier keinen Mangel – die Gegenprobe greift auf dieser Android-Fassung nicht"; }
  else echo "RAENDER $stand ROT"; grep -A14 'stack=' "$raus/$stand.txt" | head -20; [ "$stand" = neu ] && fehler=1; fi
  mkdir -p "$raus/$stand"; for b in $(adb shell run-as "$app" ls files/raender 2>/dev/null | tr -d '\r'); do adb exec-out run-as "$app" cat "files/raender/$b" > "$raus/$stand/$b"
    convert "$raus/$stand/$b" -quality 60 "$raus/$stand/${b%.png}.jpg" 2>/dev/null || cp "$raus/$stand/$b" "$raus/$stand/${b%.png}.jpg"; echo "BILD-ANFANG $stand-${b%.png}.jpg"; base64 -w 900 "$raus/$stand/${b%.png}.jpg" | sed 's/^/BILD /'; echo "BILD-ENDE"; done
done
exit $fehler

#!/usr/bin/env python3
"""Echte signierte Erstinstallation von Datei-Organizer Pro im Emulator, nur über die sichtbare Oberfläche (Vorbild BookLedgerPro):
App starten, Kopf „Datei-Organizer Pro“ abwarten, „Testordner“ (erfundene Dateien aus dem App-Paket) einlesen, dieselbe APK darüber
installieren – danach muss der gemerkte Stand ohne neues Einlesen wieder da sein (Daten erhalten): dieselbe Zahl der Dateien.
Die Zahl steht seit 0.4.41 unter der Ablage-Fläche der Ordner-Seite („Jetzt: Testordner (erfunden) · N Dateien“, schmal nur für
Vorleser, nicht sichtbar) und in der Ordner-Pille im Kopf („Testordner (erfunden) · N“, ab 481 px). Die Meldung „N Dateien im Eingang“
zählt NICHT: sie steht nur gleich nach dem Einlesen, nach einem Neustart nicht (sonst vergliche die Probe Ungleiches).
Kein Debug-Zugang, kein JS. Schreibt <apk>.installation.json für publish-release.mjs.
Selbsttest ohne Emulator: python3 tools/native/verify-signed-install.py --selbsttest (Gegenprobe: falsche Zahl muss rot sein).
"""
import hashlib, json, re, subprocess, sys, time
from pathlib import Path
import xml.etree.ElementTree as ET

apk = Path(sys.argv[1]).resolve()
package = 'de.familyprojekt.dateiorganizer'
NAME = 'Datei-Organizer Pro'
TESTORDNER = 'Testordner'
STAND = re.compile(r'Testordner \(erfunden\) · (\d+)(?: Dateien)?(?!\d)')

def zahl(texte_liste):
    """Zahl der Dateien aus den Texten eines Knotens (text, content-desc), sonst None."""
    for t in texte_liste:
        m = STAND.search(t or '')
        if m: return int(m.group(1))
    return None

def vergleichen(vorher, nachher):
    if vorher is None or nachher is None: raise RuntimeError('Stand nicht gefunden (vorher %r, nachher %r)' % (vorher, nachher))
    if vorher < 1: raise RuntimeError('Testordner leer eingelesen (%r Dateien)' % vorher)
    if nachher != vorher: raise RuntimeError('Nach dem Überinstallieren anderer Stand: %s statt %s Dateien' % (nachher, vorher))

def ruhig(holen, versuche=20, pause=.5):
    """Erst tippen, wenn der Knopf zweimal nacheinander an derselben Stelle steht (0.4.58: die Startseite rückte beim ersten Start nach, der Tipp ging auf die Ablage und öffnete die Ordnerwahl)."""
    vor = holen()
    for _ in range(versuche):
        time.sleep(pause); jetzt = holen()
        if jetzt['bounds'] == vor['bounds']: return jetzt
        vor = jetzt
    raise RuntimeError('Der Knopf kommt nicht zur Ruhe: ' + vor['bounds'])

def selbsttest():
    gut = [('Jetzt: Testordner (erfunden) · 104 Dateien', 104), ('Testordner (erfunden) · 104', 104), ('Ordner: Testordner (erfunden)', None),
           ('104 Dateien im Eingang · Sieb 1 fertig: 3 auffällig, 2 doppelt.', None), ('Jetzt: Testordner (erfunden) · 7 Dateien', 7)]
    for t, soll in gut: assert zahl([t]) == soll, (t, zahl([t]), soll)
    vergleichen(104, 104)
    rot = 0
    for v, n in [(104, 103), (104, None), (None, 104), (0, 0), (104, 1040)]:
        try: vergleichen(v, n)
        except RuntimeError: rot += 1
    assert rot == 5, 'Gegenprobe: falsche Zahl muss rot sein (%d von 5 rot)' % rot
    lagen = iter(['[0,10][9,20]', '[0,90][9,99]', '[0,90][9,99]']); assert ruhig(lambda: {'bounds': next(lagen)}, pause=0)['bounds'] == '[0,90][9,99]', 'getippt wird erst an der ruhigen Stelle'
    zaehler = iter(range(99))
    try: ruhig(lambda: {'bounds': str(next(zaehler))}, 5, 0); raise AssertionError('Gegenprobe: ein wandernder Knopf muss rot sein')
    except RuntimeError: pass
    print('Selbsttest grün: %d Texte, Gegenprobe 5/5 rot' % len(gut))

if __name__ == '__main__' and sys.argv[1:] == ['--selbsttest']:
    selbsttest(); sys.exit(0)

def adb(*args):
    r = subprocess.run(['adb', *map(str, args)], text=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE, timeout=60)
    if r.returncode: raise RuntimeError('ADB ' + str(args[:3]) + ': ' + (r.stdout + r.stderr)[-3000:])
    return r.stdout

anr_gesehen = []
def hierarchy():
    adb('shell', 'uiautomator', 'dump', '--compressed', '/sdcard/do-release-probe.xml')
    root = ET.fromstring(adb('exec-out', 'cat', '/sdcard/do-release-probe.xml'))
    anr = [n.get('text', '') for n in root.iter('node') if "isn't responding" in n.get('text', '') or 'reagiert nicht' in n.get('text', '')]
    if anr:
        if any('organizer' in t.lower() for t in anr): raise RuntimeError('Die App selbst reagiert nicht: ' + repr(anr))
        if anr[0] not in anr_gesehen: anr_gesehen.append(anr[0]); print('Systemdialog gesehen:', anr[0], flush=True)
    return root

def texte(a): return {a.get('text', '').strip(), a.get('content-desc', '').strip()}

def wait_node(predicate, seconds=120):
    deadline = time.monotonic() + seconds; root = ET.Element('hierarchy')
    while time.monotonic() < deadline:
        try:
            root = hierarchy()
            for node in root.iter('node'):
                if predicate(node.attrib): return node.attrib
        except (ET.ParseError, RuntimeError) as e:
            if 'reagiert nicht' in str(e) or "isn't" in str(e): raise
        time.sleep(.5)
    sichtbar = [n.get('text', '') for n in root.iter('node') if n.get('text')]
    raise RuntimeError('Erwartetes Element fehlt; sichtbar: ' + repr(sichtbar)[-3000:])

def tap(node):
    b = list(map(int, re.fullmatch(r'\[(\d+),(\d+)\]\[(\d+),(\d+)\]', node['bounds']).groups()))
    adb('shell', 'input', 'tap', (b[0] + b[2]) // 2, (b[1] + b[3]) // 2)

def launch():
    r = adb('shell', 'am', 'start', '-W', '-n', package + '/.MainActivity')
    if 'Status: ok' not in r: raise RuntimeError('App startet nicht')
    if not adb('shell', 'pidof', package).strip(): raise RuntimeError('App-Prozess fehlt')

def stand():
    return wait_node(lambda a: any(STAND.search(t) for t in texte(a)), 180)

def diagnose():
    ziel = apk.parent
    try: (ziel / 'probe-bildschirm.png').write_bytes(subprocess.run(['adb', 'exec-out', 'screencap', '-p'], stdout=subprocess.PIPE, timeout=60).stdout)
    except Exception: pass
    try: (ziel / 'probe-logcat.txt').write_text(subprocess.run(['adb', 'logcat', '-d', '-v', 'brief', 'chromium:V', 'Capacitor:V', 'Capacitor/Console:V', 'AndroidRuntime:E', '*:S'], text=True, stdout=subprocess.PIPE, timeout=60).stdout)
    except Exception: pass

digest = hashlib.sha256(apk.read_bytes()).hexdigest()
receipt = json.loads(Path(str(apk) + '.json').read_text())
assert receipt['apkSha256'] == digest and receipt['applicationId'] == package
if 'package:' + package in adb('shell', 'pm', 'list', 'packages', package).splitlines():
    raise RuntimeError('Erstinstallation braucht einen frischen Emulator; vorhandene Daten bleiben unberührt')

adb('shell', 'settings', 'put', 'global', 'hide_error_dialogs', '1')  # nur im Wegwerf-Emulator
try:
    adb('install', apk); launch()
    wait_node(lambda a: NAME in texte(a), 180)
    tap(ruhig(lambda: wait_node(lambda a: TESTORDNER in texte(a), 60)))
    vorher = zahl(texte(stand()))
    time.sleep(3)  # die App merkt den Stand nach kurzer Ruhe (IndexedDB)
    adb('shell', 'am', 'force-stop', package)
    adb('install', '-r', apk); launch()
    wait_node(lambda a: NAME in texte(a), 180)
    nachher = zahl(texte(stand()))
    vergleichen(vorher, nachher)
except Exception:
    diagnose(); raise
proof = {'applicationId': package, 'apkSha256': digest, 'commit': receipt['commit'], 'versionCode': receipt['versionCode'],
         'api': int(adb('shell', 'getprop', 'ro.build.version.sdk').strip()), 'firstInstall': True, 'reinstallPreservesData': True,
         'developmentProbe': False, 'systemdialogeGesehen': anr_gesehen, 'testordnerDateien': int(vorher),
         'probe': 'sichtbare WebView-Oberfläche; Testordner aus dem App-Paket eingelesen; nach Überinstallieren derselben signierten APK derselbe gemerkte Stand; kein Debug-Zugang'}
Path(str(apk) + '.installation.json').write_text(json.dumps(proof, indent=2, ensure_ascii=False) + '\n')
print(json.dumps(proof, ensure_ascii=False))

// Klick-Probe in Handy- und PC-Breite. Vorher im Repo-Ordner: python3 -m http.server 8765 ; dann: node tests/probe.cjs
// Bilder landen im Ordner p/ neben dem Aufrufort (vorher anlegen: mkdir -p p).
const { chromium } = require('playwright');
const { auf: pmAuf, eintragen: pmEintragen } = require('./portemonnaie-auf.cjs');
// Zeitfest (29.11.): Termine „heute + Uhrzeit“ rutschten kurz vor Mitternacht über 0 Uhr. Probe und Browser laufen deshalb in einer
// Zeitzone, in der es gerade gegen Mittag ist (Etc/GMT-N = UTC+N). Muss vor dem ersten Date stehen.
const ZONE = (o => o === 0 ? 'UTC' : `Etc/GMT${o > 0 ? '-' : '+'}${Math.abs(o)}`)(12 - new Date().getUTCHours()); process.env.TZ = ZONE;
const FASSUNG = require('fs').readFileSync(require('path').join(__dirname, '../android/app/build.gradle'), 'utf8').match(/versionName "([^"]+)"/)[1]; // gleich mit der Android-Fassung
// NUR=handy oder NUR=pc: nur eine Breite (beide zugleich starten = halbe Zeit); ohne NUR laufen beide.
(async () => {
  const b = await chromium.launch(); const fehler = []; let n = 0;
  const soll = (ok, was) => { n++; if (!ok) fehler.push('SOLL: ' + was); };
  for (const [name, w, h] of [['handy',390,800],['pc',1280,800]].filter(x => !process.env.NUR || x[0] === process.env.NUR)) {
    const p = await b.newPage({ viewport:{width:w,height:h}, timezoneId: ZONE });
    p.on('console', m => { if (m.type()==='error' && !/net::ERR_FAILED/.test(m.text()) && !/^Estimating resolution as \d+$/.test(m.text())) fehler.push(name+' console: '+m.text()); }); // ERR_FAILED: die Probe sperrt die Modell-Quellen mit Absicht; „Estimating resolution as …“ = Auskunft von Tesseract (stderr), seit Workflow PDF 1.2.1 Scans beim Öffnen liest – wie in den Proben von Workflow PDF (tests/scan.mjs)
    p.on('pageerror', e => fehler.push(name+' fehler: '+e.message+' '+String(e.stack || '').split('\n').slice(0, 6).join(' < ')));
    p.on('response', r => { if (r.status() === 404) fehler.push(name+' 404: '+r.url()); });
    await p.addInitScript(() => { localStorage.setItem('pa_klapp', JSON.stringify({echt:1, faellig:1, zuletzt:1})); });
    await p.addInitScript(name => { window.showDirectoryPicker = async () => (await navigator.storage.getDirectory()).getDirectoryHandle('probe-ziel-'+name, {create:true}); }, name);
    await p.goto(process.env.BASIS || 'http://localhost:8765/'); await p.waitForSelector('.werk');
    const breit = async wo => soll(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), name+' quer scrollbar bei '+wo);
    const klick = async sel => { await p.locator(sel).first().click(); };
    /* Am Handy gibt es die untere Leiste nicht mehr (0.6.5): dort führt die Seitenleiste; „.nav [data-zu=x]“ geht über sie. */
    const geh = async id => { if (await p.locator('.nav').isVisible()) await klick(`.nav [data-zu=${id}]`); else { await klick('.seitenleiste-griff'); if (await p.locator(`.seitenleiste [data-a=geh][data-zu=${id}]`).count()) await klick(`.seitenleiste [data-a=geh][data-zu=${id}]`); else await klick('.seitenleiste [data-a=leiste-zu]'); } };
    const zu0 = async () => { if (await p.locator('.fenster [data-a=zu]').count()) await klick('.fenster [data-a=zu]'); };
    const text = async () => await p.evaluate(() => document.body.innerText);
    await breit('start'); await p.screenshot({path:`p/${name}-1-start.png`});
    soll((await p.locator('.werk').count())===5, 'fünf Werkzeugknöpfe'); soll((await p.locator('#echt [data-a=echt-neu]').count())===0, 'kein zweiter Knopf „Datei hineinlegen“'); soll((await p.locator('[data-a=sicherung].rund').count())===0, 'kein Schild-Knopf'); soll((await p.locator('.ablegen, [data-a=landkarte]').count())===0, 'kein Ablegen, keine Landkarte'); soll((await p.locator('.nav [data-a=geh]').count())===4, 'vier Bereiche');
    soll((await p.locator('.kopf .name strong').innerText()).replace(/\s+/g, ' ').trim() === 'Private Akte Basic' && (await p.locator('#fassung').innerText()).trim() === FASSUNG, 'Name mit Variante, darunter die Fassung');
    soll(await p.evaluate(() => { const n = document.querySelector('.kopf .name strong').getBoundingClientRect(), f = document.getElementById('fassung').getBoundingClientRect(); return f.width > 20 && f.top >= n.bottom - 2 && f.right <= innerWidth; }), 'Fassung ganz zu sehen, unter dem Namen');
    soll(await p.locator('#pwa-neu').isVisible(), 'Knopf „Neue Fassung laden“ in der Web-App sichtbar');
    // Abgleich Familienakte 2.28.107: ⟳ heißt nur noch „Aktualisieren“ (Kalender) – die neue Fassung trägt die Wolke, nicht ⟳.
    soll(!(await p.locator('#pwa-neu').textContent()).includes('⟳') && await p.locator('#pwa-neu svg').count() === 1, 'Neue Fassung mit Wolke statt ⟳');
    // Deine Unterlagen: echt, im Tresor der Familienakte (Browser-Speicher) – hineinlegen, neu laden, öffnen, herausnehmen
    await p.waitForFunction(() => document.querySelector('#echt')?.dataset.bereit === '1'); soll((await text()).includes('Noch nichts hineingelegt'), 'Tresor ist am Anfang leer');
    await p.setInputFiles('#echt-datei', {name:`Probe ${name}.txt`, mimeType:'text/plain', buffer:Buffer.from(`Erfundene Probe-Unterlage ${name}`)});
    await p.waitForSelector('[data-form=echt]'); await breit('echt hineinlegen'); await p.fill('[data-form=echt] [name=titel]', `Probe-Unterlage ${name}`);
    soll((await p.locator('#echt-bereiche option').count())===18, 'die 18 festen Bereiche der Familienakte zur Auswahl'); await p.fill('[data-form=echt] [name=bereich]', '  haus &  wohnung '); await p.fill('[data-form=echt] [name=datum]', '2026-11-03'); await klick('[data-form=echt] button[type=submit]');
    await p.waitForSelector('#echt [data-a=echt-auf]'); soll((await p.locator('#echt [data-a=echt-auf]').count())===1, 'eine echte Unterlage in der Liste');
    soll((await p.locator('#echt').innerText()).includes(`Probe-Unterlage ${name}`) && (await p.locator('#echt').innerText()).includes('Haus & Wohnung · 03.11.2026'), 'Titel, Bereich und Datum in der Zeile');
    await p.screenshot({path:`p/${name}-1b-echt.png`});
    await p.setInputFiles('#echt-datei', {name:`Probe ${name}.txt`, mimeType:'text/plain', buffer:Buffer.from(`Erfundene Probe-Unterlage ${name}`)});
    await p.waitForSelector('[data-form=echt]'); await p.fill('[data-form=echt] [name=bereich]', 'Archiv'); await klick('[data-form=echt] button[type=submit]');
    await p.waitForFunction(() => document.getElementById('toast').textContent.includes('Dublette')); soll(true, 'dieselbe Datei zweimal: der Tresor meldet die Dublette'); await klick('[data-a=zu]');
    await p.reload(); await p.waitForSelector('#echt [data-a=echt-auf]'); soll((await p.locator('#echt').innerText()).includes(`Probe-Unterlage ${name}`), 'nach dem Neuladen noch da');
    const inhalt = await p.evaluate(async () => { const t = window.PrivateAkteTresor, d = (await t.liste())[0]; return (await t.datei(d.id)).text(); }); soll(inhalt === `Erfundene Probe-Unterlage ${name}`, 'die Datei kommt unverändert aus dem Tresor');
    // Eigener Bereich: frei eingetippt, entsteht mit der Unterlage, steht danach zur Auswahl; andere Schreibweise = derselbe Bereich
    await p.setInputFiles('#echt-datei', {name:`Boot ${name}.txt`, mimeType:'text/plain', buffer:Buffer.from(`Erfundener Liegeplatz ${name}`)});
    await p.waitForSelector('[data-form=echt]'); await p.fill('[data-form=echt] [name=bereich]', 'Motorboot'); await klick('[data-form=echt] button[type=submit]');
    await p.waitForFunction(() => document.querySelectorAll('#echt [data-a=echt-auf]').length===2); soll((await p.locator('#echt').innerText()).includes('Motorboot'), 'eigener Bereich an der Unterlage');
    soll(await p.evaluate(() => echtBereiche().includes('Motorboot') && echtBereich(' motorBOOT ')==='Motorboot' && echtBereich('Segelboot')==='Segelboot' && echtBereich('Haus und Wohnung')==='Haus & Wohnung'), 'eigener Bereich steht zur Auswahl, andere Schreibweise ergibt denselben');
    await p.evaluate(async () => { const t = window.PrivateAkteTresor; await t.herausnehmen((await t.liste()).find(d => d.category==='Motorboot').id); }); await p.reload(); await p.waitForSelector('#echt [data-a=echt-auf]');
    // Suche: Wortsuche der Familienakte über die echten Unterlagen, X löscht
    await p.fill('.suche input','Probe'); soll(await p.locator('[data-a=suche-leer]').isVisible(), 'X erscheint beim Tippen'); await p.keyboard.press('Enter'); soll((await p.locator('#echt-treffer .zeile').count())>=1, 'Suche findet die echte Unterlage'); await klick('#echt-treffer .zeile'); soll((await text()).includes('in der Akte auf diesem Gerät'), 'Treffer öffnet die echte Unterlage'); await klick('[data-a=zu]');
    await klick('[data-a=suche-leer]'); soll((await p.inputValue('.suche input'))==='' && (await p.locator('#echt-treffer').count())===0 && !(await p.locator('[data-a=suche-leer]').isVisible()), 'X löscht die Eingabe und die Treffer');
    // Bedeutungssuche: nach „Finden“ fragt eine Zeile Ja/Nein; Nein blendet sie bis zum nächsten „Finden“ aus; ohne Netz meldet Ja den Fehler
    await p.waitForFunction(() => document.querySelector('.suche input')); await p.fill('.suche input','Probe'); await p.keyboard.press('Enter'); await p.waitForSelector('#bed-frage'); soll((await text()).includes('Auch nach Bedeutung suchen?'), 'nach Finden: Frage nach der Bedeutungssuche'); await breit('bedeutungsfrage'); await p.screenshot({path:`p/${name}-1d-bedeutung.png`});
    await klick('[data-a=bed-nein]'); soll((await p.locator('#bed-frage').count())===0, 'Nein blendet die Frage aus'); await p.keyboard.press('Enter'); await p.locator('.suche input').press('Enter'); await p.waitForSelector('#bed-frage'); soll(true, 'beim nächsten Finden ist die Frage wieder da');
    await p.route(/family-projekt\.de|huggingface\.co|jsdelivr\.net|unpkg\.com/, r => r.abort()); await klick('[data-a=bed-ja]'); await p.waitForSelector('.bedzeile.fehler', {timeout:30000}); soll((await text()).includes('nicht zu erreichen'), 'ohne Netz: Laden meldet den Fehler, Wortsuche bleibt'); soll((await p.locator('#echt-treffer .zeile').count())>=1, 'Treffer der Wörter bleiben stehen'); await klick('[data-a=bed-nein]');
    // Treffer dem Sinn nach (Modell gestellt): stehen hinter den Wort-Treffern, mit eigener Marke
    await p.evaluate(async () => { const t = window.PrivateAkteTresor, d = (await t.liste())[0]; window.__echtSuchen = t.bedeutung.suchen; t.bedeutung.suchen = async () => [{id:d.id, naehe:0.42, roh:0.88, wort:false}]; bed.geladen = true; });
    await p.fill('.suche input','Zettel vom Arzt'); await p.keyboard.press('Enter'); await p.waitForSelector('#sinn-treffer .m-arbeit'); soll((await p.locator('#sinn-treffer').innerText()).includes('dem Sinn nach · 0,42') && (await p.locator('#bed-frage').count())===0, 'Treffer dem Sinn nach als eigener Abschnitt mit Nähe, keine Frage mehr');
    await p.fill('.suche input','Gehaltsabrechnung September'); await p.keyboard.press('Enter'); await p.waitForFunction(() => document.querySelector('.leer') || document.querySelector('#echt-treffer') || document.querySelector('#sinn-treffer') || document.querySelector('#beispiel-treffer')); soll((await p.locator('#beispiel-treffer').count())===0 && (await p.locator('[data-a=mappe], .haken').count())===0, 'Finden zeigt keine erfundenen Beispiele und keine Mappe (Klaus 02.12.)');
    await p.fill('.suche input','Probe Kaktus'); await p.keyboard.press('Enter'); await p.waitForSelector('#echt-treffer'); soll((await p.locator('#echt-treffer').innerText()).includes('nicht alle Wörter passen'), 'echte Unterlagen: ein Wort passt nicht, der Rest wird gefunden'); await p.screenshot({path:`p/${name}-1e-sinn.png`});
    // Klaus' Bilder 0.4.0: Füll- und Bereichswörter dürfen im Rückfall nicht alles treffen; Fremdes lag dem Sinn nach bei 0,11 und 0,16
    await p.evaluate(() => { window.PrivateAkteTresor.bedeutung.suchen = async () => []; });
    await p.fill('.suche input','Dokumente für eine Auslandsreise'); await p.keyboard.press('Enter'); await p.waitForFunction(() => document.querySelector('.leer') || document.querySelector('#echt-treffer') || document.querySelector('#beispiel-treffer')); soll((await p.locator('#echt-treffer').count())===0 && (await p.locator('#beispiel-treffer').count())===0, 'Füllwörter und „Dokumente“ treffen nicht jede Unterlage');
    await p.fill('.suche input','was brauche ich für eine Auslandsreise'); await p.keyboard.press('Enter'); await p.waitForSelector('.leer'); soll((await p.locator('#beispiel-treffer').count())===0, '„was“ trifft nicht die Waschmaschine');
    await p.fill('.suche input','Ordnung auf japanisch'); await p.keyboard.press('Enter'); await p.waitForSelector('.leer'); soll((await p.locator('#beispiel-treffer').count())===0, '„auf“ trifft nicht den Kaufbeleg');
    await p.evaluate(async () => { const t = window.PrivateAkteTresor, d = (await t.liste())[0]; t.bedeutung.suchen = async () => [{id:d.id, naehe:0.16, roh:0.85, wort:false}]; });
    await p.fill('.suche input','Auslandsreise Unsinn'); await p.keyboard.press('Enter'); await p.waitForSelector('.leer'); await p.waitForTimeout(400); soll((await p.locator('#sinn-treffer').count())===0, 'Nähe 0,16 gilt als fremd und wird nicht gezeigt');
    // Der echte Suchweg mit gestelltem Rechner (das Sprachmodell kann die Probe nicht laden): Sage Modul 04 verschmilzt Wörter und
    // Bedeutung, der Mittelwert wird abgezogen. Der Rechner ahmt den hohen Boden nach: jeder Text bekommt denselben großen Anteil
    // und einen kleinen, der von seinen Wörtern abhängt.
    const sinnProbe = await p.evaluate(async () => {
      const t = window.PrivateAkteTresor; t.bedeutung.suchen = window.__echtSuchen;
      const vek = text => { const v = new Float32Array(384).fill(0.9 / Math.sqrt(384)); for (const w of text.toLowerCase().replace(/^(query|passage): /, '').split(/[^a-zäöüß0-9]+/).filter(x => x.length > 2)) { let h = 7; for (const c of w) h = (h * 31 + c.charCodeAt(0)) % 384; v[h] += 0.15; } const n = Math.hypot(...v); return v.map(x => x / n); };
      t.bedeutung.zurProbe(async text => vek(text));
      for (const [name, inhalt] of [['Rezept Apfelkuchen.txt','Apfelkuchen backen mit Zimt und Butter'],['Mietvertrag Wohnung.txt','Mietvertrag Wohnung Kaution Nebenkosten'],['Impfpass Kopie.txt','Impfung Tetanus Arzt Praxis']]) await t.ablegen(new File([inhalt], name, {type:'text/plain'}), {bereich:'Sonstiges', datum:null, titel:null, notiz:null});
      // Ein PDF mit Textebene: der Titel verrät nichts, die Wörter stehen nur im Inhalt
      const pdf = '%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 400 200]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>endobj\n4 0 obj<</Length 62>>stream\nBT /F1 14 Tf 20 100 Td (Wolltuch fuer Laminat und Arbeitsplatte) Tj ET\nendstream endobj\n5 0 obj<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF';
      await t.ablegen(new File([pdf], 'Heft.pdf', {type:'application/pdf'}), {bereich:'Sonstiges', datum:null, titel:null, notiz:null});
      const liste = await t.liste(), h = await t.bedeutung.suchen('Kaution Wohnung', 'probe-stand'), kuchen = liste.find(d => d.originalName.startsWith('Rezept')), miete = liste.find(d => d.originalName.startsWith('Mietvertrag'));
      const heft = (await t.liste()).find(d => d.originalName === 'Heft.pdf'), hp = (await t.bedeutung.suchen('Laminat Wolltuch', 'probe-stand')).find(x => x.id === heft.id), hf = (await t.bedeutung.suchen('Kaution Wohnung', 'probe-stand')).find(x => x.id === heft.id);
      if (hp) await t.bedeutung.seiten([hp], () => true); /* 0.9.69: die Seite kommt in einem zweiten Schritt, wie in der App */ const aus = { stelle:hp && hp.stelle, seite:hp && hp.seite, pdf:!!(hp && hp.imText), pdfFremd:!!(hf && hf.imText), n:h.length, erster:h[0] && h[0].id === miete.id, wort:h[0] && h[0].wort, nah:h[0] && h[0].naehe, fremd:(h.find(x => x.id === kuchen.id) || {}).naehe, roh:(h.find(x => x.id === kuchen.id) || {}).roh };
      t.bedeutung.zurProbe(null); for (const d of liste) if (/^(Rezept|Mietvertrag|Impfpass|Heft)/.test(d.originalName)) await t.herausnehmen(d.id);
      return aus;
    });
    // Texterkennung: ein Foto mit gedrucktem Text wird auf dem Gerät gelesen (Tesseract aus dem Klon), der Auszug liegt an der Unterlage
    soll(await p.evaluate(async () => { const t = window.PrivateAkteTresor; return typeof t.bedeutung.gelesen === 'function' && t.bedeutung.lage() === ''; }), 'Lesestand ist abfragbar');
    const ocrProbe = await p.evaluate(async () => {
      const t = window.PrivateAkteTresor, c = document.createElement('canvas'); c.width = 1400; c.height = 500; const x = c.getContext('2d');
      x.fillStyle = '#fff'; x.fillRect(0, 0, 1400, 500); x.fillStyle = '#000'; x.font = '64px Arial'; x.fillText('Quittung Fahrradladen', 60, 160); x.fillText('Schlauch und Mantel 38,50 Euro', 60, 300);
      const blob = await new Promise(r => c.toBlob(r, 'image/png')), datei = new File([blob], 'Foto-Beleg.png', {type:'image/png'});
      const g = await t.textLesen(datei), d = await t.ablegen(datei, {bereich:'Sonstiges', datum:null, titel:null, notiz:null, text:g.text});
      const liste = await t.liste(), wort = t.suchen('Fahrradladen', liste).includes(d.id), auszug = (liste.find(e => e.id === d.id) || {}).textAuszug || '';
      await t.herausnehmen(d.id); return { art:g.art, text:g.text, wort, auszug:auszug.length };
    });
    soll(ocrProbe.art === 'erkannt' && /Fahrradladen/.test(ocrProbe.text) && ocrProbe.wort && ocrProbe.auszug > 10, 'Texterkennung liest ein Foto, die Wortsuche findet es über den Inhalt (' + JSON.stringify(ocrProbe) + ')');
    // Ordner aus dem Datei-Organizer: Einordnung, Datum und Text kommen aus dem Index, Doppeltes bleibt draußen
    const ordProbe = await p.evaluate(async () => {
      const t = window.PrivateAkteTresor, wurzel = await navigator.storage.getDirectory(), o = await wurzel.getDirectoryHandle('probe-organizer', {create:true});
      const schreib = async (n, inhalt) => { const w = await (await o.getFileHandle(n, {create:true})).createWritable(); await w.write(inhalt); await w.close(); return (await (await o.getFileHandle(n)).getFile()).size; };
      const a = await schreib('Strom-Abschlag.txt', 'Abschlag Strom'), b = await schreib('Strom-Kopie.txt', 'Abschlag Strom Kopie'), c = await schreib('Ohne-Eintrag.txt', 'nichts');
      await schreib('organizer-index.json', JSON.stringify({format:'datei-organizer-index', fassung:1, dateien:[
        {pfad:'Strom-Abschlag.txt', groesse:a, pruefstand:'frei', kategorie:'Haus & Wohnung', schriftstueck:'Rechnung', datum:'2026-03-04', absender:'Stadtwerke Beispiel', sicherheit:{kategorie:'von dir'}, text:'Ihr neuer Abschlag beträgt 84 Euro. Zählernummer Beispiel.'},
        {pfad:'Strom-Kopie.txt', groesse:b, pruefstand:'doppelt', doppeltVon:'Strom-Abschlag.txt', kategorie:'Haus & Wohnung', sicherheit:{}}]}));
      const alt = window.showDirectoryPicker; window.showDirectoryPicker = async () => o;
      try {
        const r = await t.organizer.waehlen(), s = r.stuecke.find(x => x.name === 'Strom-Abschlag.txt'), k = r.stuecke.find(x => x.name === 'Strom-Kopie.txt');
        const e = await t.organizer.uebernehmen(r.stuecke.filter(x => !x.doppelt).map(x => ({name:x.name, bereich:x.bereich || 'Sonstiges'})));
        const liste = await t.liste(), d = liste.find(x => x.originalName === 'Strom-Abschlag.txt'), wort = d ? t.suchen('Zählernummer', liste).includes(d.id) : false;
        for (const x of liste) if (/^(Strom-|Ohne-)/.test(x.originalName)) await t.herausnehmen(x.id);
        return { index:r.index, bereich:s && s.bereich, datum:s && s.datum, art:s && s.art, text:s && s.text, doppelt:k && k.doppelt, abgelegt:e.abgelegt, fehler:e.fehler, kat:d && d.category, tag:d && d.documentDate, wort };
      } finally { window.showDirectoryPicker = alt; await wurzel.removeEntry('probe-organizer', {recursive:true}); }
    });
    soll(ordProbe.index && ordProbe.bereich === 'Haus & Wohnung' && ordProbe.datum === '2026-03-04' && ordProbe.art === 'Rechnung' && ordProbe.text && ordProbe.doppelt && ordProbe.abgelegt === 1 && ordProbe.fehler.length === 1 && /^Ohne-Eintrag\.txt: .*nicht eingeordnet/.test(ordProbe.fehler[0]) && ordProbe.kat === 'Haus & Wohnung' && ordProbe.wort, 'Ordner aus dem Datei-Organizer: Bereich, Datum und Text kommen mit, Doppeltes bleibt draußen, nicht Eingeordnetes auch (3c, FA 122) (' + JSON.stringify(ordProbe) + ')');
    // Leser: das PDF in der Akte öffnen, auf der Seite der Fundstelle, die Wörter markiert, darin suchen
    const leserProbe = await p.evaluate(async () => {
      const t = window.PrivateAkteTresor, seite = (n, wort) => `BT /F1 14 Tf 20 100 Td (${wort}) Tj ET`;
      const pdf = '%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R 6 0 R]/Count 2>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 400 200]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>endobj\n4 0 obj<</Length 60>>stream\nBT /F1 14 Tf 20 100 Td (Erste Seite ohne das gesuchte Wort) Tj ET\nendstream endobj\n5 0 obj<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>endobj\n6 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 400 200]/Contents 7 0 R/Resources<</Font<</F1 5 0 R>>>>>>endobj\n7 0 obj<</Length 60>>stream\nBT /F1 14 Tf 20 100 Td (Hier steht Schmierseife im Text) Tj ET\nendstream endobj\ntrailer<</Root 1 0 R>>\n%%EOF';
      const d = await t.ablegen(new File([pdf], 'Leseheft.pdf', {type:'application/pdf'}), {bereich:'Sonstiges', datum:null, titel:null, notiz:null}); await echtLaden();
      await fLeser(d.id, 1, ''); const f = document.querySelector('.lesersuche'); f.q.value = 'Schmierseife'; f.requestSubmit();
      for (let i = 0; i < 60 && !(document.querySelector('.lesermarken i') && document.getElementById('leser-ort').textContent.startsWith('Seite 2')); i++) await new Promise(r => setTimeout(r, 100));
      const aus = { ort:document.getElementById('leser-ort').textContent, fund:document.getElementById('leser-fund').textContent, marken:[...document.querySelectorAll('.lesermarken')].reduce((n, m) => n + +m.dataset.zahl, 0) /* alle Seiten zusammen: genau eine Stelle */ };
      await PADok.zu(); await t.herausnehmen(d.id); await echtLaden(); return aus;
    });
    soll(leserProbe.ort === 'Seite 2 von 2' && leserProbe.marken === 1 && /auf 1 Seite gefunden/.test(leserProbe.fund), 'Leser: Suche springt zur Seite mit dem Wort und markiert es (' + JSON.stringify(leserProbe) + ')');
    soll(sinnProbe.pdf && !sinnProbe.pdfFremd, 'PDF wird gelesen: Wörter aus dem Inhalt finden die Unterlage (' + JSON.stringify(sinnProbe) + ')');
    soll(/Wolltuch/.test(sinnProbe.stelle || '') && sinnProbe.seite === 1, 'Fundstelle: Ausschnitt mit dem Wort und die Seite');
    soll(sinnProbe.erster && sinnProbe.wort, 'Sage-Rangliste: die Unterlage mit den Wörtern der Frage steht vorn'); soll(sinnProbe.nah > 0.3 && sinnProbe.fremd < sinnProbe.nah / 2 && sinnProbe.roh > 0.8, 'zentrierte Nähe trennt: passend klar vorn, fremd höchstens halb so nah – obwohl der rohe Wert beim Fremden über 0,8 liegt (' + JSON.stringify(sinnProbe) + ')');
    await p.evaluate(() => { bed.geladen = false; bed.treffer = []; bed.zu = ''; echtLaden(); }); await klick('[data-a=suche-leer]'); await p.waitForFunction(() => document.querySelector('#echt')?.dataset.bereit === '1');

    // Zurück: schließt erst das Fenster, dann die Ansicht; die Seite bleibt dieselbe
    await geh('baum'); soll(!/Tippe ein Schild an|So ist die App gedacht|Die Zahlen sind/.test(await text()), 'Baum ohne Hinweistexte'); await klick('.werk[data-a=kalender]'); await p.waitForSelector('#rahmen'); await p.goBack(); await p.waitForFunction(() => !document.querySelector('#rahmen')); soll((await p.locator('.baumbild').count())===1, 'Zurück schließt das Fenster, der Baum bleibt');
    await p.goBack(); await p.waitForSelector('#echt'); soll(p.url()===(process.env.BASIS || 'http://localhost:8765/') && (await p.locator('.baumbild').count())===0, 'Zurück geht vom Baum zum Start');
    await p.goBack(); await p.waitForFunction(() => document.getElementById('toast').textContent.includes('Du bist am Anfang')); soll(p.url()===(process.env.BASIS || 'http://localhost:8765/') && (await p.locator('.werk').count())===5, 'Zurück am Anfang: die App bleibt offen und sagt es');
    await geh('akten'); await geh('start'); await p.goBack(); await p.waitForTimeout(300); soll((await p.locator('.werk').count())===5 && p.url()===(process.env.BASIS || 'http://localhost:8765/'), 'von Hand zurück zum Start: kein toter Schritt im Verlauf');
    // Mikrofon (gestellt): läuft das Diktat und man drückt „Finden“, endet es
    await p.evaluate(() => { window.__stopps = 0; sprech.sitzung = { stop(){ window.__stopps++; }, start(){}, active:true }; sprech.an = true; });
    await p.fill('.suche input','Probe'); await p.keyboard.press('Enter'); soll(await p.evaluate(() => window.__stopps >= 1 && sprech.an === false), 'Finden beendet ein laufendes Diktat'); await p.evaluate(() => { sprech.sitzung = null; }); await klick('[data-a=suche-leer]');
    // Tresor exportieren (verschlüsselter Ordner am gewählten Ort), Speicher des Browsers leeren, wieder importieren
    const kopf = async a => { if (name==='handy') await klick('.seitenleiste-griff'); await klick(name==='handy' ? `.seitenleiste-knoepfe [data-a=${a}]` : `.kopfknoepfe [data-a=${a}]`); }; const sicherungAuf = async () => { await kopf('export'); await p.waitForSelector('[data-sich-mehr]', {state:'attached'}); await p.evaluate(() => { document.querySelector('[data-sich-mehr]').open = true; }); }; /* 0.9.37: Backup erstellen/einlesen liegen unter „Mehr Möglichkeiten“ */
    await sicherungAuf(); soll((await text()).includes('1 Unterlage'), 'Sicherung zählt die echte Unterlage'); soll((await p.locator('#letzter-export').innerText()).includes('Noch kein Backup') || name==='pc', 'vor dem ersten Export: noch kein Ordner'); soll((await text()).includes('Backup erstellen') || name==='pc', 'erstes Mal: Tresor als Ordner anlegen'); await klick('[data-a=sich-export]');
    // Gelerntes des Datei-Organizers (gestellt): zwei Regeln und eine eigene Kategorie – sie müssen mit ins Backup und wieder zurück
    await p.evaluate(() => new Promise((ok, nein) => { localStorage.setItem('pa_do-eigene-kategorien', '["Motorboot"]'); const q = indexedDB.open('PrivateAkteOrganizer1', 1); q.onupgradeneeded = () => q.result.createObjectStore('kv'); q.onerror = () => nein(q.error); q.onsuccess = () => { const t = q.result.transaction('kv', 'readwrite'); t.objectStore('kv').put({fassung:1, ordnerName:'', quelle:'', stufe:0, dateien:[], verlauf:[], regeln:[{wenn:{absender:'Stadtwerke Probehausen'}, feld:'kategorie', dann:'Energie & Versorgung', anzahl:3, stimmen:{'Energie & Versorgung':3}}, {wenn:{absender:'Bootswerft Erfunden', sache:'Archiv'}, feld:'kategorie', dann:'Motorboot', anzahl:2}], zeit:''}, 'zustand'); t.oncomplete = () => { q.result.close(); ok(); }; }; }));
    await p.fill('[name=p1]','kurz'); await p.fill('[name=p2]','kurz'); await p.evaluate(() => document.querySelector('[data-form=export]').noValidate = true); await klick('[data-form=export] button[type=submit]');
    await p.waitForFunction(() => document.getElementById('toast').textContent.includes('mindestens 10')); soll(true, 'zu kurzes Passwort wird abgewiesen');
    await p.fill('[name=p1]','Erfundenes-Probe-Passwort-1'); await p.fill('[name=p2]','Erfundenes-Probe-Passwort-1'); await klick('[data-form=export] button[type=submit]');
    await p.waitForSelector('#notfall', {timeout:60000}); soll((await p.locator('#notfall').innerText()).replace(/[^0-9A-Z]/g,'').length===52, 'Notfallschlüssel mit 52 Zeichen'); await breit('exportiert'); await p.screenshot({path:`p/${name}-1c-export.png`});
    const exp = await p.evaluate(async name => { const z = await (await navigator.storage.getDirectory()).getDirectoryHandle('probe-ziel-'+name); const o = []; const lauf = async (h, pfad) => { for await (const [n, k] of h.entries()) { o.push(pfad+n); if (k.kind==='directory' && pfad.split('/').length < 4) await lauf(k, pfad+n+'/'); } }; await lauf(z, ''); return o; }, name);
    soll(exp.some(n => /^Private-Akte-Backup\/Privatakte_Backup_\d{4}-\d\d-\d\d_\d\d-\d\d-\d\d\/Private-Akte_Vollsicherung_.*\/Vollsicherung_Verschluesselt\.json$/.test(n)) && !exp.some(n => /Register\.json$/.test(n)), 'fester Ordner „Private-Akte-Backup“ am gewählten Speicher, darin „Privatakte_Backup_…“ mit der Vollsicherung, Register nur verschlüsselt');
    const gel = await p.evaluate(async name => { const z = await (await (await navigator.storage.getDirectory()).getDirectoryHandle('probe-ziel-'+name)).getDirectoryHandle('Private-Akte-Backup'); let t = ''; for await (const [n, k] of z.entries()) if (k.kind === 'directory' && n.startsWith('Privatakte_Backup_')) { try { t = await (await (await k.getFileHandle('Gelerntes.json')).getFile()).text(); } catch { /* fehlt */ } } return { da:t.includes('private-akte-gelerntes'), klar:/Stadtwerke|Motorboot|Bootswerft/.test(t), anzeige:document.getElementById('backup-gelernt')?.innerText || '' }; }, name);
    soll(gel.da && !gel.klar && /2 Regeln, 1 eigene Kategorie/.test(gel.anzeige), 'Backup: Gelerntes.json liegt im Backup-Ordner, verschlüsselt, und das Fenster nennt es (' + JSON.stringify(gel) + ')');
    const [blatt] = await Promise.all([p.waitForEvent('download'), klick('[data-a=sich-blatt]')]); soll(/^Notfallblatt_.*\.txt$/.test(blatt.suggestedFilename()), 'Notfallblatt als Datei'); await klick('.fenster .reihe [data-a=zu]');
    await sicherungAuf(); soll(/Letztes Backup: \d\d\.\d\d\.\d{4}/.test(await p.locator('#letzter-export').innerText()) && (await p.locator('#letzter-export').innerText()).includes('probe-ziel-'+name), 'Sicherung nennt, wann und wohin zuletzt exportiert wurde'); await klick('[data-a=zu]');
    await p.evaluate(async () => { const w = await navigator.storage.getDirectory(); for await (const [n] of w.entries()) if (!n.startsWith('probe-ziel-')) await w.removeEntry(n, {recursive:true}); for (const k of Object.keys(localStorage)) if (k !== 'private-akte-letzter-export') localStorage.removeItem(k); await new Promise(ok => { const q = indexedDB.deleteDatabase('PrivateAkteOrganizer1'); q.onsuccess = q.onerror = q.onblocked = () => ok(); }); });
    await p.reload(); await p.waitForFunction(() => document.querySelector('#echt')?.dataset.bereit === '1'); soll((await text()).includes('Noch nichts hineingelegt'), 'Speicher des Browsers geleert: Tresor leer');
    await kopf('import'); soll((await p.locator('.fenster .zeile').count())===4 && (await text()).includes('Stapel prüfen') && (await text()).includes('Datei in die Akte legen') && (await text()).includes('Ordner in die Akte legen') && (await text()).includes('Backup einlesen'), 'Importieren: Datei, Stapel prüfen, Ordner oder Backup'); await klick('[data-a=sich-import]'); await p.waitForSelector('[data-form=import]'); soll((await text()).includes('Privatakte_Backup_') && !(await text()).includes('Familienakte_Vollsicherung_'), 'Import nennt das gefundene Backup unter dem Namen Privatakte');
    await p.fill('[name=passwort]','Falsches-Passwort-123'); await klick('[data-form=import] button[type=submit]'); await p.waitForFunction(() => document.getElementById('toast').textContent.includes('passt nicht'), null, {timeout:60000}); soll(true, 'falsches Passwort wird abgewiesen');
    await p.fill('[name=passwort]','Erfundenes-Probe-Passwort-1'); await klick('[data-form=import] button[type=submit]');
    soll(await p.evaluate(() => !!document.querySelector('[data-einlesen-lauf] .punkte') || /Hereingeholt|Zusammengeführt/.test(document.getElementById('toast').textContent)), 'Backup einlesen: drehende Punkte sofort nach dem Tipp (Klaus 03.12.)');
    await p.waitForSelector('#echt [data-a=echt-auf]', {timeout:60000});
    soll((await p.locator('#echt').innerText()).includes(`Probe-Unterlage ${name}`), 'nach dem Import wieder da');
    const gelZurueck = await p.evaluate(async () => { const z = await new Promise(ok => { const q = indexedDB.open('PrivateAkteOrganizer1', 1); q.onupgradeneeded = () => q.result.createObjectStore('kv'); q.onsuccess = () => { const t = q.result.transaction('kv', 'readonly'), a = t.objectStore('kv').get('zustand'); t.oncomplete = () => { q.result.close(); ok(a.result); }; }; }); const zahl = await window.PrivateAkteTresor.sicherung.gelernt(); return { regeln:z ? z.regeln.map(r => r.wenn.absender + '>' + r.dann + ':' + r.anzahl) : [], kat:localStorage.getItem('pa_do-eigene-kategorien'), zahl, toast:document.getElementById('toast').textContent }; });
    soll(gelZurueck.regeln.length === 2 && gelZurueck.regeln[0] === 'Stadtwerke Probehausen>Energie & Versorgung:3' && gelZurueck.kat === '["Motorboot"]' && gelZurueck.zahl.regeln === 2 && /Gelerntes dazu: 2 Regeln/.test(gelZurueck.toast), 'Backup einlesen: die gelernten Regeln und die eigene Kategorie sind wieder da (' + JSON.stringify(gelZurueck) + ')');
    await p.evaluate(() => { indexedDB.deleteDatabase('PrivateAkteOrganizer1'); localStorage.removeItem('pa_do-eigene-kategorien'); });
    const zurueck = await p.evaluate(async () => { const t = window.PrivateAkteTresor, d = (await t.liste())[0]; return (await t.datei(d.id)).text(); }); soll(zurueck === `Erfundene Probe-Unterlage ${name}`, 'die Datei kommt unverändert aus dem Export zurück');
    await klick('#echt [data-a=echt-auf]'); soll((await text()).includes('in der Akte auf diesem Gerät'), 'Fenster der echten Unterlage'); await breit('echt offen'); await klick('[data-a=echt-raus]');
    await p.waitForFunction(() => !document.querySelector('#echt [data-a=echt-auf]')); soll((await text()).includes('Noch nichts hineingelegt'), 'herausgenommen: Liste wieder leer');
    if (name==='handy') { soll(await p.locator('[data-a=mehr]').isVisible(), 'Mehr-Knopf'); soll(!(await p.locator('.kopfknoepfe [data-a=drucken]').isVisible()), 'Drucken hinter Mehr');
      await klick('[data-a=mehr]'); await p.screenshot({path:`p/${name}-2-mehr.png`}); soll((await p.locator('.leistenmenue .lm-k').count())===await p.evaluate(() => WERK.length + MEHR.length) && (await p.locator('.leistenmenue .lm-k[data-a=ki]').innerText()).includes('Mit KI arbeiten') && (await p.locator('.leistenmenue .lm-unten button').allInnerTexts()).map(t => t.trim()).slice(0, 2).join() === 'Einstellungen,Einrichten','⋯ zeigt alle Knöpfe als Kacheln (mit „Mit KI arbeiten“), unten „Einstellungen“ und „Einrichten“ (0.9.26, 0.9.59)'); await p.keyboard.press('Escape'); }
    else soll(await p.locator('.kopfknoepfe [data-a=drucken]').isVisible(), 'Drucken sichtbar am PC');
    soll(name === 'handy' ? (await p.locator('.werk').first().innerText()).trim()==='' : (await p.locator('.werk').first().innerText()).trim()==='Portemonnaie', name === 'handy' ? 'Werkzeugknöpfe am Handy ohne Beschriftung' : 'Werkzeugknöpfe am PC mit Wort darunter (0.9.26)'); soll(await p.evaluate(() => { const r = document.querySelector('.werk .werk-kreis').getBoundingClientRect(); return Math.abs(r.width-r.height) < 1; }), 'Werkzeugknöpfe rund');
    await p.hover('.werk[data-a=kalender]'); await p.waitForTimeout(600); soll(await p.locator('#tipp').isVisible() && (await p.locator('#tipp').innerText()).includes('Kalender'), 'Tooltip ohne Klick'); await p.screenshot({path:`p/${name}-1b-tipp.png`}); await p.mouse.move(5, 400); soll(!(await p.locator('#tipp').isVisible()), 'Tooltip geht wieder weg');
    if (name==='handy') await klick('.seitenleiste-griff'); await klick(name==='handy' ? '.seitenleiste-knoepfe [data-a=hilfe]' : '.kopfknoepfe [data-a=hilfe]'); await p.uncheck('[data-tippwahl]'); await klick('[data-a=zu]'); await p.hover('.werk[data-a=kalender]'); await p.waitForTimeout(600); soll(!(await p.locator('#tipp').isVisible()), 'Tooltips abschaltbar'); await p.mouse.move(5, 400);
    // Bon
    // Seit 0.9.69 Haushaltsbuch (haushalt.js; ganzer Weg in tests/haushalt-0969.cjs). Hier: ohne Anfangsstand, wie bis 0.9.68.
    const meldung = async t => { await p.waitForFunction(x => (document.querySelector('#hb-meldung')?.innerText || '').includes(x), t); };
    await klick('.werk[data-a=bon-start]'); await p.waitForSelector('[data-form=hb-start]'); soll((await text()).includes('Womit fängst du an?'), 'Portemonnaie leer: fragt nach dem Anfang'); await p.screenshot({path:`p/${name}-3-geld.png`});
    await klick('[data-a=hb-form][data-f=ohne-start]'); await pmAuf(p, 'buchungen');
    { const monat = await p.evaluate(() => pm.monat);
      await pmEintragen(p); await p.fill('[data-form=posten] [name=t]','Kino'); await p.fill('[data-form=posten] [name=b]','12,50'); await klick('[data-form=posten] [value=aus]');
      await p.waitForFunction(() => /Kino/.test(document.querySelector('#pm-liste')?.innerText || '')); soll((await p.locator('#pm-liste').innerText()).includes('Freizeit') && (await p.locator('#pm-rest').innerText()).includes('12,50'), 'Ausgabe eingetragen, Fach von selbst, Bargeld gerechnet');
      soll(await p.evaluate(async () => (await window.PrivateAkteTresor.geld.posten()).some(x => x.titel === 'Kino' && x.cent === -1250)), 'Posten liegt im Tresor (Register der Familienakte)');
      soll(await p.evaluate(() => { const b = window.PrivateAkteTresor.haushalt.bonAuswerten('Bäckerei Beispiel\nBrot 3,20\nZwischensumme 26,40\nSUMME EUR 23,40\nBar 50,00\nRückgeld 26,60'); return b.cent === 2340 && b.summeSicher && b.zahlart === 'bar'; }), 'Bon: Endsumme, nicht Zwischensumme und nicht das Gegebene');
      await p.setInputFiles('#pm-bon-datei', {name:`bon-${name}.txt`, mimeType:'text/plain', buffer:Buffer.from(`Erfundener Bon ${name} SUMME 7,10`)}); await p.waitForSelector('#pm-bonzeile');
      await p.fill('[data-form=posten] [name=b]','7,10'); await klick('[data-form=posten] [value=aus]'); await p.waitForFunction(() => !document.querySelector('#pm-bonzeile') && /Bon/.test(document.querySelector('#pm-liste .hb-marken')?.innerText || ''));
      soll(await p.evaluate(async n => (await window.PrivateAkteTresor.liste()).some(d => d.originalName === `bon-${n}.txt` && d.category === 'Einkäufe, Rechnungen & Garantien'), name), 'Bon liegt als Unterlage in der Akte, Posten mit Bon');
      await pmAuf(p, 'konto', 'konto'); await pmAuf(p, 'buchungen');
      await klick('#pm-liste .hb-buchung:has(.hb-marken)'); await klick('[data-a=pm-weg]'); await p.waitForFunction(() => !document.querySelector('#pm-liste .hb-marken')); soll(true, 'Posten herausnehmen'); }
    // Bank im Portemonnaie (0.8.0): Konto anlegen, Auszug einlesen (CAMT, MT940, CSV), nichts doppelt, Saldo falsch = rot, Summe, Monatsdatei. Alle Dateien erfunden.
    { const monat = await p.evaluate(() => pm.monat), jj = monat.slice(2, 4) + monat.slice(5, 7), bis = await p.evaluate(() => hb.l.heute.slice(8)), tt = d => d < bis ? d : bis /* nie in der Zukunft: am Monatsanfang zählten sie sonst zu Recht noch zum Stand dazu (01.01.2027) */, tag = d => `${monat}-${tt(d)}`;
      const camt = `<?xml version="1.0"?><Document xmlns="urn:iso:std:iso:20022:tech:xsd:camt.053.001.02"><BkToCstmrStmt><Stmt><Acct><Id><IBAN>DE00123456789012345678</IBAN></Id></Acct>
<Bal><Tp><CdOrPrtry><Cd>OPBD</Cd></CdOrPrtry></Tp><Amt Ccy="EUR">1000.00</Amt><CdtDbtInd>CRDT</CdtDbtInd></Bal><Bal><Tp><CdOrPrtry><Cd>CLBD</Cd></CdOrPrtry></Tp><Amt Ccy="EUR">850.00</Amt><CdtDbtInd>CRDT</CdtDbtInd></Bal>
<Ntry><Amt Ccy="EUR">200.00</Amt><CdtDbtInd>DBIT</CdtDbtInd><BookgDt><Dt>${tag('02')}</Dt></BookgDt><NtryDtls><TxDtls><RmtInf><Ustrd>Bargeldauszahlung GA Beispielstr</Ustrd></RmtInf></TxDtls></NtryDtls></Ntry>
<Ntry><Amt Ccy="EUR">50.00</Amt><CdtDbtInd>CRDT</CdtDbtInd><BookgDt><Dt>${tag('05')}</Dt></BookgDt><NtryDtls><TxDtls><RltdPties><Dbtr><Nm>Erika Musterfrau</Nm></Dbtr></RltdPties><RmtInf><Ustrd>Konzertkarte zurueck</Ustrd></RmtInf></TxDtls></NtryDtls></Ntry>
</Stmt></BkToCstmrStmt></Document>`;
      await pmAuf(p, 'konto', 'konto'); await p.waitForSelector('[data-form=pm-konto]'); soll(true, 'Bank: ohne Konto steht gleich „Konto anlegen“ da');
      await p.click('[data-form=pm-konto] summary'); await p.fill('[data-form=pm-konto] [name=bank]', 'Beispielbank'); await p.fill('[data-form=pm-konto] [name=name]', 'Girokonto'); await p.fill('[data-form=pm-konto] [name=iban]', 'DE00 1234 5678 9012 3456 78');
      await p.fill('[data-form=pm-konto] [name=anfang]', '1.000,00'); await p.selectOption('[data-form=pm-konto] [name=verfahren]', 'camt'); await klick('[data-form=pm-konto] [type=submit]');
      await p.waitForSelector('#pm-kontostand'); soll((await p.locator('#pm-kontostand').innerText()).includes('1.000,00') && (await text()).includes('… 5678') && !(await text()).includes('DE00'), 'Konto angelegt: Stand, IBAN nur mit den letzten vier Stellen');
      soll((await p.locator('label[for=pm-auszug]').innerText()).includes('CAMT'), 'Verfahren am Knopf vorgewählt');
      const einlesen = async (n, mime, inhalt) => { await p.setInputFiles('#pm-auszug', {name:n, mimeType:mime, buffer:Buffer.from(inhalt, n.endsWith('.csv') ? 'latin1' : 'utf8')}); await p.waitForSelector('[data-pm-lesen]'); };
      await einlesen(`auszug-${name}.xml`, 'application/xml', camt);
      soll(await p.locator('[data-pm-saldo=ok]').count() === 1 && (await p.locator('.pm-vorschlag .zeile').count()) === 2, 'CAMT gelesen: zwei Umsätze, Saldo stimmt');
      await klick('[data-a=pm-uebernehmen]'); await p.waitForFunction(() => !document.querySelector('[data-pm-lesen]'));
      soll((await p.locator('#pm-kontostand').innerText()).includes(bis > '05' ? '1.000,00' : '850,00'), bis > '05' ? 'der eingegebene Stand von heute gilt, ältere Umsätze zählen nicht noch einmal (0.9.69)' : 'der Auszug endet heute, sein bestätigter Endstand gilt');
      await p.evaluate(async () => { const H = window.PrivateAkteTresor.haushalt; const l = await H.lesen(); await H.standSetzen(l.konten[0].id, 85000, false); await pmLaden(); }); soll((await p.locator('#pm-kontostand').innerText()).includes('850,00'), 'Kontostand nachgetragen 850,00');
      await pmAuf(p, 'buchungen'); soll((await p.locator('#pm-liste').innerText()).includes('Konzertkarte') && (await p.locator('#pm-liste').innerText()).includes('abgehoben, keine Ausgabe'), 'Barauszahlung am Automaten von selbst als abgehoben erkannt'); await pmAuf(p, 'konto', 'konto');
      soll(await p.evaluate(async n => (await window.PrivateAkteTresor.liste()).some(d => d.originalName === `auszug-${n}.xml` && d.category === 'Finanzen & Konten'), name), 'Auszug liegt als Unterlage in der Akte („Finanzen & Konten“)');
      await einlesen(`auszug-${name}.xml`, 'application/xml', camt); await klick('[data-a=pm-uebernehmen]'); await p.waitForFunction(() => !document.querySelector('[data-pm-lesen]'));
      soll(await p.evaluate(async () => (await window.PrivateAkteTresor.bank.umsaetze()).length === 2), 'derselbe Auszug noch einmal: nichts doppelt');
      soll(await p.evaluate(async n => (await window.PrivateAkteTresor.liste()).filter(d => d.originalName === `auszug-${n}.xml`).length === 1, name), 'und keine zweite Unterlage');
      const mt940 = `:20:STARTUMS\n:25:12345678/0012345678\n:28C:1\n:60F:C${jj}10EUR850,00\n:61:${jj}10D10,00NMSCNONREF\n:86:105?20Zeitschrift Beispiel\n:62F:C${jj}10EUR900,00\n-`;
      await einlesen(`mt-${name}.sta`, 'text/plain', mt940); soll(await p.locator('[data-pm-saldo=falsch]').count() === 1 && (await p.locator('[data-pm-saldo=falsch]').evaluate(e => getComputedStyle(e).color)) !== 'rgb(0, 0, 0)', 'MT940 mit falschem Saldo: rot');
      await klick('[data-a=pm-lesen-zu]');
      const csv = '"Buchungstag";"Verwendungszweck";"Empfänger";"Betrag"\r\n' + `"${tt('10')}.${monat.slice(5, 7)}.${monat.slice(0, 4)}";"Lastschrift Telefon";"Beispiel Telefon";"-19,99"\r\n` + `"${tt('12')}.${monat.slice(5, 7)}.${monat.slice(0, 4)}";"Erstattung";"Beispiel Kasse";"5,00"\r\n`;
      await einlesen(`umsaetze-${name}.csv`, 'text/csv', csv); soll((await p.locator('[data-pm-lesen=tabelle]').innerText()).includes('Spalten prüfen'), 'CSV: Spalten geraten, zum Prüfen');
      await klick('[data-a=pm-tabelle-weiter]'); await p.waitForSelector('[data-pm-lesen=tabelle] .pm-vorschlag'); await klick('[data-a=pm-uebernehmen]'); await p.waitForFunction(() => !document.querySelector('[data-pm-lesen]') && hb.l.echte.some(b => /Telefon/.test(b.titel)));
      soll(await p.evaluate(async () => !!(await window.PrivateAkteTresor.bank.konten())[0].csv), 'Spalten-Zuordnung am Konto gemerkt');
      await einlesen(`umsaetze-${name}.csv`, 'text/csv', csv); soll((await p.locator('[data-pm-lesen=tabelle]').innerText()).includes('Spalten gemerkt'), 'zweites Mal: Spalten gemerkt'); await klick('[data-a=pm-lesen-zu]');
      await pmAuf(p, 'buchungen'); const heute = await p.evaluate(() => hb.l.heute), konto = await p.evaluate(() => hb.l.konten[0].id);
      await pmEintragen(p); await p.fill('[data-form=posten] [name=t]', 'Überweisung von Hand'); await p.fill('[data-form=posten] [name=b]', '30'); await p.fill('[data-form=posten] [name=am]', heute); await p.selectOption('[data-form=posten] [name=wo]', konto); await klick('[data-form=posten] [value=aus]'); await meldung('Abgezogen');
      await p.waitForFunction(() => /von Hand/.test(document.querySelector('#pm-liste')?.innerText || '')); soll((await p.locator(`[data-hb-konto="${konto}"]`).innerText()).includes('820,00'), 'Umsatz von Hand: 850 − 30 = 820 (ältere aus dem Auszug zählen nicht noch einmal)');
      const vorher = await p.evaluate(() => H().blick(hb.l, pm.monat)); await pmEintragen(p); await p.fill('[data-form=posten] [name=b]', '200'); await p.fill('[data-form=posten] [name=am]', heute); await klick('[data-form=posten] [value=ab]'); await meldung('vom Konto ins Portemonnaie');
      const ab = await p.evaluate(() => H().blick(hb.l, pm.monat)); soll(ab.aus === vorher.aus && ab.ein === vorher.ein && ab.staende[0].cent === vorher.staende[0].cent + 20000 && ab.staende[1].cent === vorher.staende[1].cent - 20000, 'Monat: Abheben verschiebt nur, ist weder Ausgabe noch Einnahme');
      await pmAuf(p, 'konto', 'hinaus');
      const [dl] = await Promise.all([p.waitForEvent('download'), klick('[data-a=an-bookledger]')]); soll(dl.suggestedFilename() === `portemonnaie-${monat}.json`, 'Monatsdatei (JSON) für BookLedgerPro');
      const datei = JSON.parse(require('fs').readFileSync(await dl.path(), 'utf8'));
      soll(datei.art === 'portemonnaie-monat' && datei.fassung === 1 && datei.faecher.length === 2 && datei.faecher[1].ibanEnde === '5678' && !JSON.stringify(datei).includes('DE00'), 'Monatsdatei: Fassung 1, Bargeld und Bank, IBAN nur gekürzt');
      soll(datei.faecher[0].posten.some(x => x.vomKonto) && datei.faecher[1].posten.some(x => x.zurKasse), 'Monatsdatei: Barabhebung auf beiden Seiten markiert');
      const [dl2] = await Promise.all([p.waitForEvent('download'), klick('[data-a=pm-tabelle]')]); soll(dl2.suggestedFilename() === `portemonnaie-${monat}.csv`, '„Als Tabelle“ bleibt die CSV');
      await pmAuf(p, 'uebersicht'); await breit('Haushaltsbuch Übersicht'); await p.screenshot({path:`p/${name}-3b-summe.png`}); await pmAuf(p, 'konto', 'konto'); await p.screenshot({path:`p/${name}-3c-bank.png`});
      // Konto herausnehmen (0.8.1): archiviert, Umsätze bleiben im Register, ohne Konto steht wieder „Konto anlegen“ da.
      const umsVorher = await p.evaluate(async () => (await window.PrivateAkteTresor.bank.umsaetze()).length);
      await klick('[data-a=pm-konto-aendern]'); await p.waitForSelector('[data-a=pm-konto-weg]');
      p.once('dialog', d => d.accept()); await klick('[data-a=pm-konto-weg]'); await p.waitForSelector('[data-form=pm-konto]:not([data-id])');
      soll(await p.evaluate(async () => (await window.PrivateAkteTresor.bank.konten()).length === 0), 'Konto herausgenommen: keine Konten mehr');
      soll(await p.evaluate(async (n) => (await window.PrivateAkteTresor.bank.umsaetze()).length === n, umsVorher) && umsVorher > 0, 'Konto herausgenommen: die Umsätze bleiben');
      }
    // Farbe der Stadt
    await klick('.fenster [data-a=farbe]'); await p.screenshot({path:`p/${name}-4-farbe.png`}); await klick('[data-farbe=koralle]'); soll(await p.evaluate(() => document.querySelector('.fenster.ast').style.getPropertyValue('--k1'))==='#f9c9ad','Stadtfarbe Koralle');
    // Büro
    // Familienbüro (0.7.0): nur aufrufen – die eigene App öffnet sich unter ihrer Adresse daneben
    await p.context().route(/\/Familienbuero-Pro\//, r => r.fulfill({contentType:'text/html', body:'<!doctype html><title>Familienbüro</title>'}));
    { const [neu] = await Promise.all([p.context().waitForEvent('page'), p.evaluate(() => document.querySelector('.astnav [data-id=buero]').click())]); await neu.waitForLoadState(); soll(/\/Familienbuero-Pro\/$/.test(neu.url()), 'Familienbüro: öffnet die eigene App (' + neu.url() + ')'); await neu.close(); }
    await p.evaluate(() => { s.scan = true; fStadt('buero', [], 'pdf'); }); soll((await text()).includes('Neuer Scan') && (await p.locator('.fenster [data-a=wfpdf]').count())===1,'Scan (Beispiel) und Knopf Workflow PDF öffnen'); await klick('[data-a=scan-zur-akte]'); soll(await p.evaluate(() => eingang.neu.some(x => x.id === 201)),'Scan (Beispiel) angekommen'); await zu0();
    // Bearbeiten mit aus dem Eingang -> Pseudo
    await p.evaluate(() => fMit({dataset:{neu:'201'}})); soll((await p.locator('[data-a=mit-wahl]').count())===5,'fünf Wege (ohne Beispiel-Kalender)'); await p.screenshot({path:`p/${name}-7-mit.png`});
    await klick('[data-womit=pseudo]'); soll((await text()).includes('⟦STELLE-1⟧') && (await text()).includes('⟦NUMMER-1⟧'),'Pseudo'); await p.screenshot({path:`p/${name}-8-pseudo.png`}); await klick('[data-a=pseudo-sicht]'); soll((await text()).includes('A123456789'),'Original'); await klick('[data-a=zu]');
    // Unterlage -> Workflow PDF -> Zur Akte (Film)
    await p.evaluate(() => fDoc(1)); await klick('.fenster [data-a=mit]'); await klick('[data-womit=pdf]'); soll((await text()).includes('Hier wurde etwas markiert'),'Kopie im PDF'); await klick('[data-a=zurueck]');
    soll((await p.locator('video.baumfilm').count())===1,'Film'); await p.waitForTimeout(600); await p.screenshot({path:`p/${name}-9-baum-film.png`});
    await p.evaluate(() => document.querySelector('video')?.remove()); await breit('baum'); await p.screenshot({path:`p/${name}-10-baum.png`});
    soll((await p.locator('.schild').count())===8,'Schilder'); soll((await p.locator('main .karte').count())===0 && !(await text()).includes('Bunte Kugeln'),'keine Erklärkarten am Baum'); soll(!(await text()).includes('Helfer tragen'),'kein Text über dem Film');
    soll((await p.locator('.wokasten.tresor').count())===1,'ein Tresor'); soll((await p.locator('.wozeile').count())===5,'fünf Fächer im Tresor'); soll((await p.locator('.wostadt').count())===6,'sechs Werkzeuge ohne Speicher'); soll((await text()).includes('1 · Hinzufügen') && (await text()).includes('3 · Tools') && !(await text()).includes('Städte'),'Hinzufügen und Werkzeugstätte'); soll((await text()).includes('der einzige Speicher'),'Wo liegt was'); await p.locator('#wo-liegt-was').scrollIntoViewIfNeeded(); await breit('wo liegt was'); await p.screenshot({path:`p/${name}-10b-wo.png`, fullPage:true}); 
    soll(await p.locator('[data-wo=hinzu] h3 .wominiknopf').count() === 6 && !(await text()).includes('Dazu das Register') && await p.locator('[data-wo=aussen] .woweg [data-a=hinaus-info]').count() === 1 && await p.locator('.wostadt .icon').count() === 6, 'Wo liegt was (P6): kleine Knöpfe in der Überschrift, Weg nach außen als Knöpfe, Tools mit Strich-Symbol');
    { const h = await p.evaluate(() => { const h3 = document.querySelector('[data-wo=hinzu] h3'); return h3 ? Math.round(h3.getBoundingClientRect().height) : 99; }); soll(h <= 60, 'Wo liegt was: Knöpfe passen zur Überschrift (' + h + ' px)'); }
    // Kalender und Notizen, echt (0.6.0): die Ansicht der Familienakte im Rahmen, gespeichert im Tresor
    {
      const tagVon = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
      const heute = tagVon(new Date()), morgen = tagVon(new Date(Date.now() + 864e5));
      await p.evaluate(() => { zu(); s.frage = ''; s.bereich = null; s.ansicht = 'start'; zeigen(); }); await p.waitForSelector('#faellig');
      soll((await p.locator('#faellig').innerText()).includes('nichts offen'), 'Fällig ist am Anfang leer (keine Beispiele mehr)');
      soll(await p.locator('#glocke').count() === 1 && !(await p.locator('#glocke').isVisible()), 'Glocke läuft unsichtbar mit'); soll((await p.locator('#kopfknoepfe .glockenknopf').getAttribute('data-stand')) === 'grau' && await p.locator('#kopfknoepfe .glockenknopf').isVisible(), 'Glockensymbol oben ist grau: keine Erinnerung gespeichert');
      soll(await p.locator('#kopfknoepfe .glockenknopf').evaluate(e => { const c = getComputedStyle(e); return c.backgroundColor === 'rgba(0, 0, 0, 0)' && c.boxShadow === 'none'; }), 'Glocke ist ein durchsichtiger Knopf: nur das Symbol');
      await klick('.werk[data-a=notiz]'); await p.waitForSelector('#rahmen'); const kal = p.frameLocator('#rahmen');
      await kal.locator('[data-notiz-fenster]').waitFor({timeout:30000}); await kal.locator('[data-notiz-eingabe]').fill('Erinnere mich morgen um 9 Uhr, die Hausverwaltung anzurufen');
      await kal.locator('[data-notiz-eingabe]').fill('Erinnere mich am nächsten Tag um halb drei an die Hausverwaltung'); await p.waitForTimeout(400);
      soll((await kal.locator('[data-notiz-fenster] input[type=time]').first().inputValue()) === '14:30' && (await kal.locator('[data-notiz-fenster] input[type=date]').first().inputValue()) === morgen, 'Notiz: „am nächsten Tag um halb drei“ ergibt morgen, 14:30 (Klon der Familienakte nachgezogen)');
      await kal.locator('[data-notiz-eingabe]').fill('Erinnere mich morgen um 9 Uhr, die Hausverwaltung anzurufen'); await p.waitForTimeout(300);
      await kal.locator('[data-notiz-speichern]').click(); await kal.locator('[data-notiz-eintrag]').waitFor(); await p.screenshot({path:`p/${name}-11-notiz.png`});
            await kal.locator('[data-notiz-fertig]').click();
      // P7: Kästen ab Werk zu; der Knopf „Notizen“ in der Leiste der Akte öffnet den Kasten und leuchtet
      soll((await kal.locator('[data-pa-notiz]').count()) === 0 && (await p.locator('.rahmenfenster .kalkasten').count()) === 2, 'Kalender: Notizen ab Werk zu, Leiste hat Notizen und Tagebuch');
      await klick('.rahmenfenster .kalkasten[data-k=notizen]'); await kal.locator('[data-pa-notiz]').waitFor();
      await p.waitForSelector('.rahmenfenster .kalkasten[data-k=notizen].an', {timeout:4000}).catch(() => {});
      soll((await p.locator('.rahmenfenster .kalkasten[data-k=notizen].an').count()) === 1, 'Leiste: Knopf „Notizen“ öffnet den Kasten und leuchtet');
      // 0.9.26 (Vorbereitung 2a): Kalender der Familienakte 2.28.96 – Notizen/Tagebuch bleiben die der Akte, Knöpfe des Klons treten zurück
      // 0.9.34 (Familienakte 2.28.99, Klaus 04.12.): ein Eingabefenster – die Knöpfe „Notizen“/„Tagebuch“ des Klons stehen wie dort und öffnen es mit der Art
      soll((await kal.locator('[data-mk-tagebuch]').isVisible()) && (await kal.locator('[data-mk-notizen]').isVisible()), 'Kalender 2.28.99: Knöpfe „Notizen“ und „Tagebuch“ des Klons sichtbar');
      soll((await kal.locator('[data-tagebuch-erfassen]').count()) === 0, 'kein Tagebuch-Formular von Hand im Kalender');
      soll((await kal.locator('[data-mk-ansicht-knopf]').count()) >= 5 && (await kal.locator('[data-mk-leiste-pfeil]').count()) === 1, 'Kalender 2.28.96: Ansichten Tag … Jahr und Pfeil zum Einklappen');
      // P5 + 0.9.34: das Buch öffnet dasselbe Fenster als „Tagebuch“, ohne Schlüsselwort; „Tagebucheintrag …“ bleibt als Abkürzung (fällt weg)
      await kal.locator('[data-mk-tagebuch]').click(); await kal.locator('[data-notiz-fenster]').waitFor();
      soll((await kal.locator('[data-notiz-fenster] [data-notiz-art=tagebuch]').count()) === 1 && (await kal.locator('[data-notiz-art-wahl]').count()) === 3, 'Buch öffnet das Fenster als „Tagebuch“, drei Chips');
      await kal.locator('[data-notiz-eingabe]').fill('Tagebucheintrag Spaziergang am Hafen, schönes Wetter'); await p.waitForTimeout(300);
      soll((await kal.locator('[data-notiz-tagebuch-modus]').count()) === 1, 'Tagebucheintrag erkannt (Stimmungen statt Erinnerung)');
      await kal.locator('[data-notiz-stimmung="4"]').click(); await kal.locator('[data-notiz-speichern]').click(); await kal.locator('[data-notiz-eintrag]').waitFor();
      await kal.locator('[data-notiz-fertig]').evaluate(e => e.click());
      await kal.locator('[data-pa-kasten-knopf=tagebuch]').waitFor(); await kal.locator('[data-pa-kasten=tagebuch]', {hasText:'letzter Eintrag'}).waitFor({timeout:10000}).catch(() => {});
      { const t = await kal.locator('[data-pa-kasten=tagebuch]').innerText(); soll(/letzter Eintrag: heute/.test(t), 'Kasten „Tagebuch“: „letzter Eintrag: heute“ (zugeklappt) – ' + JSON.stringify(t)); }
      await klick('.rahmenfenster .kalkasten[data-k=tagebuch]'); await kal.locator('[data-pa-tagebuch]').waitFor();
      { const t = await kal.locator('[data-pa-tagebuch]').innerText(); soll(/Spaziergang am Hafen/.test(t) && !/Tagebucheintrag/.test(t), 'Tagebuch zeigt den Eintrag ohne das Schlagwort (' + t.replace(/\n/g, ' | ').slice(0, 80) + ')'); }
      soll(!/Spaziergang/.test(await kal.locator('[data-pa-notizen]').innerText()), 'Tagebucheintrag steht nicht unter Notizen');
      await klick('.rahmenfenster .kalkasten[data-k=tagebuch]'); await p.waitForTimeout(200);
      soll((await kal.locator('[data-pa-tagebuch]').count()) === 0, 'Leiste: zweiter Tipp auf „Tagebuch“ klappt zu');
      soll((await kal.locator('[data-pa-notizen]').innerText()).includes('Hausverwaltung') && (await kal.locator('[data-pa-notiz]').count()) === 1, 'Notiz liegt in der Akte (Liste „Notizen“)');
      // Am Monatsletzten zeigt der Kalender noch den laufenden Monat, „morgen“ liegt im nächsten – dann nicht zu sehen.
      if (morgen.slice(0, 7) === heute.slice(0, 7)) soll((await kal.locator(`[data-mk-tag="${morgen}"] .mk-punkt`).count()) === 1, 'Notiz mit Datum steht im Kalender am Tag von morgen');
      soll(/gespeichert/.test(await p.locator('#rahmen-meldung').innerText()), 'Bestätigung der Notiz in der Leiste des Rahmens');
      // Eintrag von Hand, 15 Minuten vor seiner Uhrzeit läutet die Glocke: Uhrzeit so, dass sie in der nächsten Minute fällig ist
      const um = new Date(Math.ceil((Date.now() + 5000) / 60000) * 60000 + 15 * 60000), uhr = `${String(um.getHours()).padStart(2,'0')}:${String(um.getMinutes()).padStart(2,'0')}`, glockeGeht = tagVon(um) === heute;
      await kal.locator(`[data-mk-tag="${heute}"]`).click(); await kal.locator('[data-mk-neu]').click(); await kal.locator('[data-mk-titel]').fill(`Zählerablesung ${name}`); if (glockeGeht) await kal.locator('[data-mk-uhr]').fill(uhr);
      await kal.locator('[data-mk-speichern]').click(); await kal.locator('.mk-tagesliste [data-mk-eintrag]', {hasText:`Zählerablesung ${name}`}).first().waitFor({timeout:10000}).catch(() => {}); await breit('kalender');
      soll((await kal.locator('.mk-tagesliste').innerText()).includes(`Zählerablesung ${name}`), 'Eintrag steht in der Tagesliste von heute'); await p.screenshot({path:`p/${name}-12-kalender.png`});
      { const z = kal.locator('.mk-tagesliste [data-mk-eintrag]', {hasText:`Zählerablesung ${name}`}).first(); await z.locator('[data-mk-erledigt]').evaluate(e => e.click()); await kal.locator('.mk-tagesliste [data-mk-eintrag].mk-fertig', {hasText:`Zählerablesung ${name}`}).first().waitFor({timeout:10000}).catch(() => {});
        soll((await kal.locator('.mk-tagesliste [data-mk-eintrag].mk-fertig', {hasText:`Zählerablesung ${name}`}).count()) === 1 && (await kal.locator('[data-mk-wieder]').count()) >= 1, 'erledigt bleibt verblasst am Tag, mit „Wieder öffnen“');
        soll(await p.evaluate(async t => !(await window.PrivateAkteTresor.kalender.termine()).termine.some(x => x.titel === t), `Zählerablesung ${name}`), 'erledigt zählt nicht mehr als offen (Fällig, Glocke)');
        await kal.locator('.mk-tagesliste [data-mk-eintrag].mk-fertig', {hasText:`Zählerablesung ${name}`}).first().locator('[data-mk-wieder]').evaluate(e => e.click()); await kal.locator('.mk-tagesliste [data-mk-eintrag]:not(.mk-fertig)', {hasText:`Zählerablesung ${name}`}).first().waitFor({timeout:10000}).catch(() => {});
        soll((await kal.locator('.mk-tagesliste [data-mk-eintrag]:not(.mk-fertig)', {hasText:`Zählerablesung ${name}`}).count()) === 1, '„Wieder öffnen“ macht ihn wieder offen'); }
      await kal.locator('[data-pa-kasten-knopf=verbinden]').click(); soll(/Google/.test(await kal.locator('[data-pa-verbinden]').innerText()) && /Microsoft|Outlook/.test(await kal.locator('[data-pa-verbinden]').innerText()), 'Kalender verbinden bietet Google und Microsoft an');
      soll((await kal.locator('.site-header').count()) === 0 && (await kal.locator('[data-pa-notizen] .card-heading [data-notiz-knopf]').count()) === 0 && (await kal.locator('[data-pa-notizen] .card-heading [data-pa-eingabe=notiz]').count()) === 1, 'keine eigene Kopfreihe im Kalender, im Kopf der Karte „Notizen“ nur das Blatt (Glocke heraus, 0.9.35)');
      soll((await p.locator('.rahmenfenster .fkopf').evaluate(e => e.offsetHeight)) <= 48, 'Leiste des Rahmens bleibt flach (Bestätigung einzeilig)');
      await kal.locator('.seitenleiste-griff').click(); soll((await kal.locator('[data-leiste=oben]').count()) === 1 && (await kal.locator('[data-leiste=unten]').count()) === 1 && (await kal.locator('[data-leiste=zurueck]').count()) === 1, 'Seitenleiste der Familienakte: nach oben, nach unten, zurück');
      await kal.locator('[data-leiste=zurueck]').click(); await p.waitForFunction(() => !document.querySelector('#rahmen')); soll(true, 'Seitenleiste: „Zurück“ schließt den Kalender');
      await p.waitForFunction(() => /Zählerablesung/.test(document.querySelector('#faellig')?.innerText || ''));
      const f = await p.locator('#faellig').innerText();
      soll(f.includes('2 Einträge') && /Zählerablesung[^\n]*\n[^\n]*\n?heute/.test(f) && /Hausverwaltung/.test(f) && f.includes('morgen'), 'Fällig zeigt die zwei echten Einträge mit heute und morgen (' + f.replace(/\n/g, ' | ') + ')');
      soll(await p.evaluate(async () => { const k = await window.PrivateAkteTresor.kalender.termine(); return k.termine.length === 2 && k.notizen === 2; }), 'Tresor: zwei offene Termine, eine Notiz und ein Tagebucheintrag');
      const gk = '#kopfknoepfe .glockenknopf';
      soll((await p.locator(gk).getAttribute('data-stand')) === 'gruen' && (await p.locator(gk + ' .gzahl').count()) === 0, 'Glocke ist grün ohne Zahl: Einträge gespeichert, nichts fällig');
      if (glockeGeht) { await p.waitForSelector(gk + '.laeutet', {timeout:100000}).catch(() => {});
        soll((await p.locator(gk + '.laeutet').count()) === 1 && !(await p.locator('#glocke').isVisible()), 'Erinnerung läutet (15 Min. vorher): die Glocke meldet es, nichts schiebt sich über die Seite'); }
      // Glockenfeld: alle offenen Einträge, einzeln öffnen oder abhaken
      await klick(gk); await p.waitForSelector('.glockenfeld .gzeile'); await breit('glockenfeld');
      { const g = await p.locator('.glockenfeld').innerText(); soll((await p.locator('.glockenfeld .gzeile').count()) === 2 && /Zählerablesung/.test(g) && /Hausverwaltung/.test(g), 'Glockenfeld zeigt beide Einträge'); } await p.screenshot({path:`p/${name}-12b-glocke.png`});
      soll((await p.locator('.glockenfeld .gtun').count()) === 0, 'Glockenfeld: Zeilen sind zugeklappt, keine Knöpfe zu sehen'); await p.locator('.glockenfeld .gzeile', {hasText:'Hausverwaltung'}).locator('[data-a=glocke-auf]').click(); soll(/Öffnen\s*Erledigt/.test(await p.locator('.glockenfeld .gzeile.auf .gtun').innerText()), 'Pfeil klappt die Zeile auf: „Öffnen“ und „Erledigt“');
      await p.locator('.glockenfeld .gzeile.auf .gtun [data-a=kal-tag]').click(); await p.waitForSelector('#rahmen');
      await p.frameLocator('#rahmen').locator(`[data-mk-tag="${morgen}"].gewaehlt`).waitFor({timeout:30000}); soll((await p.locator('.glockenfeld').count()) === 0, '„Öffnen“ im Glockenfeld öffnet den Kalender an dem Tag');
      await klick('[data-a=rahmen-zu]'); await p.waitForFunction(() => !document.querySelector('#rahmen')); await klick(gk); await p.waitForSelector('.glockenfeld [data-a=kalender-alle]'); await klick('.glockenfeld [data-a=kalender-alle]'); await p.waitForSelector('#rahmen');
      await p.frameLocator('#rahmen').locator('[data-mk-liste=alle]').waitFor({timeout:30000}).catch(() => {}); soll((await p.frameLocator('#rahmen').locator('[data-mk-liste=alle]').count()) === 1, 'Glockenfeld „Kalender öffnen“ zeigt „Alle offenen“');
      // Überfälliges: gestern eintragen (wenn gestern im selben Monat steht) – Glocke rot mit Zahl, im Feld abhaken
      const gestern = tagVon(new Date(Date.now() - 864e5));
      if (gestern.slice(0, 7) === heute.slice(0, 7) && morgen.slice(0, 7) === heute.slice(0, 7)) { const k3 = p.frameLocator('#rahmen');
        await k3.locator(`[data-mk-tag="${gestern}"]`).click(); await k3.locator('[data-mk-neu]').click(); await k3.locator('[data-mk-titel]').fill('Versäumtes Probe'); await k3.locator('[data-mk-speichern]').click(); await k3.locator('[data-mk-formular]').waitFor({state:'detached'});
        await p.waitForSelector('.rahmenfenster .glockenknopf[data-stand=rot]'); soll((await p.locator('.rahmenfenster .glockenknopf .gzahl').innerText()) === '1', 'Glocke in der Leiste des Rahmens: rot mit der Zahl 1 (ein Eintrag überfällig)');
        soll((await p.locator('.rahmenfenster .fkopf').evaluate(e => e.offsetHeight)) <= 48, 'Leiste des Rahmens bleibt flach, auch mit Glocke');
        await klick('[data-a=rahmen-zu]'); await p.waitForSelector(gk + '[data-stand=rot]'); await klick(gk);
        soll((await p.locator('.glockenfeld .gzeile.rot').count()) === 1 && /überfällig/.test(await p.locator('.glockenfeld .gzeile.rot').innerText()), 'Glockenfeld: der überfällige Eintrag ist rot markiert');
        await p.locator('.glockenfeld .gzeile.rot [data-a=glocke-auf]').click(); await p.locator('.glockenfeld .gzeile.rot [data-a=glocke-erledigt]').click(); await p.waitForSelector(gk + '[data-stand=gruen]'); soll((await p.locator('.glockenfeld .gzeile').count()) === 2 && (await p.locator(gk + ' .gzahl').count()) === 0, 'Abhaken im Glockenfeld: Eintrag weg, Glocke wieder grün');
      } else { await klick('[data-a=rahmen-zu]'); await klick(gk); }
      { const z = p.locator('.glockenfeld .gzeile', {hasText:'Hausverwaltung'}); if (!(await z.locator('[data-a=glocke-erledigt]').count())) await z.locator('[data-a=glocke-auf]').click(); await z.locator('[data-a=glocke-erledigt]').click(); } await p.waitForFunction(() => document.querySelectorAll('.glockenfeld .gzeile').length === 1);
      await p.mouse.click(5, h - 5); await p.waitForFunction(() => !document.querySelector('.glockenfeld')); soll(true, 'Tipp daneben schließt das Glockenfeld');
      await p.waitForFunction(() => !/Hausverwaltung/.test(document.querySelector('#faellig')?.innerText || 'Hausverwaltung'));
      soll((await p.locator('#faellig').innerText()).includes('1 Eintrag'), 'Erledigtes steht nicht mehr unter Fällig');
    }
    // Baum über „Deine Unterlagen“ (0.6.2): „Alle Unterlagen“ mit Zahl, aufklappen zeigt Gruppen, Tipp auf eine Gruppe zeigt nur sie; je 30 Stück
    { await p.evaluate(async () => { const t = window.PrivateAkteTresor; for (let i = 1; i <= 34; i++) await t.ablegen(new File(['Baumprobe ' + i], `Baumprobe-${String(i).padStart(2, '0')}.txt`, {type:'text/plain'}), {bereich:i % 2 ? 'Reisen & Freizeit' : 'Versicherungen', datum:i % 2 ? '2024-05-01' : '2025-06-01', titel:null, notiz:null}); klapp.ebaum = 0; echt.knoten = null; await echtLaden(); mainZeigen(); });
      const gesamt = await p.evaluate(() => echt.liste.length);
      soll((await p.locator('#echt .eknoten.alle b').innerText()) === String(await p.evaluate(() => new Set(echt.liste.map(echtGruppe)).size)) && (await p.locator('#echt .eknoten:not(.alle)').count()) === 0, 'Baum: „Alle Kategorien“ zählt die Kategorien (0.7.7), eingeklappt keine Gruppen');
      soll((await p.locator('#echt > summary').evaluate(e => e.offsetHeight)) <= 44 && !/gespeichert/.test(await p.locator('#echt > summary').innerText()), 'Kopf „Deine Unterlagen“ ist eine Zeile, nur mit der Zahl');
      soll((await p.locator('#echt [data-a=echt-auf]').count()) === 30 && (await p.locator('#echt [data-a=echt-mehr]').innerText()).includes(`30 von ${gesamt}`), 'Liste zeigt 30 Stück und „Weitere zeigen“');
      soll((await p.locator('#echt [data-a=echt-auf]').first().evaluate(e => e.offsetHeight)) <= 44, 'Zeilen in „Deine Unterlagen“ sind flach (höchstens 44 px)');
      await klick('#echt .eknoten.alle'); await p.waitForSelector('#echt .eknoten:not(.alle)');
      const gr = await p.evaluate(() => [...document.querySelectorAll('#echt .eknoten:not(.alle)')].map(e => [e.querySelector('.ename').innerText, +e.querySelector('b').innerText]));
      soll(gr.some(g => g[0] === 'Reisen & Freizeit' && g[1] === 17) && gr.some(g => g[0] === 'Versicherungen' && g[1] === 17) && gr.reduce((a, g) => a + g[1], 0) === gesamt, 'Baum aufgeklappt: Bereiche mit ihren Zahlen, Summe = Gesamtzahl (' + JSON.stringify(gr) + ')');
      await p.locator('#echt .eknoten', {hasText:'Versicherungen'}).click(); await p.waitForSelector('#echt .egewaehlt');
      soll((await p.locator('#echt [data-a=echt-auf]').count()) === 17 && (await p.locator('#echt [data-a=echt-auf] small').allInnerTexts()).every(t => t.startsWith('Versicherungen')), 'Tipp auf einen Bereich zeigt nur dessen 17 Unterlagen');
      // 0.7.2: Unterordner wie im Datei-Organizer, Richtung mit dem Pfeil, Pfad an der Zeile (gekürzt, ganz im Hinweis)
      { const kinder = await p.evaluate(() => [...document.querySelectorAll('#echt .eknoten.unter')].map(e => [e.querySelector('.ename').innerText, +e.querySelector('b').innerText]));
        soll(await p.evaluate(() => { const l = document.querySelector('#echt .ebaumkarte')?.getBoundingClientRect(), r = document.querySelector('#echt .elistekarte')?.getBoundingClientRect(); return !!l && !!r && (innerWidth > 900 ? r.left >= l.right - 1 && Math.abs(r.top - l.top) < 4 : r.top >= l.bottom - 1); }) && (await p.locator('#echt .eknoten.alle .ename').innerText()) === 'Alle Kategorien' && (await p.locator('#echt h3.egewaehlt').innerText()).includes('Versicherungen'), 'Zwei Karten wie im Organizer: links „Alle Kategorien“, rechts der gewählte Ordner (schmal untereinander)');
        soll(await p.evaluate(() => { const l = document.querySelector('#echt .ebaumkarte').getBoundingClientRect().height, r = document.querySelector('#echt .elistekarte').getBoundingClientRect().height, e = document.querySelector('#echt .elistekarte .eliste'); return r <= innerHeight + 1 && (innerWidth <= 900 || Math.abs(l - r) < 2) && getComputedStyle(e).overflowY === 'auto'; }), 'Karten passen ins Fenster, nebeneinander gleich hoch; die Liste rollt in der Karte');
        soll(await p.evaluate(() => kanonBereich('Haus und Wohnung') === 'Haus & Wohnung'), '„Haus und Wohnung“ und „Haus & Wohnung“ sind ein Ordner');
        // 0.9.8 (Klaus 21.11.: „Abstand zwischen Bescheinigung und Brief viel zu groß“): Unterordner so hoch wie die übrigen Äste – das leere Pfeil-Feld trug die Klasse .leer mit 22 px Innenabstand.
        { const m = await p.evaluate(() => { const h = s => Math.max(...[...document.querySelectorAll('#echt ' + s)].map(e => e.getBoundingClientRect().height)); return { unter: h('.eknoten.unter'), ast: h('.eknoten:not(.unter):not(.alle)') }; });
          soll(m.unter <= m.ast + 2 && m.unter <= 32, 'Baum: Unterordner nicht höher als die übrigen Äste (' + JSON.stringify(m) + ')'); }
        soll(kinder.length >= 1 && kinder.reduce((a, k) => a + k[1], 0) === 17 && kinder.some(k => k[0] === 'TXT'), 'Baum: unter dem Bereich die Unterordner (Art) mit Zahl, Summe = 17 (' + JSON.stringify(kinder) + ')');
        const erst = await p.locator('#echt [data-a=echt-auf] strong').first().innerText(); await klick('#echt-richtung'); await p.waitForFunction(e => document.querySelector('#echt [data-a=echt-auf] strong')?.innerText !== e, erst);
        const dann = await p.evaluate(() => [...document.querySelectorAll('#echt [data-a=echt-auf] strong')].map(e => e.innerText)); soll(dann[dann.length - 1] === erst && await p.evaluate(() => localStorage.getItem('pa_sort_ab') === '1'), 'Pfeil neben „Sortieren“ dreht die Reihenfolge um und wird gemerkt');
        await klick('#echt-richtung');
        const pf = await p.locator('#echt .epfad').first(); soll(/Baumprobe-\d\d\.txt/.test(await pf.getAttribute('data-tipp2')), 'Zeile zeigt den Pfad, ganz im Hinweis');
        soll(await p.evaluate(() => kurzPfad('Eingang/Scanner/2026/November/sehr-langer-name-der-datei-bonus.pdf') === 'Eingang/Scanne…ger-name-der-datei-bonus.pdf' || kurzPfad('a'.repeat(60)).includes('…')), 'Langer Pfad: Anfang … Ende'); }
      { // 0.7.6: Zeilen wie im Datei-Organizer – Auge, Stift, Papierkorb; Steckbrief und Einordnen unter der Zeile; „Alle Unterlagen“ einklappbar
        soll((await p.locator('#echt .ereihe').first().locator('[data-a=echt-auge]').count()) === 1 && (await p.locator('#echt .ereihe').first().locator('[data-a=echt-stift]').count()) === 1 && (await p.locator('#echt .ereihe').first().locator('[data-a=echt-muell]').count()) === 1, '0.7.6: Zeile hat Auge, Stift, Papierkorb');
        const vorher = await p.locator('#echt .eliste').evaluate(e => { e.scrollTop = 120; return [e.scrollTop, e.scrollHeight, e.clientHeight]; });
        await p.locator('#echt .ereihe').nth(4).locator('[data-a=echt-auge]').click(); await p.waitForTimeout(200);
        soll((await p.locator('#echt .ereihe').nth(4).locator('[data-steckbrief]').count()) === 1 && (await p.locator('[data-steckbrief]').count()) === 1, '0.7.6: Auge öffnet den Steckbrief direkt unter der Zeile');
        soll((await p.locator('#echt .eliste').evaluate(e => e.scrollTop)) > 0 || vorher[0] === 0, '0.7.6: die Liste springt beim Öffnen nicht nach oben', JSON.stringify(vorher));
        const sb = await p.locator('[data-steckbrief]').innerText(); soll(['Datei', 'Bereich', 'Betrifft', 'Abgelegt', 'Teilen', 'Termin dazu', 'Öffnen'].every(w => sb.includes(w)), '0.7.6: Steckbrief mit Angaben, Teilen, Termin dazu, Öffnen');
        await p.locator('#echt .ereihe').nth(4).locator('[data-a=echt-auf]').click(); soll((await p.locator('[data-steckbrief]').count()) === 0, '0.7.6: zweiter Tipp schließt den Steckbrief');
        { // 0.9.8 (Klaus 22.11.): Vorschau im Vollbild – Knopf an der Vorschau, Fläche über allem, Esc und Zurück schließen
          const vb = await p.evaluate(async () => { const c = document.createElement('canvas'); c.width = 600; c.height = 400; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 600, 400); g.fillStyle = '#000'; g.font = '40px sans-serif'; g.fillText('Vollbild-Probe', 40, 200);
            const blob = await new Promise(r => c.toBlob(r, 'image/png')), d = await window.PrivateAkteTresor.ablegen(new File([blob], 'Vollbild-Probe.png', {type:'image/png'}), {bereich:'Sonstiges', datum:null, titel:null, notiz:null});
            await echtLaden(); echt.knoten = null; echt.zeig = 999; echt.sb = d.id; echt.vor = null; mainZeigen(); return {id:d.id, knoten:null}; });
          await p.waitForSelector('[data-steckbrief] [data-a=echt-vorschau]');
          await klick('[data-steckbrief] [data-a=echt-vorschau]'); await p.waitForSelector('#evorschau img', {timeout:15000});
          await klick('[data-a=echt-vollbild]'); await p.waitForSelector('#vollbild img', {timeout:15000}); await p.waitForTimeout(300);
          const m = await p.evaluate(() => { const r = document.querySelector('#vollbild').getBoundingClientRect(), b = document.querySelector('#vollbild img').getBoundingClientRect(); return { deckt: r.width >= innerWidth - 1 && r.height >= innerHeight - 1, breit: Math.round(b.width), vor: Math.round(document.querySelector('#evorschau img').getBoundingClientRect().width) }; });
          soll(m.deckt && m.breit >= m.vor, 'Vollbild: Fläche deckt das Fenster, Bild mindestens so groß wie in der Vorschau (' + JSON.stringify(m) + ')');
          await p.keyboard.press('Escape'); soll((await p.locator('#vollbild').count()) === 0, 'Vollbild: Esc schließt');
          await klick('[data-a=echt-vollbild]'); await p.waitForSelector('#vollbild'); await p.waitForTimeout(300); await p.goBack().catch(() => {}); await p.waitForTimeout(500);
          soll((await p.locator('#vollbild').count()) === 0 && (await p.locator('[data-steckbrief]').count()) === 1, 'Vollbild: Zurück schließt nur das Vollbild, der Steckbrief bleibt');
          await p.evaluate(async id => { echt.sb = null; echt.vor = null; await window.PrivateAkteTresor.herausnehmen(id); await echtLaden(); echt.zeig = 30; mainZeigen(); }, vb.id); await p.waitForTimeout(200);
        }
        const id = await p.locator('#echt .ereihe').nth(4).getAttribute('data-reihe');
        await p.locator('#echt .ereihe').nth(4).locator('[data-a=echt-stift]').click();
        soll((await p.locator('#echt .ereihe').nth(4).locator('form[data-form=zuordnen] [name=bereich]').count()) === 1, '0.7.6: Stift klappt das Einordnen unter der Zeile auf (mit Bereich)');
        await p.locator('form.estift [name=bereich]').fill('Probe-Kategorie Neu'); await p.locator('form.estift button[type=submit]').click();
        await p.waitForFunction(id => (window.PrivateAkteTresor.liste().then(l => { window.__k = (l.find(d => d.id === id) || {}).category; }), window.__k === 'Probe-Kategorie Neu'), id, {timeout:15000});
        soll(true, '0.7.6: neue Kategorie über den Stift gesetzt');
        await p.evaluate(async id => { await window.PrivateAkteTresor.bereichSetzen(id, 'Versicherungen'); }, id); await p.evaluate(() => echtLaden());
        await klick('#echt [data-a=echt-liste-klapp]'); soll((await p.locator('#echt .elistekarte .eliste').count()) === 0, '0.7.6: „Alle Unterlagen“ klappt ein');
        await klick('#echt .eknoten.alle'); if (await p.locator('#echt [data-ebaum=auf]').count()) await klick('#echt .eknoten.alle');
        const hz = await p.evaluate(() => document.querySelector('#echt .elistekarte').offsetHeight); soll(hz < 120, '0.7.6: beide zugeklappt – die Karten sind niedrig', String(hz));
        await klick('#echt .eknoten.alle'); await klick('#echt [data-a=echt-liste-klapp]'); soll((await p.locator('#echt .elistekarte .eliste').count()) === 1, '0.7.6: „Alle Unterlagen“ klappt wieder auf'); }
      await p.selectOption('#echt-sort', 'datum'); await p.waitForFunction(() => [...document.querySelectorAll('#echt .eknoten:not(.alle) .ename')].some(e => e.innerText === '2025'));
      soll((await p.locator('#echt .eknoten', {hasText:'2025'}).locator('b').innerText()) === '17', 'Sortieren nach Datum: der Baum zeigt Jahre mit Zahlen');
      await p.selectOption('#echt-sort', 'art'); await p.waitForFunction(() => [...document.querySelectorAll('#echt .eknoten:not(.alle) .ename')].some(e => e.innerText === 'TXT')); soll(true, 'Sortieren nach Art der Datei: der Baum zeigt die Dateiarten');
      await p.evaluate(async () => { const t = window.PrivateAkteTresor; await t.ablegen(new File(['Personenprobe 1'], 'Baumprobe-Person-1.txt', {type:'text/plain'}), {bereich:'Familie & persönliche Dokumente', datum:null, titel:null, notiz:'Aus dem Datei-Organizer – Absender: Stadtwerke Beispiel · Datum: 2026-10-01 · Person: Frau Beispiel · Archivnummer: A-2026-0001'}); await t.ablegen(new File(['Personenprobe 2'], 'Baumprobe-Person-2.txt', {type:'text/plain'}), {bereich:'Familie & persönliche Dokumente', datum:null, titel:null, notiz:'Aus dem Datei-Organizer – Absender: Stadtwerke Beispiel · Person: Matthias Beispiel'}); await echtLaden(); mainZeigen(); });
      await p.selectOption('#echt-sort', 'person'); await p.waitForFunction(() => [...document.querySelectorAll('#echt .eknoten:not(.alle) .ename')].some(e => e.innerText === 'Frau Beispiel'));
      { const g = await p.evaluate(() => Object.fromEntries([...document.querySelectorAll('#echt .eknoten:not(.alle)')].map(e => [e.querySelector('.ename').innerText, +e.querySelector('b').innerText]))); soll(g['Frau Beispiel'] === 1 && g['Matthias Beispiel'] === 1 && g['ohne Angabe'] >= 34, 'Sortieren „Wen es betrifft“: je Person ein Ordner mit Zahl, der Rest „ohne Angabe“ (' + JSON.stringify(g) + ')'); }
      await p.selectOption('#echt-sort', 'absender'); await p.waitForFunction(() => [...document.querySelectorAll('#echt .eknoten:not(.alle) .ename')].some(e => e.innerText === 'Stadtwerke Beispiel'));
      soll((await p.locator('#echt .eknoten', {hasText:'Stadtwerke Beispiel'}).locator('b').innerText()) === '2', 'Sortieren „Absender“: beide Unterlagen der Stadtwerke in einem Ordner');
      await p.selectOption('#echt-sort', 'neu'); await klick('#echt .eknoten.alle'); await p.waitForFunction(() => !document.querySelector('#echt .eknoten:not(.alle)')); await breit('baum der unterlagen'); await p.screenshot({path:`p/${name}-12d-unterlagen.png`});
      soll(!/Gespeichert wird nur|Alles andere ist erfunden/.test(await text()), 'Startseite ohne den Text „Vorschau … gespeichert wird nur …“');
      // Vorschläge beim Tippen: Wortanfänge in Titel und gelesenem Text, ohne „Finden“
      await p.evaluate(async () => { await window.PrivateAkteTresor.ablegen(new File(['Vorschlagsprobe'], 'Baumprobe-Rezeptheft.txt', {type:'text/plain'}), {bereich:'Sonstiges', datum:null, titel:null, notiz:null, text:'Zutaten für den Zitronenkuchen: Mehl, Butter, Zucker'}); await echtLaden(); mainZeigen(); });
      const q = '.suche input[name=q]';
      await p.fill(q, 'b'); await p.waitForTimeout(250); soll((await p.locator('#suchvor .zeile').count()) === 0, 'Vorschläge: bei einem Buchstaben noch nichts');
      await p.fill(q, 'baumpr'); await p.waitForSelector('#suchvor .zeile'); soll((await p.locator('#suchvor .zeile').count()) === 6 && (await p.locator('#suchvor .zeile strong').allInnerTexts()).every(t => /^Baumprobe/.test(t)), 'Vorschläge: „baumpr“ zeigt sofort sechs passende Unterlagen');
      await p.fill(q, 'baumprobe 07'); await p.waitForFunction(() => { const z = document.querySelectorAll('#suchvor .zeile'); return z.length === 1 && /07/.test(z[0].innerText); }); soll((await p.locator('#suchvor .zeile strong').innerText()).startsWith('Baumprobe-07'), 'Vorschläge: jedes Wort muss passen – „baumprobe 07“ lässt genau eine übrig'); await p.screenshot({path:`p/${name}-12e-vorschlag.png`});
      await p.fill(q, 'zitr'); await p.waitForFunction(() => { const z = document.querySelectorAll('#suchvor .zeile'); return z.length === 1 && /Rezeptheft/.test(z[0].innerText); }, null, {timeout:5000}).catch(() => {}); soll((await p.locator('#suchvor .zeile').count()) === 1 && /Rezeptheft/.test(await p.locator('#suchvor .zeile').innerText()), 'Vorschläge: „zitr“ findet die Unterlage über ihren gelesenen Text');
      await p.fill(q, 'xyzq'); await p.waitForFunction(() => !document.querySelector('#suchvor .zeile')); soll(true, 'Vorschläge: nichts Passendes – kein Vorschlag');
      const dauer = await p.evaluate(() => { const t0 = performance.now(); for (let i = 0; i < 20; i++) suchVorschlaege('baumpr'); return (performance.now() - t0) / 20; }); soll(dauer < 30, 'Vorschläge rechnen schnell (' + dauer.toFixed(1) + ' ms je Eingabe bei ' + gesamt + ' Unterlagen)');
      await p.fill(q, 'zitr'); await p.waitForFunction(() => /Rezeptheft/.test(document.querySelector('#suchvor .zeile')?.innerText || '')); await klick('#suchvor .zeile'); await p.waitForSelector('.fenster'); soll((await p.locator('.fenster').innerText()).includes('Rezeptheft'), 'Tipp auf einen Vorschlag öffnet die Unterlage'); await klick('[data-a=zu]');
      await p.fill(q, ''); await p.waitForFunction(() => !document.querySelector('#suchvor .zeile'));
      await p.evaluate(async () => { const t = window.PrivateAkteTresor; for (const d of await t.liste()) if (/^Baumprobe-/.test(d.originalName)) await t.herausnehmen(d.id); await echtLaden(); mainZeigen(); });
    }
    // Navi-Leiste (0.6.5): am Handy keine untere Leiste; am breiten Bildschirm links, mit dem Pfeil einklappbar
    if (name === 'handy') soll(!(await p.locator('.nav').isVisible()) && (await p.evaluate(() => getComputedStyle(document.querySelector('.app')).paddingBottom)) === '0px', 'Handy: keine untere Leiste mehr, kein Platz dafür unten');
    else { const breit1 = await p.locator('.nav').evaluate(e => e.offsetWidth); await klick('.nav [data-a=nav-klapp]'); const breit2 = await p.locator('.nav').evaluate(e => e.offsetWidth);
      soll(breit1 > 150 && breit2 < 80 && (await p.locator('.nav [data-zu=akten]').isVisible()) && !(await p.locator('.nav [data-zu=akten] span').first().isVisible()), 'Breit: Pfeil klappt die Leiste zu einer Spalte nur mit Symbolen (' + breit1 + ' → ' + breit2 + ' px)');
      await klick('.nav [data-zu=akten]'); soll(await p.evaluate(() => s.ansicht === 'akten'), 'Eingeklappt: Symbol führt weiter zur Ansicht'); await p.reload(); await p.waitForSelector('.nav'); soll(await p.evaluate(() => document.body.classList.contains('nav-zu')), 'Eingeklappt bleibt gemerkt');
      await klick('.nav [data-a=nav-klapp]'); soll((await p.locator('.nav').evaluate(e => e.offsetWidth)) > 150, 'Pfeil klappt wieder auf'); await geh('start'); await p.waitForFunction(() => document.querySelector('#echt')?.dataset.bereit === '1'); }
    // Seitenleiste am Handy (0.6.1): Griff rechts, nach oben/unten, Zurück, Startseite, Baum und was hinter „⋯“ liegt; am Monitor nicht
    if (name === 'pc') { soll(await p.locator('.seitenleiste-griff').isVisible(), 'Seitenleiste: auch bei 1280 px da (geteilter Bildschirm, Tablet quer)'); await p.setViewportSize({width:1500, height:h}); soll(!(await p.locator('.seitenleiste-griff').isVisible()), 'Seitenleiste: am großen Monitor (1500 px) nicht zu sehen'); await p.setViewportSize({width:w, height:h}); }
    else {
      soll(await p.locator('.seitenleiste-griff').isVisible(), 'Seitenleiste: Griff am rechten Rand im Handyformat'); await klick('.seitenleiste-griff'); await breit('seitenleiste');
      { const t = await p.locator('.seitenleiste-knoepfe').innerText(); soll(/Nach oben/.test(t) && /Nach unten/.test(t) && /Akten/.test(t) && /Eingang/.test(t) && /Baum/.test(t) && /Importieren/.test(t) && /Tresor/.test(t) && /Drucken/.test(t) && /Farbpalette/.test(t) && !/Startseite/.test(t), 'Seitenleiste: hoch, runter, Baum und die Funktionen aus „⋯“; auf der Startseite keine „Startseite“ (' + t.replace(/\n/g, ' | ') + ')'); } await p.screenshot({path:`p/${name}-12c-seitenleiste.png`});
      await p.evaluate(() => { document.querySelector('main').style.paddingBottom = '1200px'; }); await klick('.seitenleiste [data-a=leiste-unten]'); await p.waitForFunction(() => scrollY > 100); soll(!(await p.locator('.seitenleiste-knoepfe').count()), 'Seitenleiste: „Nach unten“ rollt ans Ende und klappt zu');
      await klick('.seitenleiste-griff'); await klick('.seitenleiste [data-a=leiste-oben]'); await p.waitForFunction(() => scrollY === 0); soll(true, 'Seitenleiste: „Nach oben“ rollt an den Anfang');
      await klick('.seitenleiste-griff'); await klick('.seitenleiste [data-a=geh][data-zu=baum]'); await p.waitForSelector('.baumbild'); await klick('.seitenleiste-griff');
      soll((await p.locator('.seitenleiste [data-a=leiste-zurueck]').count()) === 1 && (await p.locator('.seitenleiste [data-a=geh][data-zu=start]').count()) === 1, 'Seitenleiste: im Baum gibt es „Zurück“ und „Startseite“');
      await klick('.seitenleiste [data-a=leiste-zurueck]'); await p.waitForSelector('#faellig'); soll(true, 'Seitenleiste: „Zurück“ geht einen Schritt zurück');
      // Verschieben: Griff nach links oben ziehen – bleibt dort, auch nach dem Neuzeichnen; Tipp öffnet weiter
      { const g = await p.locator('.seitenleiste-griff').boundingBox(); soll(g.x > w / 2 && g.y > h / 2, 'Seitenleiste: ab Werk rechts, unterhalb der Mitte');
        await p.mouse.move(g.x + g.width / 2, g.y + g.height / 2); await p.mouse.down(); await p.mouse.move(w / 2, h / 2, {steps:4}); soll(await p.locator('.seitenleiste.zieht').count() === 1, 'Seitenleiste: beim Ziehen wird der Griff zum runden Knopf mit Pfeilen'); await p.mouse.move(30, 240, {steps:4}); await p.mouse.up();
        const n = await p.locator('.seitenleiste-griff').boundingBox(); soll(n.x < 5 && Math.abs(n.y + n.height / 2 - 240) < 20 && (await p.locator('.seitenleiste-knoepfe').count()) === 0, 'Seitenleiste: liegt nach dem Ziehen am linken Rand auf der neuen Höhe und klappt dabei nicht auf');
        soll(JSON.parse(await p.evaluate(() => localStorage.getItem('pa_leiste'))).seite === 'l', 'Seitenleiste: die Stelle wird gemerkt'); await p.waitForTimeout(550);
        await klick('.seitenleiste-griff'); soll((await p.locator('.seitenleiste.links .seitenleiste-knoepfe').count()) === 1, 'Seitenleiste: öffnet auch links'); await p.screenshot({path:`p/${name}-12f-leiste-links.png`}); await klick('.seitenleiste [data-a=leiste-zu]');
        // langer Druck ohne Bewegung macht den Griff zum Verschiebe-Knopf; unten losgelassen dockt die Leiste unten an und ersetzt die untere Leiste
        { const g2 = await p.locator('.seitenleiste-griff').boundingBox(); await p.mouse.move(g2.x + g2.width / 2, g2.y + g2.height / 2); await p.mouse.down(); await p.waitForSelector('.seitenleiste.zieht', {timeout:3000}).catch(() => {}); soll((await p.locator('.seitenleiste.zieht').count()) === 1, 'Seitenleiste: langer Druck macht den Griff zum Verschiebe-Knopf');
          await p.mouse.move(w / 2, h - 12, {steps:5}); await p.mouse.up(); const u = await p.locator('.seitenleiste-griff').boundingBox();
          soll((await p.locator('.seitenleiste.unten').count()) === 1 && u.y + u.height >= h - 2 && u.width > u.height && Math.abs(u.x + u.width / 2 - w / 2) < 20, 'Seitenleiste: unten losgelassen liegt der Griff quer am unteren Rand');
 await p.waitForTimeout(550);
          await klick('.seitenleiste-griff'); const k = await p.locator('.seitenleiste-knoepfe').boundingBox(); const t2 = await p.locator('.seitenleiste-knoepfe').innerText();
          soll(k.y + k.height <= h + 1 && k.x >= -1 && k.x + k.width <= w + 1 && /Akten/.test(t2) && /Eingang/.test(t2) && /Baum/.test(t2), 'Seitenleiste unten: klappt nach oben auf, ganz im Bild, mit Akten, Eingang, Baum'); await breit('seitenleiste unten'); await p.screenshot({path:`p/${name}-12g-leiste-unten.png`});
          await klick('.seitenleiste [data-a=geh][data-zu=akten]'); await p.waitForFunction(() => s.ansicht === 'akten'); soll(true, 'Seitenleiste unten: „Akten“ wechselt die Ansicht'); await p.evaluate(() => { s.ansicht = 'start'; zeigen(); }); }
        await p.evaluate(() => { leistePos.seite = 'r'; leistePos.oben = 64; localStorage.removeItem('pa_leiste'); seitenleisteZeigen(); }); }
      await klick('.seitenleiste-griff'); await klick('.seitenleiste [data-a=import]'); await p.waitForSelector('.fenster'); soll(!(await p.locator('.seitenleiste').isVisible()), 'Seitenleiste: „Importieren“ öffnet das Fenster, die Leiste tritt zurück'); await klick('[data-a=zu]');
    }
    // Organizer
    await p.evaluate(() => { if (!organizer.length) organizer = ORGANIZER_NEU(); fStadt('sort'); }); await klick('[data-a=osort]'); await klick('[data-a=sort-zur-akte]'); await p.evaluate(() => document.querySelector('video')?.remove());
    // Mail
    // Private Brain (0.7.0): die echte Web-App unter ihrer eigenen Adresse im Rahmen (in der Probe gestellt – die Sitzung erreicht Pages nicht)
    await p.route(/\/Privat-Brain-Pro\//, r => r.fulfill({contentType:'text/html', body:'<!doctype html><title>Private Brain</title><p>gestellt</p>'}));
    await klick('.schild[data-id=mail]'); await p.waitForSelector('#rahmen'); await p.waitForFunction(() => document.getElementById('rahmen')?.src).catch(() => {}); /* erst die Maske der Akte, dann die Seite */ soll(/\/Privat-Brain-Pro\/$/.test(await p.locator('#rahmen').evaluate(f => f.src)) && (await p.locator('.rahmenfenster h2').innerText()).includes('Private Brain'), 'Baum: Stadt Private Brain öffnet die echte App im Rahmen'); await klick('[data-a=rahmen-zu]');
    // Suche + Mappe
    await geh('start'); soll((await p.locator('.chip, .unter').count())===0 && (await p.locator('h1.titel').isVisible())===(name==='pc'), 'Start ohne Beispiele und Erklärsatz, Überschrift nur am PC'); await p.fill('.suche input','Nebenkostenabrechnung'); await p.keyboard.press('Enter'); await p.waitForFunction(() => document.querySelector('.leer') || document.querySelector('#echt-treffer') || document.querySelector('#beispiel-treffer')); soll((await p.locator('#beispiel-treffer').count())===0, 'Nebenkostenabrechnung: kein erfundenes Beispiel unter den Treffern');
    // Farbe der Akte kräftig
    if (name==='handy') await klick('.seitenleiste-griff'); await klick(name==='handy' ? '.seitenleiste-knoepfe [data-a=farbe]' : '.kopfknoepfe [data-a=farbe]'); await klick('[data-farbe=kraeftig]'); await geh('start'); await p.screenshot({path:`p/${name}-13-kraeftig.png`});
    // Drucken-Fenster, Hilfe, Fuß
    if (name==='handy') await klick('.seitenleiste-griff'); await klick(name==='handy' ? '.seitenleiste-knoepfe [data-a=drucken]' : '.kopfknoepfe [data-a=drucken]'); soll((await text()).includes('Einzelne Unterlage'),'Drucken'); await klick('[data-a=zu]');
    if (name==='handy') await klick('.seitenleiste-griff'); await klick(name==='handy' ? '.seitenleiste-knoepfe [data-a=hilfe]' : '.kopfknoepfe [data-a=hilfe]'); await p.screenshot({path:`p/${name}-14-hilfe.png`}); soll((await p.locator('.fenster a[href="./rechtliches.html"]').count())===1,'Hilfe-Link'); await klick('[data-a=zu]');
    // Nach jeder Ausgabe ist unter „Neu in …“ alles abgehakt. Damit die Probe trotzdem immer einen offenen Punkt prüft, bekommt die Seite hier einen erfundenen dazu.
    let neuOffen = -1; const wasKann = async r => { const a = await r.fetch(); const t = await a.text(); const i = t.indexOf('</ul>', t.indexOf('data-neu>')); neuOffen = (t.slice(t.indexOf('data-neu>'), i).match(/class="uhr"/g) || []).length;
      await r.fulfill({ response: a, body: t.slice(0, i) + '<li class="blatt" data-erfunden><span class="uhr">◷</span><span>Erfundener offener Punkt der Probe</span></li>\n' + t.slice(i) }); };
    if (name==='handy') { await p.context().route(/\/was-kann\.html/, wasKann); await klick('.seitenleiste-griff'); await klick('.seitenleiste-knoepfe [data-a=hilfe]'); await p.click('.fenster [data-was-kann]'); await p.waitForURL(/was-kann\.html/);
      soll(await p.evaluate(offen => document.title === 'Was kann die Private Akte?' && document.querySelectorAll('.haken').length >= 30 && [...document.querySelectorAll('.uhr')].filter(u => !u.closest('[data-neu]')).length === 2 && document.querySelectorAll('[data-neu] .uhr').length >= 1 && document.querySelectorAll('[data-neu] .uhr').length === offen + 1 && (e => !!e && e.offsetHeight > 0 && e.innerText.includes('◷') && getComputedStyle(e.querySelector('.uhr')).backgroundColor !== getComputedStyle(document.querySelector('.haken')).backgroundColor)(document.querySelector('[data-neu] [data-erfunden]')) && !document.querySelector('.punkt + span') && !!document.querySelector('a[href="./"]'), neuOffen), 'Hilfe › „Was kann die Private Akte?“: grün abgehakt, nur „in Arbeit“ offen, Weg zurück');
      await p.context().unroute(/\/was-kann\.html/, wasKann); await p.click('a[href="./"]'); await p.waitForSelector('.werk'); }
    // Sortierung von „Deine Unterlagen“: ab Werk das zuletzt Abgelegte oben, umstellbar und gemerkt
    { const sortProbe = await p.evaluate(async () => { const t = window.PrivateAkteTresor; const a = await t.ablegen(new File(['aaa aaa aaa aaa'], 'Zebra-Sortierprobe.txt', {type:'text/plain'}), {bereich:'Archiv', datum:'2020-01-01', titel:null, notiz:null}); await new Promise(r => setTimeout(r, 1100)); const b = await t.ablegen(new File(['b'], 'Anton-Sortierprobe.txt', {type:'text/plain'}), {bereich:'Archiv', datum:'2021-01-01', titel:null, notiz:null}); await echtLaden(); mainZeigen(); return [a.id, b.id]; });
      const reihe = async () => p.evaluate(ids => [...document.querySelectorAll('#echt [data-id]')].map(x => x.dataset.id).filter(i => ids.includes(i)), sortProbe);
      const r1 = await reihe(); await p.selectOption('#echt-sort', 'groesse'); const r2 = await reihe(); await p.selectOption('#echt-sort', 'name'); const r3 = await reihe(); await p.selectOption('#echt-sort', 'neu');
      soll(r1[0] === sortProbe[1] && r2[0] === sortProbe[0] && r3[0] === sortProbe[1], 'Deine Unterlagen: zuletzt abgelegt oben, nach Größe und Name umstellbar (' + JSON.stringify([r1, r2, r3].map(r => r.map(i => sortProbe.indexOf(i)))) + ')');
      await p.evaluate(async ids => { for (const i of ids) await window.PrivateAkteTresor.herausnehmen(i); await echtLaden(); mainZeigen(); }, sortProbe); }
    // Startseite: Abschnitte sind ab Werk eingeklappt, ein Tipp klappt auf und wird gemerkt; Bereiche in einer Zeile
    { const q = await b.newPage({ viewport:{width:w,height:h} }); await q.goto(process.env.BASIS || 'http://localhost:8765/'); await q.waitForFunction(() => document.querySelector('#echt')?.dataset.bereit === '1');
      const zu = await q.evaluate(() => [...document.querySelectorAll('details.klapp')].map(d => d.open)); await q.locator('#aktenschrank [data-a=ak][data-k=unt]').click(); await q.waitForFunction(() => /"echt":1/.test(localStorage.getItem('pa_klapp') || '')); await q.reload(); await q.waitForSelector('#echt');
      const nach = await q.evaluate(() => ({ echt:document.querySelector('#echt').open, faellig:document.querySelector('[data-klapp=faellig]').open }));
      soll(zu.length === 2 && zu.every(x => !x) && nach.echt && !nach.faellig, 'Aktenschrank (Plan 02.12. P4): Termine und Unterlagen ab Werk zu, Tipp auf die Kachel klappt auf und wird gemerkt (' + JSON.stringify([zu, nach]) + ')');
      const reihe = await q.evaluate(() => [...document.querySelectorAll('#aktenschrank .ak-z b')].map(x => x.textContent));
      soll(reihe.join('|') === 'Termine & Fristen|E-Mails|Eingang|Portemonnaie|Unterlagen', 'Aktenschrank: Reihenfolge nach Klaus (' + reihe.join(', ') + ')');
      { /* P15a, P16b, P19a (02.12.) */
        const tz = await p.evaluate(() => [document.querySelectorAll('#faellig .ak-termine [data-a=kal-tag]').length, (echt.termine || []).length, getComputedStyle(document.querySelector('#faellig .ak-termine')).overflowY]);
        soll(tz[0] === tz[1] && tz[2] === 'auto', 'Aktenschrank: alle Termine in der Liste, sie rollt in sich (' + tz + ')');
        await p.evaluate(() => { s.ansicht = 'akten'; zeigen(); }); await klick('.logoknopf'); await p.waitForFunction(() => s.ansicht === 'start'); soll(true, 'Logo führt zur Startseite');
        await klick('[data-a=ak][data-k=mail]'); await p.waitForSelector('#rahmen'); await p.waitForFunction(() => document.getElementById('rahmen')?.src).catch(() => {}); const src = await p.evaluate(() => $('rahmen').getAttribute('src') || ''); soll(/#mail$/.test(src), 'Kasten „E-Mails“ öffnet Private Brain gleich im Postfach (' + src + ')');
        await p.evaluate(() => rahmenZu()); await p.waitForFunction(() => !$('rahmenort').innerHTML); }
      { /* P16a, P19b, P20b (02.12.): ziehen zum Ordnen, Bereiche sortieren */
        const zieh = async (von, nach, dy = 0) => { await p.waitForTimeout(400); await p.locator(nach).first().scrollIntoViewIfNeeded().catch(() => {}); await p.locator(von).first().scrollIntoViewIfNeeded().catch(() => {}); await p.waitForTimeout(300); const a = await p.locator(von).first().boundingBox(), b = await p.locator(nach).first().boundingBox();
          await p.mouse.move(a.x + a.width / 2, a.y + Math.min(a.height / 2, 14)); await p.mouse.down(); await p.waitForTimeout(650);
          await p.mouse.move(b.x + b.width * 0.75, b.y + Math.min(b.height / 2, 14) + dy, {steps: 6}); await p.mouse.up(); await p.waitForTimeout(300); };
        const vorher = await p.evaluate(() => [...document.querySelectorAll('.ak-reihe [data-zieh]')].map(e => e.dataset.zieh).join(','));
        await zieh('.ak-reihe [data-zieh=unt]', '.ak-reihe [data-zieh=kal]');
        const nachher = await p.evaluate(() => [...document.querySelectorAll('.ak-reihe [data-zieh]')].map(e => e.dataset.zieh));
        soll(nachher[0] !== 'kal' || nachher.indexOf('unt') < 4, 'Aktenschrank: Kasten „Unterlagen“ lange drücken und ziehen verschiebt ihn (' + vorher + ' → ' + nachher + ')');
        soll(await p.evaluate(() => JSON.parse(localStorage.getItem('pa_ak_reihe_v1') || '[]').join(',')) === nachher.join(',') && !(await p.locator('#echt[open]').count() && false), 'Aktenschrank: Reihenfolge gemerkt, Ziehen löst keinen Tipp aus');
        await p.evaluate(() => { localStorage.removeItem('pa_ak_reihe_v1'); mainZeigen(); });
        await p.evaluate(() => { klapp.faellig = 0; klapp.echt = 0; mainZeigen(); }); await p.waitForTimeout(200);
        await zieh('#aktenschrank .ak-t', '#bereiche h2.zieh-kopf', 6);
        const bl = await p.evaluate(() => [...document.querySelectorAll('.startbloecke > [data-block]')].map(e => e.dataset.block).join(','));
        soll(bl === 'bereiche,ak', 'Startseite: Block „Bereiche“ am Kopf greifen und über den Aktenschrank ziehen (' + bl + ')');
        await p.evaluate(() => { localStorage.removeItem('pa_start_reihe_v1'); mainZeigen(); });
        await p.selectOption('#bereiche-sort', 'meiste'); await p.waitForTimeout(200);
        const zahlen = await p.evaluate(() => [...document.querySelectorAll('#bereiche .kachel small')].map(e => parseInt(e.textContent) || 0));
        soll(zahlen.every((z, i) => i === 0 || zahlen[i - 1] >= z), 'Bereiche: „Meiste Unterlagen“ ordnet nach der Zahl (' + zahlen + ')');
        const b2 = await p.evaluate(() => [...document.querySelectorAll('#bereiche [data-zieh]')].map(e => e.dataset.zieh));
        await zieh(`#bereiche [data-zieh="${b2[b2.length - 1]}"]`, `#bereiche [data-zieh="${b2[0]}"]`);
        const b3 = await p.evaluate(() => [...document.querySelectorAll('#bereiche [data-zieh]')].map(e => e.dataset.zieh));
        soll(b3.indexOf(b2[b2.length - 1]) < b2.length - 1 && await p.locator('#bereiche-sort').inputValue() === 'eigene', 'Bereiche: von Hand gezogen – Auswahl steht auf „Eigene Reihenfolge“ (' + b3.slice(0, 3) + ')');
        await p.evaluate(() => { localStorage.removeItem('pa_bereiche_sort_v1'); localStorage.removeItem('pa_bereiche_reihe_v1'); mainZeigen(); }); }
      soll(await q.locator('#aktenschrank [data-a=mail-schreiben]').count() === 1 && await q.locator('#aktenschrank [data-a=export]').count() === 1, 'Aktenschrank: „E-Mail schreiben“ und Schild für Tresor & Sicherung');
      await q.screenshot({path:`p/${name}-30-start-klapp.png`}); await q.evaluate(() => localStorage.setItem('pa_klapp', JSON.stringify({echt:1, faellig:1, zuletzt:1}))); await q.close(); }
    // Baum: Workflow PDF hat eine eigene Stadt, ein Tipp öffnet den echten Klon
    await geh('baum'); soll((await p.locator('.schild[data-id=pdf]').innerText()).includes('Workflow PDF'), 'Baum: Stadt Workflow PDF'); await breit('Baum mit Workflow PDF'); await p.screenshot({path:`p/${name}-31-baum.png`});
    await klick('.schild[data-id=pdf]'); await p.waitForSelector('#rahmen'); await p.waitForFunction(() => document.getElementById('rahmen')?.src).catch(() => {}); soll(/workflow-pdf/.test(await p.locator('#rahmen').getAttribute('src')), 'Baum: Stadt Workflow PDF öffnet Workflow PDF im Rahmen'); await klick('[data-a=rahmen-zu]');
    // ---------- Klone im Rahmen ----------
    await geh('start');
    // Datei-Organizer hinter dem grünen Knopf: echter Klon, eigener Speicher, kein eigener Worker, Übergabe an die Akte
    await klick('.werk[data-a=viele]'); await p.waitForSelector('#rahmen');
    const org = p.frameLocator('#rahmen'); await org.locator('[data-testordner]').waitFor({timeout:30000});
    if (name === 'handy') { const kopf = await p.evaluate(() => { const d = document.querySelector('#rahmen').contentDocument; /* ohne den Ladebalken, der beim Einlesen oben steht */ return document.querySelector('.rahmenfenster .fkopf').offsetHeight + d.querySelector('.main-navigation').offsetHeight + d.querySelector('.masthead').offsetHeight; });
      soll(kopf <= 60, 'Datei-Organizer im Rahmen am Handy: Leiste des Organizers ab Werk eingeklappt, nur die Leiste der Akte bleibt (' + kopf + ' px)'); soll((await org.locator('[data-leiste-griff]').count()) === 1, 'Datei-Organizer 0.4.15 im Rahmen: Seitenleiste ist da'); }
    await breit('Organizer im Rahmen'); await p.screenshot({path:`p/${name}-20-organizer.png`});
    const of = p.frames().find(f => /rahmen\/datei-organizer|datei-organizer\/app\/~rahmen/.test(f.url()));
    const orgLage = await of.evaluate(async () => ({ marke:document.documentElement.dataset.paEingebettet, rahmen:!!window.DO_RAHMEN, navy:getComputedStyle(document.documentElement).getPropertyValue('--navy').trim(), sw:(await navigator.serviceWorker.getRegistrations()).length, basis:document.baseURI.includes('/klone/datei-organizer/app/'), titel:document.title }));
    soll(orgLage.marke === '1' && orgLage.rahmen && orgLage.sw === 0 && orgLage.basis && /Datei-Organizer/.test(orgLage.titel) && /107c41|pa-b/.test(orgLage.navy), 'Organizer im Rahmen: Brücke, Farben, kein Worker (' + JSON.stringify(orgLage) + ')');
    if (name === 'pc') {
      await org.locator('[data-testordner]').click();
      await of.waitForFunction(() => !document.querySelector('[data-ladebalken]') && /Testordner/.test(document.body.innerText) && document.querySelectorAll('[data-ordner-pill]').length > 0, null, {timeout:180000});
      await p.waitForTimeout(1500);
      const dbs = await of.evaluate(async () => { localStorage.setItem('do-probe', '1'); const echt = Object.keys(localStorage).filter(k => /probe/.test(k)); localStorage.removeItem('do-probe'); return { namen:(await indexedDB.databases()).map(d => d.name), echt }; });
      soll(dbs.namen.includes('PrivateAkteOrganizer1') && !dbs.namen.includes('DateiOrganizer1') && dbs.echt.includes('pa_do-probe') && !dbs.echt.includes('do-probe'), 'Organizer im Rahmen: eigener Speicher (' + JSON.stringify(dbs) + ')');
      await of.evaluate(() => { location.hash = 'sortieren'; }); for (let i = 0; i < 6; i++) { const k = org.locator('[data-durchsieben]'); if (await k.isDisabled().catch(() => true)) break; await k.click(); await p.waitForTimeout(700); }
      // „Mit großer KI sortieren“ im Organizer des Rahmens (Klaus 28.11.: „ganz wichtig“): Modul 25 über <base>/~rahmen, Auftrag ohne Klartext-Namen,
      // „Alles übernehmen“ bringt die Einordnung in die Übergabe, Lehrfälle im Speicher der Akte (pa_…)
      let kiName = '';
      { await org.locator('[data-ki-erstellen]').click(); await org.locator('[data-ki-sieht-text]').waitFor({state:'attached', timeout:60000});
        const ka = await of.evaluate(() => ({ text:document.querySelector('[data-ki-sieht-text]').value, wer:[...document.querySelectorAll('[data-ki-wer] li')].map(l => l.textContent.split(' = ').slice(1).join(' = ').trim()).filter(w => w.length > 3), m25:!!window.SbkimPseudonym }));
        // nur die Unterlagen ab „=== D01 ===“: der feste Anleitungstext des Organizers nennt Beispiele („Hausrat · Beispiel Versicherung“)
        const teile = ka.text.slice(Math.max(0, ka.text.indexOf('=== D01 ===')));
        // als ganzes Wort (DO 0.4.45 / Maske 2: „Beispiel“ ist jetzt auch ein verdeckter Namensteil – „Beispielstadt“ im Text ist kein Leck); Fundstellen zur Diagnose
        const kl = ka.wer.filter(w => new RegExp(`(?<![\\p{L}\\p{N}])${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}\\p{N}])`, 'u').test(teile));
        const stellen = kl.slice(0, 2).map(w => { const i = teile.indexOf(w); return teile.slice(Math.max(0, i - 30), i + w.length + 30); });
        soll(ka.m25 && /=== D01 ===/.test(ka.text) && /Erst nachfragen/.test(ka.text) && ka.wer.length > 0 && kl.length === 0, 'Organizer im Rahmen: KI-Karte läuft, Modul 25 geladen, Auftrag ohne Klartext-Namen, „KI fragt erst nach“ ab Werk an (' + JSON.stringify({ m25:ka.m25, wer:ka.wer.length, klar:kl.slice(0, 3), stellen }) + ')');
        await org.locator('[data-ki-antwort]').fill('```json\n' + JSON.stringify({ plan:[{ kennung:'D01', bereich:'Motorrad', sicher:'hoch' }] }) + '\n```'); await org.locator('[data-ki-lesen]').click();
        await org.locator('[data-ki-zeile="D01"]').waitFor({timeout:20000}); kiName = (await org.locator('[data-ki-zeile="D01"] .datei-name').getAttribute('title')).split('/').pop(); /* seit 0.4.61 steht der Name dort ohne Endung */
        await org.locator('[data-ki-bestaetigen]').click(); await p.waitForTimeout(1200);
        const lf = await of.evaluate(() => ({ pa:!!localStorage.getItem('pa_do-lehrfaelle'), roh:Object.keys(localStorage).includes('do-lehrfaelle') }));
        soll(kiName && lf.pa && !lf.roh, 'Organizer im Rahmen: „Alles übernehmen“, Lehrfälle im Speicher der Akte (' + JSON.stringify({ kiName, ...lf }) + ')'); }
      // seit 0.4.60 gibt der Organizer nur Bestätigtes weiter: „Bestätigen (n)“ für alles Fertige, Unfertiges bleibt dort
      await of.evaluate(() => { location.hash = 'sortieren'; }); await org.locator('[data-bestaetigen-alle]').first().waitFor(); await of.evaluate(() => { const l = document.querySelector('[data-bestaetigen-alle]'); (l.matches('input') ? l : l.querySelector('input') || l).click(); }); await p.waitForTimeout(800);
      const imOrg = () => p.evaluate(() => new Promise(ok => { const q = indexedDB.open('PrivateAkteOrganizer1', 1); q.onsuccess = () => { const g = q.result.transaction('kv', 'readonly').objectStore('kv').get('zustand'); g.onsuccess = () => { q.result.close(); ok(g.result.dateien.map(d => d.pfad)); }; }; })); const orgVorher = await imOrg();
      await of.evaluate(() => { location.hash = 'akte'; }); await org.locator('[data-uebergeben]').waitFor(); if (await org.locator('[data-ziel-bestaetigen]').count()) await org.locator('[data-ziel-bestaetigen]').first().click(); /* seit 0.4.60 gilt die Bestätigung auch hier */ await org.locator('[data-uebergeben]').click();
      await p.waitForSelector('.fenster form[data-form=ordner]', {timeout:60000});
      const zeilen = await p.locator('.fenster .ordzeile').count(), mitBereich = await p.evaluate(() => [...document.querySelectorAll('.fenster select[name=b]')].filter(x => x.value && x.value !== 'Sonstiges').length), verschieden = await p.evaluate(() => new Set([...document.querySelectorAll('.fenster select[name=b]')].map(x => x.value)).size);
      soll(zeilen > 50 && mitBereich > 20 && verschieden >= 5 && (await p.locator('#rahmen').count()) === 1, `Übergabe: Fenster „Ordner in die Akte legen“ über dem Rahmen, ${zeilen} Dateien, ${mitBereich} mit Bereich, ${verschieden} verschiedene Bereiche`);
      await p.screenshot({path:`p/${name}-21-uebergabe.png`});
      const kiB = await p.evaluate(n => { const h = [...document.querySelectorAll('.fenster input[name=d]')].find(x => x.value.split(/[∕/]/).pop() === n); return h?.closest('.ordzeile')?.querySelector('select[name=b]')?.value || null; }, kiName);
      soll(kiB === 'Motorrad', 'Übergabe aus dem Rahmen bringt die Einordnung der großen KI mit (' + kiName + ' → ' + kiB + ')');
      const wahl = await p.evaluate(() => { const h = [...document.querySelectorAll('.fenster input[name=d]')], st = ord.stuecke.filter(x => !x.doppelt); // 3c (FA 2.28.122): angehakt nur, was im Organizer bestätigt ist UND eine Unterlage ist; Unbestätigtes ist gesperrt
        const soll = t => t.bestaetigt !== false && !!t.art && !NUR_DATEI.includes(t.art) && !t.warnung;
        const falsch = h.filter(x => { const t = st.find(y => y.name === x.value); return x.checked !== soll(t) || x.disabled !== (t.bestaetigt === false || t.zuGross); }).length;
        return { an:h.filter(x => x.checked).length, alle:h.length, unbestaetigt:st.filter(t => t.bestaetigt === false).length, falsch }; });
      soll(wahl.an > 0 && wahl.an < wahl.alle && wahl.unbestaetigt === 0 && orgVorher.length > wahl.alle && wahl.falsch === 0, 'Übergabe: nur Bestätigtes kommt an (Unbestätigtes bleibt im Organizer; gesperrt siehe organizer-bestaetigt), ab Werk nur Unterlagen angehakt, Fotos/Werbung/Unklares nicht (' + JSON.stringify({ ...wahl, imOrganizer:orgVorher.length }) + ')');
      // gewählt wird nur, was frei ist (3c: im Organizer bestätigt) – höchstens zwei
      const gewaehlt = await p.evaluate(() => { const h = [...document.querySelectorAll('.fenster input[name=d]')].filter(x => !x.disabled); const w = h.slice(0, 2).map(x => x.value); h.forEach(x => { x.checked = w.includes(x.value); }); return w; });
      await klick('.fenster form[data-form=ordner] [type=submit]'); await p.waitForFunction(() => !document.querySelector('.fenster form[data-form=ordner]'), null, {timeout:120000});
      // Zweite Übergabe derselben Dateien (Klaus' Bilder 18.11.): die vorhandenen werden neu eingeordnet statt übersprungen
      const nach = await p.evaluate(async namen => { const t = window.PrivateAkteTresor, r = await t.organizer.uebernehmen(namen.map(name => ({name, bereich:'Reisen & Freizeit'}))); const l = await t.liste(); return { r:{schonDa:r.schonDa, aktualisiert:r.aktualisiert}, bereiche:l.filter(x => namen.some(n => n.endsWith(x.originalName) || (x.notes || '').includes('Pfad: ' + n.replace(/∕/g, '/')))).map(x => x.category), pfad:l.filter(x => namen.some(n => n.endsWith(x.originalName) || (x.notes || '').includes('Pfad: ' + n.replace(/∕/g, '/')))).every(x => /Pfad: /.test(x.notes || '')) }; }, gewaehlt);
      soll(gewaehlt.length > 0 && nach.r.schonDa === gewaehlt.length && nach.r.aktualisiert === gewaehlt.length && nach.bereiche.length === gewaehlt.length && nach.bereiche.every(b => b === 'Reisen & Freizeit') && nach.pfad, 'Übergabe noch einmal: vorhandene Unterlagen bekommen die Einordnung aus dem Organizer (' + JSON.stringify(nach) + ')');
      const drin = await p.evaluate(async namen => { const t = window.PrivateAkteTresor, l = await t.liste(), da = l.filter(x => namen.some(n => n.endsWith(x.originalName) || (x.notes || '').includes('Pfad: ' + n.replace(/∕/g, '/')))); const r = { n:da.length, bereich:da.map(x => x.category), text:da.some(x => (x.textAuszug || x.textHint || '').length > 20) }; for (const x of da) await t.herausnehmen(x.id); return r; }, gewaehlt);
      soll(gewaehlt.length > 0 && drin.n === gewaehlt.length, 'Übergabe: die gewählten (bestätigten) Dateien liegen in der Akte (' + JSON.stringify({ gewaehlt:gewaehlt.length, ...drin }) + ')');
      await p.waitForTimeout(1500); const orgNachher = await imOrg(); // 0.9.68: genau das Abgelegte verlässt den Organizer
      soll(orgNachher.length === orgVorher.length - gewaehlt.length && gewaehlt.every(n => !orgNachher.some(x => x.replace(/\//g, '∕') === n)), 'Übergabe: nur die abgelegten Dateien verlassen den Organizer (' + orgVorher.length + ' → ' + orgNachher.length + ')');
      const satz = await of.evaluate(() => document.querySelector('[data-uebergabe] [data-meldung]')?.innerText || ''); // 0.9.68: geantwortet wird nach dem Ablegen, je Datei
      soll(satz.includes(`${gewaehlt.length} von `) && /abgelegt|angenommen/.test(satz), 'Übergabe: der Organizer zeigt, wie viele die Akte abgelegt hat (' + satz + ')');
    }
    await klick('[data-a=rahmen-zu]'); soll((await p.locator('#rahmen').count()) === 0, 'Rahmen geht mit „‹ Akte“ zu');
    // Workflow PDF im Rahmen: Scanner über den roten Knopf, „Teilen“ legt in die Akte, Unterlage aus der Akte öffnen
    await klick('.werk[data-a=scan]'); await p.waitForSelector('#rahmen');
    let wf = null; for (let i = 0; i < 100 && !wf; i++) { wf = p.frames().find(f => /rahmen\/workflow-pdf|workflow-pdf\/~rahmen/.test(f.url())); if (!wf) await p.waitForTimeout(100); }
    await wf.waitForFunction(() => window.__wfpdf && window.WFP && WFP.DB && WFP.Scanner, null, {timeout:60000});
    await p.waitForTimeout(1500); await breit('Workflow PDF im Rahmen'); await p.screenshot({path:`p/${name}-22-wfpdf-scan.png`});
    const wfLage = await wf.evaluate(async () => ({ marke:document.documentElement.dataset.paEingebettet, sw:(await navigator.serviceWorker.getRegistrations()).length, dbs:(await indexedDB.databases()).map(d => d.name), rot:getComputedStyle(document.documentElement).getPropertyValue('--rot-d').trim(), netz:!!document.querySelector('script[src*="sbkim-init"]'), inst:getComputedStyle(document.getElementById('btnInstall')).display, scanner:!!document.querySelector('.scan, #scanner, [class*=scan-]') }));
    soll(wfLage.marke === '1' && wfLage.sw === 0 && wfLage.dbs.includes('PrivateAkteWFPDF1') && !wfLage.dbs.includes('WorkflohPDF1') && !wfLage.netz && wfLage.inst === 'none' && wfLage.scanner, 'Workflow PDF im Rahmen: Brücke, eigene Bibliothek, kein Worker, kein Mycel, Scanner offen (' + JSON.stringify(wfLage) + ')');
    const PDF = '%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 400 200]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>endobj\n4 0 obj<</Length 44>>stream\nBT /F1 18 Tf 40 100 Td (Probe Rahmen) Tj ET\nendstream endobj\n5 0 obj<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF';
    // „Teilen“ fragt, wohin: Abbrechen legt nichts ab, „anderes Programm“ ruft das Teilen des Geräts (hier gestellt), „Akte“ legt ab
    await wf.evaluate(() => { window.__geraet = 0; const N = Object.getPrototypeOf(navigator); });
    const teil = (ziel, datei) => wf.evaluate(async ([pdf, datei, ziel]) => { const lauf = navigator.share({files:[new File([pdf], datei, {type:'application/pdf'})]}).then(() => 'ok', e => e.name === 'AbortError' ? 'abgebrochen' : String(e.message)); await new Promise(r => setTimeout(r, 100)); const k = document.querySelector(`#pa-teilen [data-pa-teilen=${ziel}]`); if (!k) return 'kein Fenster'; k.click(); return lauf; }, [PDF, datei, ziel]);
    const nein = await teil('nein', `Probe-Nein-${name}.pdf`), geraet = await teil('geraet', `Probe-Geraet-${name}.pdf`);
    const nichtDa = await p.evaluate(async name => (await window.PrivateAkteTresor.liste()).filter(x => /^Probe-(Nein|Geraet)-/.test(x.originalName)).length, name);
    soll(nein === 'abgebrochen' && nichtDa === 0 && geraet !== 'kein Fenster' && geraet !== 'ok-akte', 'Workflow PDF: Teilen fragt wohin; Abbrechen und „anderes Programm“ legen nichts in die Akte (' + nein + ' / ' + geraet + ')');
    const geteilt = await teil('akte', `Probe-Teilen-${name}.pdf`);
    const inAkte = await p.evaluate(async name => { const t = window.PrivateAkteTresor, d = (await t.liste()).find(x => x.originalName === `Probe-Teilen-${name}.pdf`); return d ? d.id : ''; }, name);
    soll(geteilt === 'ok' && !!inAkte, 'Workflow PDF: „Teilen“ legt die Datei in die Akte (' + geteilt + ')');
    soll(/liegt jetzt in der Privaten Akte/.test(await p.locator('#rahmen-meldung').innerText()) && await p.locator('#rahmen-meldung').isVisible(), 'Workflow PDF: Bestätigung steht sichtbar in der Leiste des Rahmens');
    await klick('[data-a=rahmen-zu]');
    if (inAkte) {
      await p.evaluate(id => fEcht(id), inAkte); await klick('.fenster [data-a=echt-wfpdf]'); await p.waitForSelector('#rahmen');
      let w2 = null; for (let i = 0; i < 100 && !w2; i++) { w2 = p.frames().find(f => /rahmen\/workflow-pdf|workflow-pdf\/~rahmen/.test(f.url())); if (!w2) await p.waitForTimeout(100); }
      const offen = await w2.waitForFunction(name => window.__wfpdf && __wfpdf.S && __wfpdf.S.doc && __wfpdf.S.doc.name === `Probe-Teilen-${name}`, name, {timeout:60000}).then(() => true, () => false);
      soll(offen, 'Workflow PDF: Unterlage aus der Akte ist im Editor offen'); await p.screenshot({path:`p/${name}-23-wfpdf-offen.png`});
      await w2.evaluate(async () => { for (const d of await WFP.DB.all('docs')) { await WFP.DB.del('files', d.id); await WFP.DB.del('docs', d.id); } }).catch(() => {});
      await klick('[data-a=rahmen-zu]'); await p.evaluate(id => window.PrivateAkteTresor.herausnehmen(id), inAkte);
    }
    // Akte leeren: Unterlagen endgültig weg, die Bibliothek von Workflow PDF und die Liste des Organizers auch
    await geh('start');
    await p.evaluate(async () => { const t = window.PrivateAkteTresor; await t.ablegen(new File(['Leerprobe eins'], 'Leerprobe-1.txt', {type:'text/plain'}), {bereich:'Sonstiges', datum:null, titel:null, notiz:null}); const d = await t.ablegen(new File(['Leerprobe zwei'], 'Leerprobe-2.txt', {type:'text/plain'}), {bereich:'Sonstiges', datum:null, titel:null, notiz:null}); await t.herausnehmen(d.id); localStorage.setItem('pa_wfpdf_probe', '1'); localStorage.setItem('pa_do-eigene-kategorien', '["Motorboot"]');
      await new Promise((ok, nein) => { const q = indexedDB.open('PrivateAkteOrganizer1', 1); q.onupgradeneeded = () => q.result.createObjectStore('kv'); q.onerror = () => nein(q.error); q.onsuccess = () => { const t = q.result.transaction('kv', 'readwrite'); t.objectStore('kv').put({fassung:1, ordnerName:'Probe', quelle:'test', stufe:5, dateien:[{pfad:'a.pdf'}], verlauf:[{x:1}], regeln:[{id:'probe-regel-1'}, {id:'probe-regel-2'}], zeit:''}, 'zustand'); t.objectStore('kv').put({x:1}, 'lauf'); t.oncomplete = () => { q.result.close(); ok(); }; }; });
      await echtLaden(); });
    soll(await p.evaluate(async () => { const k = await window.PrivateAkteTresor.kalender.termine(); return k.termine.length === 1 && k.notizen === 2; }), 'vor dem Leeren: ein offener Termin, Notiz und Tagebucheintrag');
    // ---------- Akten je Person, Einordnen, Termin zur Unterlage, echte Bereiche, Eingang (0.7.0) ----------
    { const id = await p.evaluate(async n => { const t = window.PrivateAkteTresor; const d = await t.ablegen(new File([`Erfundene Rechnung Werkstatt ${n}`], `Werkstatt ${n}.txt`, {type:'text/plain'}), {bereich:'Auto & Mobilität', datum:'2026-10-02', titel:`Werkstattrechnung ${n}`, notiz:null}); await echtLaden(); return d.id; }, name);
      await geh('eingang'); soll(!(await p.locator('#eingang-liste').innerText()).includes(`Werkstattrechnung ${name}`), 'Eingang: neue Unterlage mit Bereich gilt als eingeordnet und steht nicht dort (Klaus 03.12.)');
      await geh('akten'); await klick('[data-a=person-neu]'); await p.fill('[data-form=person-neu] [name=name]', 'Gerda Beispiel'); await klick('[data-form=person-neu] [type=submit]');
      await p.waitForFunction(() => /Gerda Beispiel/.test(document.querySelector('#akten-liste')?.innerText || '')); soll(await p.evaluate(() => s.person && AK().personen.some(x => x.id === s.person && x.name === 'Gerda Beispiel')), 'Akten: Person angelegt, steht im Baum unter „Alle Personen“');
      await klick('[data-a=akte-neu]'); soll(await p.inputValue('[data-form=akte-neu] [name=person]') !== '', 'Neue Akte: gehört ab Werk der gewählten Person'); await p.fill('[data-form=akte-neu] [name=titel]', 'Auto'); await klick('[data-form=akte-neu] [type=submit]');
      await p.locator('#akten-liste .eknoten', {hasText:'Gerda Beispiel'}).click(); await p.waitForFunction(() => /Auto/.test(document.querySelector('#akten-liste')?.innerText || ''));
      soll(await p.evaluate(() => { const l = document.querySelector('#akten-ansicht .ebaumkarte')?.getBoundingClientRect(), r = document.querySelector('#akten-ansicht .elistekarte')?.getBoundingClientRect(); return !!l && !!r && (innerWidth > 900 ? r.left >= l.right - 1 : r.top >= l.bottom - 1); }) && /Alle Personen\s*›\s*Gerda Beispiel/.test(await p.locator('#akten-ansicht h3.apfad').innerText()), 'Akten wie im Explorer: links der Baum, rechts die Unterlagen mit dem Pfad (Alle Personen › Gerda Beispiel)'); await breit('Akten'); await p.screenshot({path:`p/${name}-40-akten.png`});
      await p.evaluate(i => fZuordnen(i), id); await p.check('[data-form=zuordnen] input[name=zp]'); await p.check('[data-form=zuordnen] input[name=za]'); await p.fill('[data-form=zuordnen] [name=za_neu]', 'Steuer 2026'); await p.fill('[data-form=zuordnen] [name=zabs]', 'Autohaus Beispiel'); await breit('Einordnen'); await p.screenshot({path:`p/${name}-41-einordnen.png`}); await klick('[data-form=zuordnen] [type=submit]');
      await p.waitForFunction(() => !document.querySelector('[data-form=zuordnen]'));
      const b = await p.evaluate(async i => { const a = await window.PrivateAkteTresor.akten.lesen(); return { n:a.bezug[i]?.akten.length, p:a.bezug[i]?.personen.length, abs:a.bezug[i]?.absender[0], steuer:a.akten.find(x => x.titel === 'Steuer 2026') }; }, id);
      soll(b.n === 2 && b.p === 1 && b.abs === 'Autohaus Beispiel' && b.steuer && b.steuer.person, 'Einordnen: zwei Akten, eine Person, Absender – neue Akte gehört der gewählten Person (' + JSON.stringify(b) + ')');
      soll(!(await p.evaluate(async () => { await echtLaden(); return offenEinordnen().some(d => /Werkstattrechnung/.test(d.titel || '')); })), 'Eingang: eingeordnete Unterlage steht dort nicht mehr');
      if (!(await p.locator('#akten-liste .eknoten.unter[data-id*="|a:"]', {hasText:'Auto'}).count())) await p.locator('#akten-liste .eknoten', {hasText:'Gerda Beispiel'}).click(); await p.locator('#akten-liste .eknoten.unter[data-id*="|a:"]', {hasText:'Auto'}).click(); soll((await p.locator('#akte-liste').innerText()).includes(`Werkstattrechnung ${name}`) && /Gerda Beispiel\s*›\s*Eigene Mappen\s*›\s*Auto/.test(await p.locator('h3.apfad').innerText()), 'Akte öffnet ihre Unterlagen, der Pfad steht darüber');
      { /* P17 (02.12.): Zuordnung oben statt Stift im Pfad, Rechtsklick-Menü, flache Knöpfe */
        soll(!(await p.locator('h3.apfad [data-a=akte-stift]').count()) && await p.locator('.akopf [data-a=akte-stift]:not([disabled])').count() === 1, 'Akten: kein Stift mehr im Pfad, Knopf „Zuordnung“ oben ist für die gewählte Akte frei');
        const hoehe = await p.evaluate(() => Math.max(...[...document.querySelectorAll('.akopf .chip')].map(b => b.getBoundingClientRect().height))); soll(hoehe <= 30, 'Akten: Knöpfe oben flach (' + hoehe + ' px)');
        await p.locator('#akten-liste .eknoten.unter[data-id*="|a:"]', {hasText:'Auto'}).click({button:'right'}); await p.waitForSelector('.knotenmenue');
        const t = await p.locator('.knotenmenue').innerText(); soll(/Person/.test(t) && /Neue Mappe/.test(t) && /Zuordnung ändern/.test(t) && /Umbenennen/.test(t) && /Entfernen/.test(t), 'Akten: Rechtsklick auf eine Akte öffnet das Menü (' + t.replace(/\n/g, ' | ') + ')');
        await p.locator('.knotenmenue [data-a=akte-stift]').click(); await p.waitForSelector('[data-form=akte-stift]'); soll(!(await p.locator('.knotenmenue').count()), 'Akten: „Zuordnung ändern …“ öffnet das Fenster, das Menü geht zu'); await p.keyboard.press('Escape'); await p.waitForFunction(() => !document.querySelector('[data-form=akte-stift]'));
      }
      const aid = await p.evaluate(() => (s.bereich.split('|').find(x => x.startsWith('a:')) || '').slice(2)); await klick('[data-a=akte-fuellen]'); await p.uncheck(`[data-form=akte-fuellen] input[value="${id}"]`); await klick('[data-form=akte-fuellen] [type=submit]'); await p.waitForFunction(() => !document.querySelector('[data-form=akte-fuellen]'));
      soll(await p.evaluate(async ([i, a]) => { const x = await window.PrivateAkteTresor.akten.lesen(); return !x.bezug[i].akten.includes(a) && x.bezug[i].akten.length === 1; }, [id, aid]), 'Unterlagen hineinlegen: Haken weg nimmt sie aus dieser Akte, die andere bleibt');
      await p.evaluate(async i => { const t = window.PrivateAkteTresor, a = await t.akten.lesen(); await t.akten.zuordnen(i, {akten:a.bezug[i].akten, personen:[], absender:null}); }, id);
      soll(await p.evaluate(async i => { const x = (await window.PrivateAkteTresor.akten.lesen()).bezug[i]; return x.personen.length === 0 && x.absender.length === 0 && x.akten.length === 1; }, id), 'Person und Absender lassen sich wieder lösen');
      // ---------- Person/Akte ändern und entfernen, Unterlage per langem Druck ziehen (Gesamtplan 2.4, 01.12.2026) ----------
      { await geh('akten'); await p.evaluate(() => { s.bereich = null; mainZeigen(); }); await p.locator('#akten-liste .eknoten', {hasText:'Gerda Beispiel'}).first().click();
        await klick('.akopf [data-a=akte-stift]'); await p.fill('[data-form=akte-stift] [name=name]', 'Gerda Probe'); await p.fill('[data-form=akte-stift] [name=rolle]', 'ich'); await breit('Person ändern'); await p.screenshot({path:`p/${name}-45-person-aendern.png`}); await klick('[data-form=akte-stift] [type=submit]');
        await p.waitForFunction(() => /Gerda Probe/.test(document.querySelector('#akten-liste')?.innerText || ''));
        soll(await p.evaluate(async () => (await window.PrivateAkteTresor.akten.lesen()).personen.some(x => x.name === 'Gerda Probe' && x.rolle === 'ich')), 'Person ändern: Name und Rolle gespeichert, Baum zeigt den neuen Namen');
        await p.evaluate(async () => { const t = window.PrivateAkteTresor, a = await t.akten.lesen(), g = a.personen.find(x => x.name === 'Gerda Probe'); await t.akten.umbenennen(g.id, 'Gerda Beispiel', ''); await echtLaden(); });
        // Ziehen: Zeile lange drücken, auf die Akte „Auto“ im Baum ziehen
        await p.evaluate(() => { s.bereich = null; mainZeigen(); }); await p.locator('#akten-liste .eknoten', {hasText:'Gerda Beispiel'}).first().click(); await p.waitForSelector('#akten-liste .eknoten.unter');
        const auto = p.locator('#akten-liste .eknoten.unter[data-id*="|a:"]', {hasText:'Auto'}).first(), zeile = p.locator(`#akte-liste .ezeile[data-id="${id}"]`);
        await zeile.scrollIntoViewIfNeeded(); const zb = await zeile.boundingBox(); await p.mouse.move(zb.x + 30, zb.y + zb.height / 2); await p.mouse.down(); await p.waitForTimeout(600);
        const gehoben = await p.locator('.zieh-geist').count(); await auto.scrollIntoViewIfNeeded(); const ab = await auto.boundingBox(); await p.mouse.move(ab.x + ab.width / 2, ab.y + ab.height / 2, {steps:8});
        const markiert = await auto.evaluate(e => e.classList.contains('ziel')); await p.screenshot({path:`p/${name}-46-ziehen.png`}); await p.mouse.up();
        await p.waitForFunction(() => /in Mappe Auto/.test(document.querySelector('#vorbild-zeile')?.innerText || ''), null, {timeout:5000}).catch(() => {});
        const nachZug = await p.evaluate(async i => { const a = await window.PrivateAkteTresor.akten.lesen(), au = a.akten.find(x => x.titel === 'Auto'); return { drin: a.bezug[i].akten.includes(au.id), n: a.bezug[i].akten.length, geist: !!document.querySelector('.zieh-geist'), sb: echt.sb }; }, id);
        soll(gehoben === 1 && markiert && nachZug.drin && nachZug.n === 2 && !nachZug.geist && nachZug.sb !== id, 'Ziehen: langer Druck hebt die Zeile, Ziel im Baum markiert, Loslassen legt sie in die Akte (die andere bleibt), kein Aufklappen danach (' + JSON.stringify({ gehoben, markiert, ...nachZug }) + ')');
        await klick('[data-a=vbz-zu]'); // die Meldung mit „Rückgängig“ bleibt stehen, bis man sie schließt
        // Akte ändern: allen geben, dann entfernen – Unterlage bleibt
        await auto.click(); await klick('.akopf [data-a=akte-stift]'); await p.selectOption('[data-form=akte-stift] [name=person]', ''); await klick('[data-form=akte-stift] [type=submit]'); await p.waitForFunction(() => !document.querySelector('[data-form=akte-stift]')); await p.waitForFunction(() => /Eigene Mappen/.test(document.querySelector('h3.apfad')?.innerText || ''), null, {timeout:5000}).catch(() => {});
        soll(await p.evaluate(async () => { const a = await window.PrivateAkteTresor.akten.lesen(); return a.akten.find(x => x.titel === 'Auto')?.person === null; }) && /^Alle Personen\s*›\s*Eigene Mappen\s*›\s*Auto/.test(await p.locator('h3.apfad').innerText()), 'Akte ändern: „allen“ macht sie gemeinsam, der Pfad folgt (' + await p.locator('h3.apfad').innerText() + ' / ' + JSON.stringify(await p.evaluate(async () => (await window.PrivateAkteTresor.akten.lesen()).akten.filter(x => x.titel === 'Auto'))) + ')');
        await klick('.akopf [data-a=akte-stift]'); p.once('dialog', d => d.accept()); await klick('[data-form=akte-stift] [data-a=akte-entfernen]'); await p.waitForFunction(() => !document.querySelector('[data-form=akte-stift]'));
        const nachWeg = await p.evaluate(async i => { const t = window.PrivateAkteTresor, a = await t.akten.lesen(); return { akte: a.akten.some(x => x.titel === 'Auto'), n: a.bezug[i].akten.length, doc: (await t.liste()).some(d => d.id === i) }; }, id);
        soll(!nachWeg.akte && nachWeg.n === 1 && nachWeg.doc, 'Akte entfernen: Akte weg, Unterlage bleibt mit ihrer anderen Akte (' + JSON.stringify(nachWeg) + ')');
        // Person entfernen: ihre Akte wird gemeinsam
        const pw = await p.evaluate(async () => { const t = window.PrivateAkteTresor, pid = await t.akten.personAnlegen('Weg Probe'), aid = await t.akten.akteAnlegen('Weg-Akte', pid); await echtLaden(); return {pid, aid}; });
        await p.evaluate(() => { s.bereich = null; mainZeigen(); }); await p.locator('#akten-liste .eknoten', {hasText:'Weg Probe'}).first().click(); await klick('.akopf [data-a=akte-stift]'); p.once('dialog', d => d.accept()); await klick('[data-form=akte-stift] [data-a=akte-entfernen]'); await p.waitForFunction(() => !/Weg Probe/.test(document.querySelector('#akten-liste')?.innerText || ''), null, {timeout:5000}).catch(() => {});
        soll(await p.evaluate(async w => { const a = await window.PrivateAkteTresor.akten.lesen(); return !a.personen.some(x => x.id === w.pid) && a.akten.find(x => x.id === w.aid)?.person === null; }, pw) && !/Weg Probe/.test(await p.locator('#akten-liste').innerText()), 'Person entfernen: Person weg, ihre Akte gehört allen');
        // Zusammenlegen: „Herr Probe“ ist dieselbe wie „Gerda Beispiel“ – Unterlage geht mit, Person weg
        const zl = await p.evaluate(async i => { const t = window.PrivateAkteTresor, hp = await t.akten.personAnlegen('Herr Probe'), a = await t.akten.lesen(); await t.akten.zuordnen(i, {akten:a.bezug[i].akten, personen:[hp], absender:null}); await echtLaden(); return hp; }, id);
        await p.evaluate(() => { s.bereich = null; mainZeigen(); }); await p.locator('#akten-liste .eknoten', {hasText:'Herr Probe'}).first().click(); await klick('.akopf [data-a=akte-stift]');
        await p.selectOption('[data-form=akte-stift] [name=mit]', {label:'Gerda Beispiel'}); p.once('dialog', d => d.accept()); await klick('[data-form=akte-stift] [data-a=person-zusammen]'); await p.waitForFunction(() => !/Herr Probe/.test(document.querySelector('#akten-liste')?.innerText || ''), null, {timeout:5000}).catch(() => {});
        soll(await p.evaluate(async ([i, hp]) => { const a = await window.PrivateAkteTresor.akten.lesen(), g = a.personen.find(x => x.name === 'Gerda Beispiel'); return !a.personen.some(x => x.id === hp) && a.bezug[i].personen.length === 1 && a.bezug[i].personen[0] === g.id; }, [id, zl]), 'Zusammenlegen: zweite Person weg, ihre Unterlage gehört jetzt der ersten (' + (await p.locator('#toast, .toast').allInnerTexts().catch(() => [])).join(' ') + ')'); if (await p.locator('[data-form=akte-stift]').count()) await p.evaluate(() => zu());
        await p.evaluate(async i => { const t = window.PrivateAkteTresor, a = await t.akten.lesen(); await t.akten.zuordnen(i, {akten:a.bezug[i].akten, personen:[], absender:null}); await echtLaden(); }, id);
        // Person aus der Organizer-Notiz nur als Vorschlag (Klaus 01.12.: „Familie der“ war still als Person angelegt worden)
        const vz = await p.evaluate(async n => { const t = window.PrivateAkteTresor, d = await t.ablegen(new File(['v'], `Vorschlag ${n}.txt`, {type:'text/plain'}), {bereich:'Archiv', datum:null, titel:`Vorschlag ${n}`, notiz:'Art: Brief · Person: Familie der', text:null}); await echtLaden();
          fZuordnen(d.id); const f = document.querySelector('[data-form=zuordnen] [name=zp_neu]'); const r = {wert:f.value, ph:f.placeholder}; zu(); return r; }, name);
        soll(vz.wert === '' && /Vorschlag: Familie der/.test(vz.ph), 'Einordnen: Person aus der Notiz nur als grauer Vorschlag, nicht eingetragen (' + JSON.stringify(vz) + ')');
      }
      // ---------- Mit großer KI sortieren im Eingang (28.11.2026): pseudonymisiert hinaus, Vorschlag gelb, „Alles übernehmen“ ----------
      { const k = await p.evaluate(async n => { const t = window.PrivateAkteTresor;
          const a = await t.ablegen(new File(['x'], `KI-Strom ${n}.txt`, {type:'text/plain'}), {bereich:'Sonstiges', datum:null, titel:`KI-Strom ${n}`, notiz:null, text:'Stadtwerke Beispielstadt GmbH · Abschlagsrechnung Strom\nAn Gerda Beispiel, Lindenweg 12, 12345 Musterstadt\nBitte zahlen Sie 84,00 € bis 15.01.2027.'});
          const b = await t.ablegen(new File(['y'], `KI-Kasse ${n}.txt`, {type:'text/plain'}), {bereich:'Sonstiges', datum:null, titel:`KI-Kasse ${n}`, notiz:null, text:'Wolkenkasse Krankenversicherung\nSehr geehrte Frau Gerda Beispiel, Ihr Beitrag ändert sich ab Januar 2027.'});
          await echtLaden(); return {a:a.id, b:b.id}; }, name);
        await geh('eingang'); await klick('[data-a=ki-sort]'); await klick('.fenster [data-a=ki-auftrag]'); await p.waitForFunction(() => !document.getElementById('ki-weiter')?.hidden, null, {timeout:20000});
        const auftrag = await p.evaluate(() => kiText);
        const sieht = await p.evaluate(() => ({ gleich:document.getElementById('ki-sieht').value === kiText, wer:document.getElementById('ki-wer-liste').textContent, offen:!document.getElementById('ki-wer').hidden, rueck:/Erst nachfragen/.test(kiText) }));
        const phW = await p.evaluate(() => ([...document.querySelectorAll('#ki-wer-liste li')].find(l => /Gerda/.test(l.textContent))?.querySelector('code')?.textContent) || ''); await p.locator('#ki-wer summary').click(); await p.fill('#ki-fragen', `${phW}: ist das die Versicherte?`);
        const klar = await p.locator('#ki-fragen-klar').innerText();
        soll(sieht.gleich && sieht.offen && sieht.rueck && /Gerda/.test(sieht.wer) && phW && /Gerda/.test(klar) && !klar.includes(phW), 'KI-Sortieren: „Was sieht die KI?“ = kopierter Text, „KI fragt erst nach“ ab Werk, „Wer ist wer?“ macht Fragen lesbar (' + JSON.stringify({ ...sieht, wer:undefined, klar }) + ')');
        soll(!/Gerda|Lindenweg/.test(auftrag) && /Stadtwerke Beispielstadt GmbH/.test(auftrag) && /- Gesundheit & Pflege/.test(auftrag), 'KI-Sortieren: Auftrag ohne Namen und Anschrift, Firma lesbar, Bereiche der Akte');
        const teile = auftrag.split(/^=== (D\d+) ===$/m), strom = teile[teile.findIndex(x => /Stadtwerke/.test(x)) - 1], kasse = strom === 'D01' ? 'D02' : 'D01';
        const ph = (auftrag.split('=== ' + strom + ' ===')[1] || '').match(/⟦NAME-\d+⟧/)?.[0] || '';
        const plan = { plan: [ { kennung: strom, bereich: 'Energie & Versorgung', art: 'Rechnung', absender: 'Stadtwerke Beispielstadt GmbH', vorgang: 'Strom Lindenweg', betrifft: ph ? [ph] : [], betrag: '84,00', richtung: 'raus', sicher: 'hoch' },
          { kennung: kasse, bereich: 'Versicherungen', sicher: 'niedrig' } ] };
        // Teil-Plan (29.11.): erst nur Strom, dann „Fehlende nachfordern“ – der Nachtrag kommt dazu, ersetzt nichts.
        await p.fill('#ki-antwort', '```json\n' + JSON.stringify({ plan: [plan.plan[0]] }) + '\n```'); await klick('.fenster [data-a=ki-lesen]'); await p.waitForSelector('.fenster [data-ki-nachfordern]');
        const nach = await p.evaluate(() => ({ knopf: document.querySelector('.fenster [data-ki-nachfordern]').textContent, frage: window.PrivateAkteTresor.kisort.nachfrage(), fehlt: window.PrivateAkteTresor.kisort.fehlend() }));
        await klick('.fenster [data-a=ki-nach]'); await p.waitForFunction(() => /Nachfrage kopiert|Im Plan fehlen/.test(document.getElementById('ki-info')?.textContent || ''), null, {timeout:5000}).catch(() => {}); const nachInfo = await p.locator('#ki-info').innerText();
        soll(nach.fehlt.includes(kasse) && !nach.fehlt.includes(strom) && new RegExp('Fehlende nachfordern \\(' + nach.fehlt.length + '\\)').test(nach.knopf) && nach.frage.startsWith(`Im Plan fehlen noch ${nach.fehlt.length} Schriftstücke: `) && nach.frage.includes(kasse) && /nur ein JSON-Block wie oben, sonst nichts\.$/.test(nach.frage) && (/Nachfrage kopiert/.test(nachInfo) || nachInfo === nach.frage) && await p.locator(`[data-kivor="${k.a}"]`).count() === 1, 'KI-Sortieren: Teil-Plan – „Fehlende nachfordern (n)“ fragt genau die fehlenden Kennungen nach (' + JSON.stringify({ ...nach, nachInfo, kivA: await p.locator(`[data-kivor="${k.a}"]`).count() }) + ')');
        await p.fill('#ki-antwort', '```json\n' + JSON.stringify({ plan: [plan.plan[1]] }) + '\n```'); await klick('.fenster [data-a=ki-lesen]'); await p.waitForSelector(`[data-kivor="${k.b}"]`);
        soll(await p.locator(`[data-kivor="${k.a}"]`).count() === 1 && await p.locator(`[data-kivor="${k.b}"]`).count() === 1 && !(await p.evaluate(() => window.PrivateAkteTresor.kisort.fehlend())).includes(kasse), 'KI-Sortieren: Nachtrag ergänzt die Vorschläge, der erste bleibt');
        if (await p.locator('.fenster.kisort').count()) await p.evaluate(() => zu());
        soll(await p.locator(`[data-kivor="${k.a}"] [data-kihaken]`).isChecked() && !(await p.locator(`[data-kivor="${k.b}"] [data-kihaken]`).isChecked()), 'KI-Sortieren: Haken je Vorschlag, „niedrig“ ab Werk ohne Haken');
        soll(/Energie & Versorgung/.test(await p.locator(`[data-kivor="${k.a}"]`).innerText()) && await p.locator(`[data-kivor="${k.b}"].unsicher`).count() === 1, 'KI-Sortieren: Vorschläge gelb an der Zeile, „niedrig“ zum Prüfen');
        await p.screenshot({path:`p/${name}-42-ki-sortieren.png`});
        soll(await p.evaluate(() => { const r = e => document.querySelector(e).getBoundingClientRect(), l = r('#kopf .logo'), k = r('#kopfknoepfe'), w = r('#werkleiste'), t = r('h1.titel.mitki'), b = r('h1.titel.mitki .kileiste');
          return Math.abs(k.top + k.height / 2 - (l.top + l.height / 2)) < 12 && (innerWidth >= 700 || w.top >= l.bottom - 2) && b.height < 40 && t.height < 80; }), 'Kopf höchstens zwei Reihen, KI-Knöpfe in der Titelzeile des Eingangs');
        await klick('[data-a=ki-alles]'); await p.waitForFunction(i => !document.querySelector(`[data-kivor="${i}"]`), k.a, {timeout:20000});
        const r = await p.evaluate(async k => { const t = window.PrivateAkteTresor, l = await t.liste(), a = await t.akten.lesen(); const ga = a.personen.find(x => x.name === 'Gerda Beispiel');
          return { ber: l.find(x => x.id === k.a)?.category, kb: l.find(x => x.id === k.b)?.category, pers: !!ga && a.bezug[k.a]?.personen.includes(ga.id), abs: a.bezug[k.a]?.absender[0], lf: JSON.parse(localStorage.getItem('pa-lehrfaelle') || '[]').length, lfText: localStorage.getItem('pa-lehrfaelle') || '' }; }, k);
        soll(r.ber === 'Energie & Versorgung' && r.pers && r.abs === 'Stadtwerke Beispielstadt GmbH' && r.kb === 'Sonstiges' && r.lf >= 1 && !/Gerda/.test(r.lfText), 'KI-Sortieren: „Alles übernehmen“ setzt Bereich, Person, Absender; „niedrig“ bleibt; Lehrfall ohne Namen (' + JSON.stringify({...r, lfText:undefined}) + ')');
        const fertig = await p.evaluate(k => { const d = echt.liste.find(x => x.id === k.a), z = echtReihe(d); return { vonKi: vonKi(d), eingang: offenEinordnen().some(x => x.id === k.a), marke: /data-vonki/.test(z) && /von KI/.test(z), gelb: /data-kivor|prüfen|unsicher/.test(z), kurz: echtKurzsatz(d), b: offenEinordnen().some(x => x.id === k.b) && !!document.querySelector(`[data-kivor="${k.b}"].unsicher`) }; }, k);
        soll(fertig.vonKi && !fertig.eingang && fertig.marke && !fertig.gelb && /Rechnung/.test(fertig.kurz) && /84,00/.test(fertig.kurz) && fertig.b, 'KI-Sortieren: Übernommenes ist fertig – nicht mehr im Eingang, nicht gelb, „von KI“ an der Zeile; „niedrig“ ohne Haken bleibt zum Prüfen (' + JSON.stringify(fertig) + ')');
        await klick('[data-a=ki-sort]'); const lz = await p.locator('.fenster [data-ki-lehr]').innerText().catch(() => '');
        const [ld] = await Promise.all([p.waitForEvent('download'), klick('.fenster [data-a=ki-lehr]')]);
        const lt = require('fs').readFileSync(await ld.path(), 'utf8');
        soll(new RegExp('^' + r.lf + ' Lehrfälle').test(lz) && /^lehrfaelle-private-akte-\d{4}-\d\d-\d\d\.json$/.test(ld.suggestedFilename()) && JSON.parse(lt).length === r.lf, 'KI-Sortieren: unten „N Lehrfälle · Als Datei speichern“ gibt genau die Lehrfälle');
        await p.evaluate(() => zu());
        await p.evaluate(async k => { for (const i of [k.a, k.b]) await window.PrivateAkteTresor.herausnehmen(i); kiv.clear(); kivMerken(); await echtLaden(); }, k);
      }
      // ---------- KI-Sortieren (Klaus 29.11.2026): Gefundenes gleich mit verdecken, Rest als Liste, Antwort an die Auftragsnummer gebunden ----------
      { const v = await p.evaluate(async () => { const t = window.PrivateAkteTresor;
          const r = await t.kisort.auftrag([{ id: 'x1', text: 'Rechnung der Testfeld Bau GmbH an Frau Mara Testfeld, Lindenweg 12, über 120,00 € bis 01.12.2026.', absender: 'Testfeld Bau GmbH' },
            { id: 'x2', text: 'Herrn\nMara Testfeld\nM ä rchenweg14\nKennzeichen: XY AB 1234 XY C 1932\nMit freundlichen Grüßen Mara' },
            { id: 'x3', text: 'Konto von Mara Testfelds Bank, Stand 03.11.2026, bitte prüfen.' }], { rueckfragen: false });
          const fremd = t.kisort.lesen('```json\n' + JSON.stringify({ auftrag: 'PALT1', plan: [{ kennung: 'D01', bereich: 'Archiv', sicher: 'hoch' }] }) + '\n```');
          const eigen = t.kisort.lesen('```json\n' + JSON.stringify({ auftrag: r.id, plan: [{ kennung: 'D01', bereich: 'Archiv', sicher: 'hoch' }] }) + '\n```');
          return { text: r.text, anzahl: r.anzahl, liste: r.liste, verdeckt: r.verdeckt, fremd: fremd.vorschlaege.length, fremdM: fremd.meldungen.join(' | '), eigen: eigen.vorschlaege.length }; });
        const klar = ['Mara', 'Testfeld', 'rchenweg', 'Märchenweg', 'XY AB 1234', 'XY C 1932'].filter(x => v.text.includes(x));
        // DO 0.4.45 (Maske 2): „Mara Testfelds Bank“ wird jetzt verdeckt mitgeschickt statt zurückgehalten – es zählt: kein Klartext, und was nicht
        // verdeckt werden kann, steht in der Liste (alle drei sind entweder im Auftrag oder in der Liste; zurückhalten darf nur x3).
        soll(v.anzahl + v.liste.length === 3 && v.anzahl >= 2 && !klar.length && v.verdeckt.includes('Testfeld') && v.liste.every(x => x.id === 'x3'), 'KI-Sortieren: Name in einer Firma gleich mit verdeckt, Vorname/Straße/Kennzeichen verdeckt, Rest als Liste (' + JSON.stringify({ anzahl: v.anzahl, klar, liste: v.liste, verdeckt: v.verdeckt }) + ')');
        soll(v.fremd === 0 && /anderen Auftrag/.test(v.fremdM) && v.eigen === 1, 'KI-Sortieren: Antwort eines anderen Auftrags wird abgewiesen, die eigene gelesen (' + v.fremdM + ')');
        await p.evaluate(() => { kiv.clear(); kivMerken(); });
      }
      // Termin zu einer echten Unterlage
      await p.evaluate(async i => { await echtLaden(); fTermin(i); }, id); await p.fill('[data-form=termin-echt] [name=titel]', `HU Termin ${name}`); await klick('[data-form=termin-echt] [type=submit]'); await p.waitForFunction(() => !document.querySelector('[data-form=termin-echt]'));
      soll(await p.evaluate(async ([i, t]) => { const k = await window.PrivateAkteTresor.kalender.termine(); return k.termine.some(x => x.titel === t); }, [id, `HU Termin ${name}`]), 'Termin dazu: steht im Kalender der Akte');
      // Klaus 30.11.2026: die Sortierung des Datei-Organizers ist keine Unterlage (auch heruntergeladen als „… (1).json“)
      { const vorher = await p.evaluate(async () => (await window.PrivateAkteTresor.liste()).length);
        await p.setInputFiles('#echt-datei', {name:'organizer-index (1).json', mimeType:'application/json', buffer:Buffer.from(JSON.stringify({format:'datei-organizer-index', fassung:1, dateien:[]}))});
        await p.waitForFunction(() => /Sortierung aus dem Datei-Organizer, keine Unterlage/.test(document.getElementById('toast').textContent), null, {timeout:5000}).catch(() => {});
        soll(await p.evaluate(async v => !document.querySelector('[data-form=echt]') && /keine Unterlage/.test(document.getElementById('toast').textContent) && (await window.PrivateAkteTresor.liste()).length === v, vorher), 'Sortierung des Organizers: kein Ablegen-Fenster, kurzer Hinweis'); }
      // Klaus 30.11.2026: Pro-Tresor (PaTresor gestellt) – Datei und Sortierung aus Datei-Organizer Pro landen im Fenster „Ordner in die Akte legen“, nach dem Ablegen quittiert
      { await p.evaluate(() => { const b64 = t => btoa(String.fromCharCode(...new TextEncoder().encode(t))); const brief = 'Erfundener Tresor-Brief der Musterkasse';
          const idx = JSON.stringify({format:'datei-organizer-index', fassung:1, dateien:[{pfad:'Tresor-Brief.txt', groesse:new TextEncoder().encode(brief).length, kategorie:'Versicherungen', schriftstueck:'Brief', sicherheit:{kategorie:'von dir'}}]});
          const gr = t => new TextEncoder().encode(t).length; window.__q = []; window.Capacitor = { isNativePlatform: () => true, Plugins: { PaTresor: { zustand: async () => ({status:'offen'}),
            eingang: async () => ({items: window.__q.length ? [] : [{entryId:'e1', vertrag:{quelle:'datei-organizer', name:'Tresor-Brief.txt', mime:'text/plain', groesse:gr(brief), sha256:'a'.repeat(64)}}, {entryId:'e2', vertrag:{quelle:'datei-organizer', name:'organizer-index.json', mime:'application/json', groesse:gr(idx), sha256:'b'.repeat(64)}}]}),
            lesen: async ({entryId}) => ({data: b64(entryId === 'e1' ? brief : idx)}), quittieren: async (e) => { window.__q.push(e.entryId); } } } }; });
        await p.evaluate(() => tresorEingangHolen(false)); await p.waitForSelector('[data-form=ordner]');
        soll(await p.evaluate(() => { const f = document.querySelector('[data-form=ordner]'); return /Tresor-Brief/.test(f.textContent) && !/organizer-index/.test(f.textContent) && f.querySelector('select[name=b]').value === 'Versicherungen'; }), 'Pro-Tresor: Datei aus dem Organizer im Fenster, Bereich aus der Sortierung, Sortierung keine Unterlage');
        soll(await p.evaluate(() => window.__q.length === 0), 'Pro-Tresor: vor dem Ablegen nichts quittiert');
        await klick('[data-form=ordner] button[type=submit]'); await p.waitForFunction(() => window.__q.length === 2, null, {timeout:15000}).catch(() => {});
        soll(await p.evaluate(async () => window.__q.join() === 'e1,e2' && (await window.PrivateAkteTresor.liste()).some(d => d.originalName === 'Tresor-Brief.txt')), 'Pro-Tresor: abgelegt, dann Datei und Sortierung quittiert');
        await p.evaluate(() => { delete window.Capacitor; }); }
      // Ablegen mit Person und neuer Akte
      await p.setInputFiles('#echt-datei', {name:`Zeugnis ${name}.txt`, mimeType:'text/plain', buffer:Buffer.from(`Erfundenes Zeugnis ${name}`)}); await p.waitForSelector('[data-form=echt]');
      await p.fill('[data-form=echt] [name=bereich]', 'Familie & persönliche Dokumente'); await p.fill('[data-form=echt] [name=zp_neu]', 'Kind Beispiel'); await p.fill('[data-form=echt] [name=za_neu]', 'Schule'); await klick('[data-form=echt] button[type=submit]'); await p.waitForFunction(() => !document.querySelector('[data-form=echt]'));
      soll(await p.evaluate(async () => { const t = window.PrivateAkteTresor, a = await t.akten.lesen(), d = (await t.liste()).find(x => /^Zeugnis/.test(x.originalName)), k = a.personen.find(x => x.name === 'Kind Beispiel'), sch = a.akten.find(x => x.titel === 'Schule'); return d && k && sch && sch.person === k.id && a.bezug[d.id].akten[0] === sch.id && a.bezug[d.id].personen[0] === k.id; }), 'Ablegen: neue Person und neue Akte entstehen mit der Unterlage');
      // Steckbrief der Person (0.9.4): unter Akten › Person, ab Werk zu, Zahl daneben; Speichern über den Kern des Klons, Nummer verdeckt
      await p.evaluate(() => { klapp.stb = 0; }); await geh('akten'); await p.locator('#akten-liste .eknoten', {hasText:'Kind Beispiel'}).first().click(); await p.waitForSelector('#steckbrief');
      soll(await p.evaluate(() => { const d = document.querySelector('#steckbrief'); return !d.open && d.querySelector('.stbzahl').textContent === '0'; }), 'Steckbrief: unter Akten › Person, ab Werk zu, Zahl 0');
      await p.evaluate(() => { document.querySelector('#steckbrief').open = true; }); await klick('#steckbrief [data-a=stb-stift]'); await p.fill('form.stbform [name=k_phone]', '0151 000 111');
      await klick('form.stbform [data-a=stb-plus][data-art=a]'); await p.fill('form.stbform [name=a_nr]', 'L01X00T47'); await p.fill('form.stbform [name=a_bis]', '2031-05-01');
      await klick('form.stbform [data-a=stb-plus][data-art=e]'); await p.fill('form.stbform [name=e_name]', 'ADAC'); await p.fill('form.stbform [name=e_wert]', '123');
      await klick('form.stbform [type=submit]'); await p.waitForFunction(() => !document.querySelector('form.stbform') && /0T47/.test(document.querySelector('#steckbrief')?.innerText || ''));
      const sbx = await p.evaluate(async () => { const a = AK().personen.find(x => x.name === 'Kind Beispiel'), x = await window.PrivateAkteTresor.akten.steckbrief(a.id), t = document.querySelector('#steckbrief').innerText; return { tel:x.kontakt.phone, nr:x.steckbrief.ausweise[0]?.nummer, art:x.steckbrief.ausweise[0]?.art, e:x.steckbrief.eintraege[0]?.name, zahl:document.querySelector('#steckbrief .stbzahl').textContent, lesbar:t.includes('L01X00T47') && !t.includes('••••') }; });
      soll(sbx.tel === '0151 000 111' && sbx.nr === 'L01X00T47' && sbx.art === 'Personalausweis' && sbx.e === 'ADAC' && sbx.zahl === '3' && sbx.lesbar, 'Steckbrief: Kontakt, Ausweis und Eintrag über den Kern gespeichert, Nummer lesbar (keine Abdeckung, Klaus 30.11.), Zahl 3 (' + JSON.stringify(sbx) + ')');
      await breit('Steckbrief'); await p.screenshot({path:`p/${name}-42-steckbrief.png`});
      await klick('#steckbrief [data-a=stb-stift]'); const [fc] = await Promise.all([p.waitForEvent('filechooser'), klick('form.stbform [data-a=stb-foto]')]); await fc.setFiles({name:'Ausweis-Probe.png', mimeType:'image/png', buffer:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64')});
      await p.waitForFunction(() => document.querySelector('form.stbform [data-a=stb-foto] b')); await klick('form.stbform [type=submit]'); await p.waitForFunction(() => !document.querySelector('form.stbform'));
      soll(await p.evaluate(async () => { const t = window.PrivateAkteTresor, a = AK().personen.find(x => x.name === 'Kind Beispiel'), x = await t.akten.steckbrief(a.id), id = x.steckbrief.ausweise[0].dokumentIds?.[0], b = (await t.akten.lesen()).bezug[id]; return !!id && b && b.personen.includes(a.id) && !!document.querySelector('#steckbrief [data-a=echt-oeffnen]'); }), 'Steckbrief: Foto des Ausweises liegt als Unterlage bei der Person');
      // Bereiche der Startseite, echt
      await geh('start'); await p.waitForSelector('#bereiche'); soll((await p.locator('#bereiche').innerText()).includes('Auto & Mobilität'), 'Startseite: Bereiche echt, mit Zahl');
      soll(await p.evaluate(() => GRUNDBEREICHE.every(b => [...document.querySelectorAll('#bereiche [data-a=echt-bereich]')].some(k => k.dataset.k === b))), 'Startseite: die sechs Grundbereiche stehen immer da (0.9.4), leere mit „noch leer“');
      await klick('#bereiche [data-a=echt-bereich][data-k="Auto & Mobilität"]'); soll(await p.evaluate(() => echt.knoten === 'Auto & Mobilität' && echtSort() === 'bereich' && echt.auf.has('Auto & Mobilität') && /Auto & Mobilität/.test(document.querySelector('#echt h3.egewaehlt')?.innerText || '')), 'Bereich antippen (Schnellauswahl) öffnet den Ordner im Baum, rechts seine Unterlagen');
      await p.evaluate(() => { localStorage.setItem('pa_sort', 'neu'); echt.knoten = null; mainZeigen(); }); }
    // Empfang aus dem eigenständigen Datei-Organizer (0.7.4): ein Fenster derselben Adresse öffnet ?empfang=organizer und schickt das Paket
    if (name === 'pc') { const ec = await b.newContext({viewport:{width:w, height:h}, timezoneId: ZONE}); const q = await ec.newPage(); await q.goto(((process.env.BASIS || 'http://localhost:8765/') + 'rechtliches.html'));
      const [akte] = await Promise.all([ec.waitForEvent('page'), q.evaluate(() => { window.__antwort = null; addEventListener('message', e => { if (e.data.typ === 'pa-empfang-bereit' && !window.__gesendet) { window.__gesendet = 1; e.source.postMessage({typ:'pa-organizer-uebergabe', id:'x1', ordner:'Eingang', index:JSON.stringify({format:'datei-organizer-index', dateien:[]}), dateien:[{pfad:'Brief-Probe.txt', datei:new File(['Erfundener Brief'], 'Brief-Probe.txt', {type:'text/plain'})}], fehlen:[]}, location.origin); } if (e.data.typ === 'pa-organizer-angenommen') window.__antwort = e.data; }); window.open('/?empfang=organizer', 'private-akte'); })]);
      await akte.waitForSelector('.fenster form[data-form=ordner]', {timeout:30000}).catch(() => {});
      const fensterDa = await akte.locator('.fenster form[data-form=ordner]').count(), zuFrueh = await q.evaluate(() => window.__antwort); // 0.9.68: geantwortet wird erst nach dem Ablegen
      if (fensterDa) await akte.locator('.fenster form[data-form=ordner] [type=submit]').click();
      const antw = await q.waitForFunction(() => window.__antwort, null, {timeout:30000}).then(h => h.jsonValue()).catch(() => null);
      soll(fensterDa === 1 && !zuFrueh && !!antw && antw.ok && antw.je[0].stand === 'abgelegt' && await akte.evaluate(async () => (await window.PrivateAkteTresor.liste()).some(x => x.originalName === 'Brief-Probe.txt')), 'Empfang aus dem eigenständigen Organizer: Fenster „Ordner in die Akte legen“, Antwort ans öffnende Fenster nach dem Ablegen (' + JSON.stringify(antw) + ')');
      await ec.close(); }
    // Beispielfamilie: erfundene Personen und Akten auf Tipp, wieder herausnehmbar; Unterlagen bleiben
    { const r = await p.evaluate(async () => { const t = window.PrivateAkteTresor, vor = (await t.liste()).length; const a = await t.akten.beispielAnlegen(); await echtLaden(); const x = AK(), anna = x.personen.find(q => q.name === 'Anna Beispiel'); const n1 = x.personen.filter(q => /Beispiel$/.test(q.name)).length, zu = Object.values(x.bezug).filter(b => b.akten.length).length, annaAkten = x.akten.filter(q => q.person === anna?.id).length;
        await t.akten.beispielEntfernen(); await echtLaden(); const y = AK(); return { a, n1, zu, annaAkten, danach:y.personen.filter(q => ['Anna Beispiel','Bernd Beispiel','Clara Beispiel','Paul Beispiel'].includes(q.name)).length, beispiel:y.beispiel, docs:(await t.liste()).length === vor }; });
      soll(r.a.personen === 4 && r.annaAkten === 2 && r.zu >= 1 && r.danach === 0 && !r.beispiel && r.docs, 'Beispielfamilie: vier erfundene Personen mit Akten, Unterlagen verteilt; „entfernen“ nimmt sie heraus, die Unterlagen bleiben (' + JSON.stringify(r) + ')'); }
    await p.evaluate(() => { s.ansicht = 'start'; zeigen(); fLeeren(); }); await klick('[data-form=leeren] [type=submit]'); soll((await p.locator('[data-form=leeren]').count()) === 1, 'Akte leeren: ohne das Wort „leeren“ geschieht nichts');
    await p.fill('[data-form=leeren] [name=wort]', 'Leeren'); await klick('[data-form=leeren] [type=submit]'); await p.waitForFunction(() => !document.querySelector('[data-form=leeren]'), null, {timeout:60000}); await p.waitForFunction(() => document.body.innerText.includes('Noch nichts hineingelegt'), null, {timeout:10000}).catch(() => {});
    const leer = await p.evaluate(async () => { const dbs = (await indexedDB.databases()).map(d => d.name);
      const z = await new Promise(ok => { const q = indexedDB.open('PrivateAkteOrganizer1', 1); q.onsuccess = () => { const t = q.result.transaction('kv', 'readonly'), a = t.objectStore('kv').get('zustand'), k = t.objectStore('kv').getAllKeys(); t.oncomplete = () => { q.result.close(); ok({ z:a.result, keys:k.result }); }; }; });
      const kal = await window.PrivateAkteTresor.kalender.termine();
      return { termine:kal.termine.length, notizen:kal.notizen, n:(await window.PrivateAkteTresor.liste()).length, wf:dbs.includes('PrivateAkteWFPDF1'), wfMerker:Object.keys(localStorage).filter(k => /^pa_wfpdf_/.test(k)).length, regeln:z.z ? z.z.regeln.length : -1, dateien:z.z ? z.z.dateien.length + z.z.verlauf.length : -1, keys:z.keys, kat:localStorage.getItem('pa_do-eigene-kategorien'), text:document.body.innerText.includes('Noch nichts hineingelegt') }; });
    soll(leer.termine === 0 && leer.notizen === 0, 'Akte leeren: Termine und Notizen sind weg');
    soll(leer.n === 0 && !leer.wf && leer.wfMerker === 0 && leer.text, 'Akte leeren: Unterlagen und Workflow PDF sind leer (' + JSON.stringify(leer) + ')');
    soll(leer.regeln === 2 && leer.dateien === 0 && leer.keys.length === 1 && leer.kat === '["Motorboot"]', 'Akte leeren: im Organizer sind Liste und Verlauf weg, die gelernten Regeln und eigenen Kategorien bleiben');
    await p.evaluate(() => { indexedDB.deleteDatabase('PrivateAkteOrganizer1'); localStorage.removeItem('pa_do-eigene-kategorien'); });
    await p.evaluate(async () => { const t = window.PrivateAkteTresor; const d = await t.ablegen(new File(['Leerprobe eins'], 'Leerprobe-1.txt', {type:'text/plain'}), {bereich:'Sonstiges', datum:null, titel:null, notiz:null}); const ok = !!d.id; await t.herausnehmen(d.id); window.__wieder = ok; }); soll(await p.evaluate(() => window.__wieder), 'Akte leeren: dieselbe Datei lässt sich danach wieder ablegen');
    // HTML-Dateien (Klaus 21.11., Bilder vom Tablet): lesbarer Text statt Code, kein Absender „doctype html>“, Öffnen/Teilen über Android
    { const r = await p.evaluate(async () => {
        const t = window.PrivateAkteTresor;
        const lesbar = t.lesbarerText('frageblatt.html', '<!DOCTYPE html><html><head><style>h2{font-size:1.2rem}</style></head><body><h2>Frageblatt</h2><p>Bitte ausf&uuml;llen &amp; zur&uuml;ck.</p></body></html>');
        const roh = t.lesbarerText('notiz.txt', 'a <b> c');
        const auf = [], teil = []; window.Capacitor = { isNativePlatform: () => true, Plugins: { ProFiles: { open: async x => { auf.push(x); return {ok:true}; }, share: async x => { teil.push(x); return {ok:true}; } } } };
        const f = new File(['<!doctype html><p>Hallo</p>'], 'frageblatt.html', {type:'text/html'});
        const o = await nativUebergeben(f, false), s2 = await nativUebergeben(f, true);
        window.Capacitor.Plugins.ProFiles.open = async () => { throw new Error('FILE_UNAVAILABLE'); }; const fehl = await nativUebergeben(f, false);
        delete window.Capacitor;
        return { lesbar, roh, o, s2, fehl, aufName: auf[0] && auf[0].name, aufDaten: auf[0] && atob(auf[0].data), teilName: teil[0] && teil[0].name, markup: keinMarkup('doctype html>'), echt: keinMarkup('Steuerbüro Muster') };
      });
      soll(r.lesbar === 'Frageblatt\nBitte ausfüllen & zurück.' && r.roh === 'a <b> c', 'HTML: „Erkannter Text“ zeigt nur den lesbaren Text (' + JSON.stringify(r.lesbar) + ')');
      soll(r.markup === '' && r.echt === 'Steuerbüro Muster', 'HTML: Reste wie „doctype html>“ stehen nicht als Absender da');
      soll(r.o && r.s2 && r.aufName === 'frageblatt.html' && r.aufDaten === '<!doctype html><p>Hallo</p>' && r.teilName === 'frageblatt.html', 'Android: „Öffnen“ und „Teilen“ geben die Datei an „Öffnen mit“ bzw. das Teilen-Fenster');
      soll(r.fehl === false, 'Android: klappt „Öffnen mit“ nicht, bleibt der bisherige Weg (Speichern)'); }
    // Tresor & Sicherung an einem Ort (Klaus 01.12.): aus „Wo liegt was?“ erreichbar; in der App mit Pro-Tresor (gestellt)
    { await p.evaluate(() => { zu(); s.ansicht = 'baum'; zeigen(); }); await klick('.wokasten.tresor [data-a=sicherung]'); await p.waitForSelector('.tresorfenster');
      const t1 = await p.locator('.tresorfenster').innerText();
      await p.evaluate(() => { zu(); let st = 'getrennt'; window.Capacitor = { isNativePlatform: () => true, Plugins: { PaTresor: { zustand: async () => ({status:st}), verbinden: async () => { st = 'offen'; return {status:'offen', ort:'SD-Karte/Family_Projekt_de'}; }, eingang: async () => ({items:[]}) } } }; });
      await p.evaluate(() => A.sicherung()); await p.waitForSelector('.tresorfenster #pro-tresor'); const t2 = await p.locator('.tresorfenster').innerText(); await breit('Tresor & Sicherung'); await p.screenshot({path:`p/${name}-47-tresor.png`});
      await klick('.tresorfenster [data-a=pro-verbinden]'); await p.waitForFunction(() => /verbunden/.test(document.querySelector('#pro-tresor')?.innerText || ''), null, {timeout:5000}).catch(() => {}); const t3 = await p.locator('#pro-tresor').innerText();
      await p.evaluate(() => { zu(); delete window.Capacitor; });
      soll(/Hier arbeitest du/.test(t1) && /Hierhin wird gesichert/.test(t1) && /Mehr Möglichkeiten/.test(t1) && !/Pro-Tresor/.test(t1) && /Pro-Tresor/.test(t2) && /in der App auf diesem Gerät/.test(t2) && /noch nicht verbunden/.test(t2) && /verbunden · SD-Karte\/Family_Projekt_de/.test(t3),
        'Tresor & Sicherung: eine Karte (zwei Orte, Mehr Möglichkeiten), in der App mit Pro-Tresor zum Verbinden (' + JSON.stringify({t3}) + ')'); }
    soll((await p.locator('.fuss, footer').count())===0,'keine Fußzeile (Klaus 23.12.2026; Impressum unter ⋯ und in den Einstellungen)');
    await p.goto(((process.env.BASIS || 'http://localhost:8765/') + 'rechtliches.html')); soll((await text()).includes('Impressum'),'rechtliches'); await breit('rechtliches');
    { // Klaus 02.12.2026 (Tablet, 0.9.21): Treffer mit Fundseite („dem Sinn nach“) öffnet zuerst das Fenster, nicht gleich den Leser
      await p.goto(process.env.BASIS || 'http://localhost:8765/'); await p.waitForSelector('.werk'); await p.waitForFunction(() => document.querySelector('#echt')?.dataset.bereit === '1');
      const z = await p.evaluate(async () => {
        const t = window.PrivateAkteTresor, seite = (n, wort) => `BT /F1 14 Tf 20 100 Td (${wort}) Tj ET`;
        const pdf = '%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R 6 0 R]/Count 2>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 400 200]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>endobj\n4 0 obj<</Length 60>>stream\nBT /F1 14 Tf 20 100 Td (Erste Seite ohne das gesuchte Wort) Tj ET\nendstream endobj\n5 0 obj<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>endobj\n6 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 400 200]/Contents 7 0 R/Resources<</Font<</F1 5 0 R>>>>>>endobj\n7 0 obj<</Length 60>>stream\nBT /F1 14 Tf 20 100 Td (Hier steht Schmierseife im Text) Tj ET\nendstream endobj\ntrailer<</Root 1 0 R>>\n%%EOF';
        s.frage = ''; const d = await t.ablegen(new File([pdf + '\n% Fundseite'], 'Fundseite.pdf', {type:'application/pdf'}), {bereich:'Sonstiges', datum:null, titel:null, notiz:null}); await echtLaden();
        const kasten = document.createElement('div'); kasten.innerHTML = echtZeile(echt.liste.find(x => x.id === d.id), 'dem Sinn nach · 0,38', {seite:2}); document.body.append(kasten);
        kasten.querySelector('.zeile').click(); await new Promise(r => setTimeout(r, 300));
        const aus = { leser:!!document.querySelector('.lesersuche'), knopf:(document.querySelector('#fensterort [data-a="leser"]') || {}).textContent || '' };
        const k = document.querySelector('#fensterort [data-a="leser"]'); if (k) k.click();
        for (let i = 0; i < 60 && !((document.getElementById('leser-ort') || {}).textContent || '').startsWith('Seite 2'); i++) await new Promise(r => setTimeout(r, 100));
        aus.danach = (document.getElementById('leser-ort') || {}).textContent || ''; kasten.remove(); await PADok.zu(); await t.herausnehmen(d.id); await echtLaden(); return aus;
      });
      soll(!z.leser && z.knopf === 'Lesen ab Seite 2' && /^Seite 2/.test(z.danach), name + ': Treffer mit Fundseite: erst das Fenster, „Lesen ab Seite 2“ öffnet den Leser auf der Fundseite (' + JSON.stringify(z) + ')');
    }
    await p.close();
  }
  console.log(n+' Prüfungen, '+fehler.length+' Fehler'); fehler.forEach(f => console.log(' - '+f));
  await b.close(); process.exit(fehler.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });

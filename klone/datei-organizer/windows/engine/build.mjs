// windows/engine/build.mjs — übersetzt die Windows-Engine von Datei-Organizer Pro (Vorbild BookLedgerPro windows/engine/build.mjs,
// ohne Tresor-Paket: der Organizer braucht nur Ordner, Eingang, Speichern und Updates).
import {readFile,writeFile,mkdir,rm,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {join,delimiter} from 'node:path';
const here=fileURLToPath(new URL('.',import.meta.url));
const build=join(here,'build');
const sha=b=>createHash('sha256').update(b).digest('hex');
await mkdir(join(build,'lib'),{recursive:true});
const deps=JSON.parse(await readFile(join(here,'dependencies.json'),'utf8')).dependencies;
for(const dep of deps){
  const path=join(build,'lib',`${dep.name}-${dep.version}.jar`);
  let bytes=await readFile(path).catch(()=>null);
  // Mitgeliefert im Repo (windows/engine/lib/, Fingerabdruck aus dependencies.json): Maven Central antwortete in der CI wiederholt mit 429
  if(!bytes||sha(bytes)!==dep.sha256){const mit=await readFile(join(here,'lib',`${dep.name}-${dep.version}.jar`)).catch(()=>null);if(mit&&sha(mit)===dep.sha256){bytes=mit;await writeFile(path,bytes);}}
  if(!bytes||sha(bytes)!==dep.sha256){
    let fehler='';
    for(const url of [dep.url,...(dep.spiegel||[])]){const response=await fetch(url).catch(e=>({ok:false,status:String(e)}));if(!response.ok){fehler+=` ${response.status}`;continue;}bytes=Buffer.from(await response.arrayBuffer());break;}
    if(!bytes)throw Error('Abhängigkeit nicht ladbar: '+dep.name+fehler);
    if(sha(bytes)!==dep.sha256)throw Error('Abhängigkeit mit falschem Fingerabdruck: '+dep.name);
    await writeFile(path,bytes);
  }
}
const config=JSON.parse(await readFile(join(here,'../src-tauri/tauri.conf.json'),'utf8'));
const gen=join(build,'source');await rm(gen,{recursive:true,force:true});await mkdir(gen,{recursive:true});
await writeFile(join(gen,'DesktopBuild.java'),`package de.familyprojekt.dateiorganizer.desktop; final class DesktopBuild { static final String VERSION=${JSON.stringify(config.version)}; }\n`);
const eigene=(await readdir(join(here,'src'))).filter(n=>n.endsWith('.java')).sort().map(n=>join(here,'src',n));
await rm(join(build,'classes'),{recursive:true,force:true});await mkdir(join(build,'classes'),{recursive:true});
const libs=deps.map(d=>join(build,'lib',`${d.name}-${d.version}.jar`)).join(delimiter);
execFileSync('java',['-m','jdk.compiler/com.sun.tools.javac.Main','-source','21','-target','21','-encoding','UTF-8','-Xlint:-options','-cp',libs,'-d',join(build,'classes'),join(gen,'DesktopBuild.java'),...eigene],{stdio:'inherit'});
await writeFile(join(build,'shared-source.json'),JSON.stringify({abhaengigkeiten:deps,eigene:eigene.length},null,2)+'\n');
console.log(`Windows-Engine übersetzt: ${eigene.length} eigene Dateien.`);
export const classpath=[join(build,'classes'),join(build,'lib','*')].join(delimiter);

#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]
//! Private Akte Pro für Windows: Tauri 2 / WebView2 mit derselben Seite wie PWA und Android-App (Muster Datei-Organizer Pro).
//! Die Engine ist die unveränderte Windows-Engine des Datei-Organizer-Klons (Ordner, Eingang, Speichern unter).
mod engine;
// Kalender-Konten (Google, Microsoft): die Anmeldung der Windows-App der Familienakte, unverändert aus dem Klon (Pin) – nie hier ändern.
#[path="../../../klone/familienakte/windows/src-tauri/src/kalender.rs"]
mod kalender;
mod host;
mod win;
use host::Host;
use serde_json::Value;
use std::sync::{Arc,atomic::Ordering};
use tauri::{Manager,WebviewWindow,WebviewUrl,WebviewWindowBuilder};

fn eigene_seite(url:&tauri::Url)->bool{url.scheme()=="https"&&url.host_str()==Some("tauri.localhost")}

#[tauri::command]
async fn do_call(window:WebviewWindow,host:tauri::State<'_,Arc<Host>>,request:tauri::ipc::Request<'_>,plugin:String,method:String,options:Value)->Result<Value,String>{
    let url=window.url().map_err(|_|"NOT_ALLOWED")?;
    if !host.authorized(&request)||window.label()!="main"||!eigene_seite(&url){return Err("NOT_ALLOWED".into());}
    // P11 (Klaus 02.12.2026): die Seite hat beim Schließen nach einem Backup gefragt und gibt das Fenster jetzt frei. Nur Windows, kein
    // Gerätezugriff – darum nicht im Vertrag (contracts.json gilt für die Plugins, die es auch unter Android gibt).
    if plugin=="PaFenster"&&method=="schliessen"{host.closing.store(true,Ordering::SeqCst);let _=window.close();return Ok(Value::Null);}
    let allowed:Value=serde_json::from_str(include_str!("../../bridge/contracts.json")).map_err(|_|"APP_CONFIGURATION_INVALID")?;
    if !allowed.get(&plugin).and_then(Value::as_array).is_some_and(|methods|methods.iter().any(|m|m.as_str()==Some(&method))){return Err("NOT_ALLOWED".into());}
    let host=host.inner().clone();tauri::async_runtime::spawn_blocking(move||host.call(&plugin,&method,options)).await.map_err(|_|"APP_RUNTIME_UNAVAILABLE".to_string())?
}
/// Kalender verbinden (0.9.36): reicht an `fa_kalender` des Klons weiter – nur mit Sitzungsschlüssel, nur aus dem Hauptfenster der eigenen Seite.
#[tauri::command]
async fn pa_kalender(window:WebviewWindow,host:tauri::State<'_,Arc<Host>>,request:tauri::ipc::Request<'_>,state:tauri::State<'_,kalender::KalenderState>,anfrage:Value)->Result<Value,String>{
    let url=window.url().map_err(|_|"NOT_ALLOWED")?;
    if !host.authorized(&request)||window.label()!="main"||!eigene_seite(&url){return Err("NOT_ALLOWED".into());}
    kalender::fa_kalender(state,anfrage).await
}
fn main(){
    let result=tauri::Builder::default().plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_single_instance::init(|app,arguments,cwd|{
            if let Some(window)=app.get_webview_window("main"){let _=window.unminimize();let _=window.set_focus();}
            if let Some(host)=app.try_state::<Arc<Host>>(){let host=host.inner().clone();std::thread::spawn(move||host.receive(arguments,Some(cwd)));}
        }))
        .manage(kalender::KalenderState::default())
        .invoke_handler(tauri::generate_handler![do_call,pa_kalender])
        .setup(|app|{
            let host=Host::new(app.handle().clone()).map_err(std::io::Error::other)?;host.start().map_err(std::io::Error::other)?;app.manage(host.clone());
            WebviewWindowBuilder::new(app,"main",WebviewUrl::App("index.html".into()))
                .title("Private Akte Pro").inner_size(1280.,860.).min_inner_size(360.,480.).use_https_scheme(true)
                // Hineinziehen bleibt bei der Seite (Block „Dateien einfügen per Drag and Drop“), nicht bei der Hülle.
                .devtools(cfg!(feature="messprobe")).disable_drag_drop_handler()
                .additional_browser_args(host::BROWSER_ARGS)
                .initialization_script_for_all_frames(include_str!("../../bridge/capacitor-tauri.js").replace("__DO_SESSION_TOKEN__",&serde_json::to_string(&host.session).unwrap()))
                // Eigene Seiten bleiben im Fenster; Adressen nach draußen gehen an den Browser bzw. das Mailprogramm, nie in dieses Fenster.
                .on_navigation(|url|{
                    if eigene_seite(url){return true;}
                    if ["https","http","mailto"].contains(&url.scheme())&&url.username().is_empty()&&url.password().is_none(){let _=win::open(url.as_str());}
                    false
                })
                .on_new_window(|url,_|{
                    if ["https","http","mailto"].contains(&url.scheme())&&!eigene_seite(&url)&&url.username().is_empty()&&url.password().is_none(){let _=win::open(url.as_str());}
                    tauri::webview::NewWindowResponse::Deny
                })
                .build()?;
            let arguments=std::env::args().collect();std::thread::spawn(move||host.receive(arguments,None));Ok(())
        })
        .on_window_event(|window,event|{
            let Some(host)=window.app_handle().try_state::<Arc<Host>>() else {return};
            // P11: beim ersten Schließen fragt die Seite (Backup fällig und kein Auto-Backup?) und gibt dann frei. Antwortet sie nicht,
            // schließt das zweite Schließen ohne Frage – das Fenster bleibt nie hängen.
            if let tauri::WindowEvent::CloseRequested{api,..}=event {
                if window.label()=="main"&&!host.closing.load(Ordering::SeqCst)&&!host.gefragt.swap(true,Ordering::SeqCst){
                    api.prevent_close();host.event("PaFenster:schliessenAngefragt",Value::Null);
                }
            }
            if let tauri::WindowEvent::Destroyed=event {
                if window.label()=="main"{host.closing.store(true,Ordering::SeqCst);host.shutdown();window.app_handle().exit(0);}
            }
        }).run(tauri::generate_context!());
    if result.is_err(){win::startup_error();std::process::exit(1);}
}

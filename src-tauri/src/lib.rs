use tauri::{Emitter, Manager};

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        // Pehle single-instance (official Tauri v2 order): dusri baar app launch ho
        // to nayi window na bane — purani window focus/show ho, aur amour:// link
        // aaye to JS ko bhej do (plugin delivery ke saath JS me dedupe hai).
        .plugin(tauri_plugin_single_instance::init(|app, argv, _cwd| {
            if let Some(w) = app.get_webview_window("main") {
                let _ = w.unminimize();
                let _ = w.show();
                let _ = w.set_focus();
            }
            for arg in &argv {
                if arg.starts_with("amour://") {
                    let _ = app.emit("deep-link://new-url", arg.clone());
                }
            }
        }))
        .plugin(tauri_plugin_deep_link::init())
        .setup(|app| {
            #[cfg(any(windows, target_os = "macos"))]
            {
                use tauri_plugin_deep_link::DeepLinkExt;
                let _ = app.deep_link().register_all();
            }
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running Amour");
}

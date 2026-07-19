use std::fs;
use std::path::Path;

#[derive(serde::Serialize)]
pub struct OpenedFile {
    path: String,
    content: String,
}

fn load_markdown_file(path: &str) -> Result<OpenedFile, String> {
    let content = fs::read_to_string(path).map_err(|e| format!("Could not read {path}: {e}"))?;
    Ok(OpenedFile {
        path: path.to_string(),
        content,
    })
}

#[tauri::command]
fn read_markdown_file(path: String) -> Result<OpenedFile, String> {
    load_markdown_file(&path)
}

#[tauri::command]
fn write_markdown_file(path: String, content: String) -> Result<(), String> {
    fs::write(&path, content).map_err(|e| format!("Could not save {path}: {e}"))
}

/// Returns the file passed on the command line when the app was launched
/// (e.g. via double-click / "Open with" once file association is wired up),
/// skipping the executable path itself and any non-existent-file arguments.
#[tauri::command]
fn get_initial_file() -> Option<OpenedFile> {
    std::env::args()
        .skip(1)
        .find(|arg| Path::new(arg).is_file())
        .and_then(|path| load_markdown_file(&path).ok())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![
            read_markdown_file,
            write_markdown_file,
            get_initial_file
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

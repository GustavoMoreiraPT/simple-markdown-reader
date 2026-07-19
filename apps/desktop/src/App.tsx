import { useCallback, useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { getCurrentWebviewWindow } from "@tauri-apps/api/webviewWindow";
import { open } from "@tauri-apps/plugin-dialog";
import { renderMarkdown } from "@smr/core";
import "highlight.js/styles/github.css";
import "./App.css";

interface OpenedFile {
  path: string;
  content: string;
}

const MARKDOWN_EXTENSION = /\.(md|markdown)$/i;

function App() {
  const [file, setFile] = useState<OpenedFile | null>(null);
  const [error, setError] = useState<string | null>(null);

  const openPath = useCallback(async (path: string) => {
    try {
      const opened = await invoke<OpenedFile>("read_markdown_file", { path });
      setFile(opened);
      setError(null);
    } catch (e) {
      setError(String(e));
    }
  }, []);

  useEffect(() => {
    invoke<OpenedFile | null>("get_initial_file").then((opened) => {
      if (opened) setFile(opened);
    });
  }, []);

  useEffect(() => {
    const unlisten = getCurrentWebviewWindow().onDragDropEvent((event) => {
      if (event.payload.type !== "drop") return;
      const mdPath = event.payload.paths.find((p) => MARKDOWN_EXTENSION.test(p));
      if (mdPath) void openPath(mdPath);
    });
    return () => {
      void unlisten.then((fn) => fn());
    };
  }, [openPath]);

  async function handleOpenClick() {
    const selected = await open({
      multiple: false,
      filters: [{ name: "Markdown", extensions: ["md", "markdown"] }],
    });
    if (typeof selected === "string") await openPath(selected);
  }

  return (
    <div className="app">
      <header className="toolbar">
        <button onClick={handleOpenClick}>Open…</button>
        <span className="file-path">{file?.path ?? "No file open"}</span>
      </header>
      {error && <div className="error">{error}</div>}
      {file ? (
        <article
          className="markdown-body"
          dangerouslySetInnerHTML={{ __html: renderMarkdown(file.content) }}
        />
      ) : (
        <div className="empty-state">
          <p>Open a Markdown file, or drag one onto this window.</p>
        </div>
      )}
    </div>
  );
}

export default App;

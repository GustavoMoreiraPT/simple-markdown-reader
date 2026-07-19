import { useCallback, useEffect, useRef, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { getCurrentWebviewWindow } from "@tauri-apps/api/webviewWindow";
import { open, ask } from "@tauri-apps/plugin-dialog";
import { renderMarkdown } from "@smr/core";
import "highlight.js/styles/github.css";
import "./App.css";

interface OpenedFile {
  path: string;
  content: string;
}

type Mode = "preview" | "edit";

const MARKDOWN_EXTENSION = /\.(md|markdown)$/i;

function App() {
  const [path, setPath] = useState<string | null>(null);
  const [content, setContent] = useState("");
  const [savedContent, setSavedContent] = useState("");
  const [mode, setMode] = useState<Mode>("preview");
  const [error, setError] = useState<string | null>(null);

  const dirty = content !== savedContent;
  const dirtyRef = useRef(dirty);
  useEffect(() => {
    dirtyRef.current = dirty;
  }, [dirty]);

  const loadFile = useCallback((opened: OpenedFile) => {
    setPath(opened.path);
    setContent(opened.content);
    setSavedContent(opened.content);
    setMode("preview");
    setError(null);
  }, []);

  const openPath = useCallback(
    async (p: string) => {
      try {
        const opened = await invoke<OpenedFile>("read_markdown_file", { path: p });
        loadFile(opened);
      } catch (e) {
        setError(String(e));
      }
    },
    [loadFile],
  );

  const save = useCallback(async () => {
    if (!path) return;
    try {
      await invoke("write_markdown_file", { path, content });
      setSavedContent(content);
      setError(null);
    } catch (e) {
      setError(String(e));
    }
  }, [path, content]);

  useEffect(() => {
    invoke<OpenedFile | null>("get_initial_file").then((opened) => {
      if (opened) loadFile(opened);
    });
  }, [loadFile]);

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

  // Warn before closing with unsaved edits, so a stray Alt+F4 can't silently
  // discard work in progress.
  useEffect(() => {
    const unlisten = getCurrentWebviewWindow().onCloseRequested(async (event) => {
      if (!dirtyRef.current) return;
      const shouldClose = await ask("You have unsaved changes. Discard them and close?", {
        title: "Unsaved changes",
        kind: "warning",
      });
      if (!shouldClose) event.preventDefault();
    });
    return () => {
      void unlisten.then((fn) => fn());
    };
  }, []);

  useEffect(() => {
    function handleKeydown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key === "s") {
        e.preventDefault();
        void save();
      }
    }
    window.addEventListener("keydown", handleKeydown);
    return () => window.removeEventListener("keydown", handleKeydown);
  }, [save]);

  async function handleOpenClick() {
    const selected = await open({
      multiple: false,
      filters: [{ name: "Markdown", extensions: ["md", "markdown"] }],
    });
    if (typeof selected === "string") await openPath(selected);
  }

  const preview = <article className="markdown-body" dangerouslySetInnerHTML={{ __html: renderMarkdown(content) }} />;

  return (
    <div className="app">
      <header className="toolbar">
        <button onClick={handleOpenClick}>Open…</button>
        <button disabled={!path} onClick={() => setMode(mode === "preview" ? "edit" : "preview")}>
          {mode === "preview" ? "Edit" : "Preview"}
        </button>
        <button disabled={!path || !dirty} onClick={() => void save()}>
          Save
        </button>
        <span className="file-path">
          {path ?? "No file open"}
          {dirty && " •"}
        </span>
      </header>
      {error && <div className="error">{error}</div>}
      {!path ? (
        <div className="empty-state">
          <p>Open a Markdown file, or drag one onto this window.</p>
        </div>
      ) : mode === "edit" ? (
        <div className="split-view">
          <textarea
            className="editor-pane"
            value={content}
            spellCheck={false}
            onChange={(e) => setContent(e.target.value)}
          />
          {preview}
        </div>
      ) : (
        preview
      )}
    </div>
  );
}

export default App;

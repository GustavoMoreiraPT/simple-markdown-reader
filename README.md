# Simple Markdown Reader

A lightweight, single-purpose Windows app for opening and reading `.md` files, with highlight-and-comment annotations and a split-view editor. No ads, no account, no cloud sync.

## Status

Phase 0 (foundations): monorepo scaffold, core rendering package, and a basic desktop shell that opens and renders a `.md` file. Editing, annotations, and packaging come in later phases — see [`../PRD-markdown-app.md`](../PRD-markdown-app.md).

## Structure

- `packages/core` — platform-agnostic Markdown parsing/rendering (CommonMark + GFM), no DOM or Node-only APIs.
- `apps/desktop` — Tauri + React + TypeScript desktop shell.
- `samples/demo.md` — fixture for manually exercising the renderer (headings, tables, task lists, code, strikethrough).

## Prerequisites

- Node.js 20+ and pnpm
- Rust (stable-msvc) + Visual Studio Build Tools (Desktop development with C++) — see the [Tauri prerequisites guide](https://tauri.app/start/prerequisites/)

## Development

```sh
pnpm install
pnpm test           # core package unit tests
pnpm dev:desktop     # launch the desktop app
```

To try the renderer against a real file, open the app and pick `samples/demo.md`, or launch it with a file path as the first CLI argument.

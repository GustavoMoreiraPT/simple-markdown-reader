import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import remarkRehype from "remark-rehype";
import rehypeHighlight from "rehype-highlight";
import { toHtml } from "hast-util-to-html";
import type { Root as HastRoot } from "hast";

const processor = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkRehype, { allowDangerousHtml: false })
  .use(rehypeHighlight, { detect: false });

/**
 * Renders raw Markdown (CommonMark + GFM: tables, task lists, strikethrough,
 * fenced code with syntax highlighting) into an HTML string.
 * Platform-agnostic: no DOM, no Node-only APIs — safe to run in a browser
 * webview (Tauri) or in tests under Node.
 */
export function renderMarkdown(source: string): string {
  const hast = processor.runSync(processor.parse(source)) as HastRoot;
  return toHtml(hast);
}

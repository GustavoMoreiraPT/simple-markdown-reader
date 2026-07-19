import { describe, expect, it } from "vitest";
import { renderMarkdown } from "./render.js";

describe("renderMarkdown", () => {
  it("renders headings", () => {
    expect(renderMarkdown("# Hello")).toBe("<h1>Hello</h1>");
  });

  it("renders GFM tables", () => {
    const html = renderMarkdown("| a | b |\n| --- | --- |\n| 1 | 2 |\n");
    expect(html).toContain("<table>");
    expect(html).toContain("<td>1</td>");
  });

  it("renders GFM task lists", () => {
    const html = renderMarkdown("- [x] done\n- [ ] todo\n");
    expect(html).toContain('type="checkbox"');
    expect(html).toContain("checked");
  });

  it("renders strikethrough", () => {
    expect(renderMarkdown("~~gone~~")).toContain("<del>gone</del>");
  });

  it("applies syntax highlighting to fenced code blocks", () => {
    const html = renderMarkdown("```js\nconst x = 1;\n```\n");
    expect(html).toContain('class="hljs-');
  });

  it("rejects raw HTML by default (no dangerous passthrough)", () => {
    const html = renderMarkdown("<script>alert(1)</script>\n\nHello");
    expect(html).not.toContain("<script>");
  });
});

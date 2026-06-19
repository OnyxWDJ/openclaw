import { describe, expect, it } from "vitest";
import type { MarkdownIR } from "./ir.js";
import { renderMarkdownWithMarkers, type RenderStyleMap } from "./render.js";

const STYLE_MARKERS: RenderStyleMap = {
  bold: { open: "**", close: "**" },
  italic: { open: "_", close: "_" },
  strikethrough: { open: "~~", close: "~~" },
  code: { open: "`", close: "`" },
  code_block: { open: "```\n", close: "```" },
};

const defaultOptions = {
  styleMarkers: STYLE_MARKERS,
  escapeText: (text: string) => text,
};

describe("renderMarkdownWithMarkers", () => {
  it("returns empty string for empty IR", () => {
    const ir: MarkdownIR = { text: "", styles: [], links: [] };
    expect(renderMarkdownWithMarkers(ir, defaultOptions)).toBe("");
  });

  it("renders plain text without styles", () => {
    const ir: MarkdownIR = { text: "hello world", styles: [], links: [] };
    expect(renderMarkdownWithMarkers(ir, defaultOptions)).toBe("hello world");
  });

  it("renders a single bold span", () => {
    const ir: MarkdownIR = {
      text: "hello bold world",
      styles: [{ start: 6, end: 10, style: "bold" }],
      links: [],
    };
    expect(renderMarkdownWithMarkers(ir, defaultOptions)).toBe("hello **bold** world");
  });

  it("renders nested bold and italic", () => {
    const ir: MarkdownIR = {
      text: "hello world",
      styles: [
        { start: 0, end: 11, style: "bold" },
        { start: 6, end: 11, style: "italic" },
      ],
      links: [],
    };
    const result = renderMarkdownWithMarkers(ir, defaultOptions);
    expect(result).toContain("**");
    expect(result).toContain("_");
    expect(result).toContain("hello");
    expect(result).toContain("world");
  });

  it("renders inline code", () => {
    const ir: MarkdownIR = {
      text: "run npm install",
      styles: [{ start: 4, end: 15, style: "code" }],
      links: [],
    };
    expect(renderMarkdownWithMarkers(ir, defaultOptions)).toBe("run `npm install`");
  });

  it("renders links via buildLink", () => {
    const ir: MarkdownIR = {
      text: "click here for docs",
      styles: [],
      links: [{ start: 6, end: 10, href: "https://example.com" }],
    };
    const result = renderMarkdownWithMarkers(ir, {
      ...defaultOptions,
      buildLink: (link, _text) => ({
        start: link.start,
        end: link.end,
        open: "[",
        close: `](${link.href})`,
      }),
    });
    expect(result).toBe("click [here](https://example.com) for docs");
  });

  it("skips zero-length style spans", () => {
    const ir: MarkdownIR = {
      text: "hello",
      styles: [{ start: 2, end: 2, style: "bold" }],
      links: [],
    };
    expect(renderMarkdownWithMarkers(ir, defaultOptions)).toBe("hello");
  });

  it("skips zero-length link spans", () => {
    const ir: MarkdownIR = {
      text: "hello",
      styles: [],
      links: [{ start: 2, end: 2, href: "https://example.com" }],
    };
    const result = renderMarkdownWithMarkers(ir, {
      ...defaultOptions,
      buildLink: (link) => ({
        start: link.start,
        end: link.end,
        open: "[",
        close: `](${link.href})`,
      }),
    });
    expect(result).toBe("hello");
  });

  it("skips links when buildLink returns null", () => {
    const ir: MarkdownIR = {
      text: "hello world",
      styles: [],
      links: [{ start: 0, end: 5, href: "" }],
    };
    const result = renderMarkdownWithMarkers(ir, {
      ...defaultOptions,
      buildLink: () => null,
    });
    expect(result).toBe("hello world");
  });

  it("uses escapeText on text segments", () => {
    const ir: MarkdownIR = { text: "a<b>c", styles: [], links: [] };
    const result = renderMarkdownWithMarkers(ir, {
      ...defaultOptions,
      escapeText: (text) => text.replace(/</g, "&lt;").replace(/>/g, "&gt;"),
    });
    expect(result).toBe("a&lt;b&gt;c");
  });
});

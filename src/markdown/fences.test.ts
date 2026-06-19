import { describe, expect, it } from "vitest";
import { findFenceSpanAt, isSafeFenceBreak, parseFenceSpans } from "./fences.js";

describe("parseFenceSpans", () => {
  it("parses a single fenced code block", () => {
    const text = "hello\n```js\nconst x = 1;\n```\nbye";
    const spans = parseFenceSpans(text);
    expect(spans).toHaveLength(1);
    expect(spans[0].openLine).toBe("```js");
    expect(spans[0].marker).toBe("```");
    expect(text.slice(spans[0].start, spans[0].end)).toContain("const x = 1;");
  });

  it("parses multiple fenced blocks", () => {
    const text = "```\nblock1\n```\ntext\n```\nblock2\n```";
    const spans = parseFenceSpans(text);
    expect(spans).toHaveLength(2);
  });

  it("handles tilde fences", () => {
    const text = "~~~py\nprint('hi')\n~~~";
    const spans = parseFenceSpans(text);
    expect(spans).toHaveLength(1);
    expect(spans[0].marker).toBe("~~~");
  });

  it("requires matching fence characters", () => {
    const text = "```\nmixed\n~~~";
    const spans = parseFenceSpans(text);
    // The backtick fence is never closed by tildes; remains open to end
    expect(spans).toHaveLength(1);
    expect(spans[0].end).toBe(text.length);
  });

  it("requires closing fence to have at least as many chars", () => {
    const text = "````\ncode\n```";
    const spans = parseFenceSpans(text);
    // 3-backtick close can't close 4-backtick open
    expect(spans).toHaveLength(1);
    expect(spans[0].end).toBe(text.length);
  });

  it("handles unclosed fence at end of text", () => {
    const text = "```\nunclosed code";
    const spans = parseFenceSpans(text);
    expect(spans).toHaveLength(1);
    expect(spans[0].end).toBe(text.length);
  });

  it("returns empty for text with no fences", () => {
    expect(parseFenceSpans("hello world")).toEqual([]);
  });

  it("captures indent from opening fence", () => {
    const text = "  ```js\n  code\n  ```";
    const spans = parseFenceSpans(text);
    expect(spans).toHaveLength(1);
    expect(spans[0].indent).toBe("  ");
  });
});

describe("findFenceSpanAt", () => {
  it("returns the span containing the index", () => {
    const text = "before\n```\ninside\n```\nafter";
    const spans = parseFenceSpans(text);
    const insideIdx = text.indexOf("inside");
    expect(findFenceSpanAt(spans, insideIdx)).toBeDefined();
  });

  it("returns undefined outside spans", () => {
    const text = "before\n```\ninside\n```\nafter";
    const spans = parseFenceSpans(text);
    const afterIdx = text.indexOf("after");
    expect(findFenceSpanAt(spans, afterIdx)).toBeUndefined();
  });

  it("returns undefined at the start boundary of a span", () => {
    const text = "```\ninside\n```";
    const spans = parseFenceSpans(text);
    // findFenceSpanAt uses strict > for start
    expect(findFenceSpanAt(spans, spans[0].start)).toBeUndefined();
  });
});

describe("isSafeFenceBreak", () => {
  it("returns true outside fences", () => {
    const text = "safe text";
    const spans = parseFenceSpans(text);
    expect(isSafeFenceBreak(spans, 2)).toBe(true);
  });

  it("returns false inside a fence", () => {
    const text = "```\ncode\n```";
    const spans = parseFenceSpans(text);
    const codeIdx = text.indexOf("code");
    expect(isSafeFenceBreak(spans, codeIdx)).toBe(false);
  });
});

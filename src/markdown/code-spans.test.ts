import { describe, expect, it } from "vitest";
import { buildCodeSpanIndex, createInlineCodeState } from "./code-spans.js";

describe("createInlineCodeState", () => {
  it("returns initial closed state", () => {
    const state = createInlineCodeState();
    expect(state.open).toBe(false);
    expect(state.ticks).toBe(0);
  });
});

describe("buildCodeSpanIndex", () => {
  it("detects inline code spans", () => {
    const text = "before `code` after";
    const index = buildCodeSpanIndex(text);
    const codePos = text.indexOf("code");
    expect(index.isInside(codePos)).toBe(true);
    expect(index.isInside(0)).toBe(false);
  });

  it("detects fenced code blocks", () => {
    const text = "before\n```\ncode\n```\nafter";
    const index = buildCodeSpanIndex(text);
    const codePos = text.indexOf("code");
    expect(index.isInside(codePos)).toBe(true);
    expect(index.isInside(0)).toBe(false);
  });

  it("handles double-tick inline code", () => {
    const text = "before ``code with ` tick`` after";
    const index = buildCodeSpanIndex(text);
    const innerPos = text.indexOf("code with");
    expect(index.isInside(innerPos)).toBe(true);
    expect(index.isInside(text.indexOf("after"))).toBe(false);
  });

  it("returns false for text with no code spans", () => {
    const text = "just plain text";
    const index = buildCodeSpanIndex(text);
    expect(index.isInside(5)).toBe(false);
  });

  it("tracks state across calls for unclosed inline code", () => {
    const text = "`unclosed code";
    const index = buildCodeSpanIndex(text);
    expect(index.inlineState.open).toBe(true);
    expect(index.inlineState.ticks).toBe(1);
  });

  it("accepts initial inline state for continuation", () => {
    const state = { open: true, ticks: 1 };
    const text = "continuation`";
    const index = buildCodeSpanIndex(text, state);
    // The inline code span opened in prior state should now be closed
    expect(index.inlineState.open).toBe(false);
    expect(index.isInside(0)).toBe(true);
  });
});

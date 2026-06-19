import { describe, expect, it } from "vitest";
import { wrapNoteMessage } from "./note.js";

describe("wrapNoteMessage", () => {
  it("returns short text unchanged", () => {
    const result = wrapNoteMessage("hello world", { maxWidth: 80 });
    expect(result).toBe("hello world");
  });

  it("wraps long lines", () => {
    const long = "word ".repeat(30).trim();
    const result = wrapNoteMessage(long, { maxWidth: 40 });
    const lines = result.split("\n");
    expect(lines.length).toBeGreaterThan(1);
    for (const line of lines) {
      expect(line.length).toBeLessThanOrEqual(40);
    }
  });

  it("preserves empty lines", () => {
    const text = "line1\n\nline3";
    const result = wrapNoteMessage(text, { maxWidth: 80 });
    expect(result).toContain("\n\n");
  });

  it("preserves bullet indentation", () => {
    const text =
      "- first bullet item that is rather long and should wrap to the next line eventually";
    const result = wrapNoteMessage(text, { maxWidth: 40 });
    const lines = result.split("\n");
    expect(lines[0]).toMatch(/^- /);
    if (lines.length > 1) {
      expect(lines[1]).toMatch(/^\s{2}/);
    }
  });

  it("splits very long words", () => {
    const longWord = "a".repeat(100);
    const result = wrapNoteMessage(longWord, { maxWidth: 30 });
    const lines = result.split("\n");
    expect(lines.length).toBeGreaterThan(1);
  });

  it("uses columns option for default maxWidth", () => {
    const long = "word ".repeat(30).trim();
    const result = wrapNoteMessage(long, { columns: 60 });
    const lines = result.split("\n");
    expect(lines.length).toBeGreaterThan(1);
  });
});

import { describe, expect, it } from "vitest";
import { stripAnsi, visibleWidth } from "./ansi.js";

describe("stripAnsi", () => {
  it("strips SGR escape sequences", () => {
    expect(stripAnsi("\x1b[31mred\x1b[0m")).toBe("red");
  });

  it("strips multiple SGR sequences", () => {
    expect(stripAnsi("\x1b[1m\x1b[32mbold green\x1b[0m")).toBe("bold green");
  });

  it("strips OSC-8 hyperlinks", () => {
    const osc8 = "\x1b]8;;https://example.com\x1b\\click\x1b]8;;\x1b\\";
    expect(stripAnsi(osc8)).toBe("click");
  });

  it("returns plain text unchanged", () => {
    expect(stripAnsi("hello world")).toBe("hello world");
  });

  it("handles empty string", () => {
    expect(stripAnsi("")).toBe("");
  });
});

describe("visibleWidth", () => {
  it("returns length of plain text", () => {
    expect(visibleWidth("hello")).toBe(5);
  });

  it("excludes ANSI escape sequences from width", () => {
    expect(visibleWidth("\x1b[31mred\x1b[0m")).toBe(3);
  });

  it("handles empty string", () => {
    expect(visibleWidth("")).toBe(0);
  });

  it("counts multi-byte characters correctly", () => {
    expect(visibleWidth("café")).toBe(4);
  });
});

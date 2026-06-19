import { describe, expect, it } from "vitest";
import { parseSessionLabel, SESSION_LABEL_MAX_LENGTH } from "./session-label.js";

describe("parseSessionLabel", () => {
  it("accepts a valid label", () => {
    expect(parseSessionLabel("my session")).toEqual({ ok: true, label: "my session" });
  });

  it("trims whitespace", () => {
    expect(parseSessionLabel("  hello  ")).toEqual({ ok: true, label: "hello" });
  });

  it("rejects non-string input", () => {
    const result = parseSessionLabel(42);
    expect(result.ok).toBe(false);
  });

  it("rejects empty string", () => {
    const result = parseSessionLabel("");
    expect(result.ok).toBe(false);
  });

  it("rejects whitespace-only string", () => {
    const result = parseSessionLabel("   ");
    expect(result.ok).toBe(false);
  });

  it("rejects label exceeding max length", () => {
    const long = "a".repeat(SESSION_LABEL_MAX_LENGTH + 1);
    const result = parseSessionLabel(long);
    expect(result.ok).toBe(false);
  });

  it("accepts label at exactly max length", () => {
    const exact = "a".repeat(SESSION_LABEL_MAX_LENGTH);
    expect(parseSessionLabel(exact)).toEqual({ ok: true, label: exact });
  });
});

import { describe, expect, it } from "vitest";
import type { SessionEntry } from "../config/sessions.js";
import { applyVerboseOverride, parseVerboseOverride } from "./level-overrides.js";

describe("parseVerboseOverride", () => {
  it("returns null for null input", () => {
    expect(parseVerboseOverride(null)).toEqual({ ok: true, value: null });
  });

  it("returns undefined for undefined input", () => {
    expect(parseVerboseOverride(undefined)).toEqual({ ok: true, value: undefined });
  });

  it("returns error for non-string input", () => {
    const result = parseVerboseOverride(42);
    expect(result.ok).toBe(false);
  });

  it("normalizes 'on' aliases", () => {
    for (const alias of ["on", "true", "yes", "1"]) {
      const result = parseVerboseOverride(alias);
      expect(result).toEqual({ ok: true, value: "on" });
    }
  });

  it("normalizes 'off' aliases", () => {
    for (const alias of ["off", "false", "no", "0"]) {
      const result = parseVerboseOverride(alias);
      expect(result).toEqual({ ok: true, value: "off" });
    }
  });

  it("normalizes 'full' aliases", () => {
    for (const alias of ["full", "all", "everything"]) {
      const result = parseVerboseOverride(alias);
      expect(result).toEqual({ ok: true, value: "full" });
    }
  });

  it("returns error for unrecognized string", () => {
    const result = parseVerboseOverride("maybe");
    expect(result.ok).toBe(false);
  });
});

describe("applyVerboseOverride", () => {
  it("sets verboseLevel when value is a VerboseLevel", () => {
    const entry: SessionEntry = { sessionId: "test", updatedAt: 0 };
    applyVerboseOverride(entry, "on");
    expect(entry.verboseLevel).toBe("on");
  });

  it("deletes verboseLevel when value is null", () => {
    const entry: SessionEntry = { sessionId: "test", updatedAt: 0, verboseLevel: "on" };
    applyVerboseOverride(entry, null);
    expect(entry.verboseLevel).toBeUndefined();
  });

  it("does nothing when value is undefined", () => {
    const entry: SessionEntry = { sessionId: "test", updatedAt: 0, verboseLevel: "on" };
    applyVerboseOverride(entry, undefined);
    expect(entry.verboseLevel).toBe("on");
  });
});

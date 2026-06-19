import { describe, expect, it } from "vitest";
import type { SessionEntry } from "../config/sessions.js";
import { applyModelOverrideToSessionEntry } from "./model-overrides.js";

function makeEntry(overrides: Partial<SessionEntry> = {}): SessionEntry {
  return { sessionId: "test", updatedAt: 0, ...overrides };
}

describe("applyModelOverrideToSessionEntry", () => {
  it("sets provider and model overrides", () => {
    const entry = makeEntry();
    const result = applyModelOverrideToSessionEntry({
      entry,
      selection: { provider: "anthropic", model: "claude-4" },
    });
    expect(result.updated).toBe(true);
    expect(entry.providerOverride).toBe("anthropic");
    expect(entry.modelOverride).toBe("claude-4");
    expect(entry.updatedAt).toBeGreaterThan(0);
  });

  it("clears overrides when isDefault is true", () => {
    const entry = makeEntry({
      providerOverride: "openai",
      modelOverride: "gpt-5",
    });
    const result = applyModelOverrideToSessionEntry({
      entry,
      selection: { provider: "openai", model: "gpt-5", isDefault: true },
    });
    expect(result.updated).toBe(true);
    expect(entry.providerOverride).toBeUndefined();
    expect(entry.modelOverride).toBeUndefined();
  });

  it("returns updated false when nothing changes", () => {
    const entry = makeEntry({
      providerOverride: "anthropic",
      modelOverride: "claude-4",
    });
    const result = applyModelOverrideToSessionEntry({
      entry,
      selection: { provider: "anthropic", model: "claude-4" },
    });
    expect(result.updated).toBe(false);
  });

  it("sets auth profile override when provided", () => {
    const entry = makeEntry();
    const result = applyModelOverrideToSessionEntry({
      entry,
      selection: { provider: "anthropic", model: "claude-4" },
      profileOverride: "pro-tier",
    });
    expect(result.updated).toBe(true);
    expect(entry.authProfileOverride).toBe("pro-tier");
    expect(entry.authProfileOverrideSource).toBe("user");
  });

  it("sets auth profile with auto source", () => {
    const entry = makeEntry();
    applyModelOverrideToSessionEntry({
      entry,
      selection: { provider: "anthropic", model: "claude-4" },
      profileOverride: "auto-profile",
      profileOverrideSource: "auto",
    });
    expect(entry.authProfileOverrideSource).toBe("auto");
  });

  it("clears auth profile when profileOverride is empty", () => {
    const entry = makeEntry({
      authProfileOverride: "old-profile",
      authProfileOverrideSource: "user",
      authProfileOverrideCompactionCount: 3,
    });
    const result = applyModelOverrideToSessionEntry({
      entry,
      selection: { provider: "anthropic", model: "claude-4" },
    });
    expect(result.updated).toBe(true);
    expect(entry.authProfileOverride).toBeUndefined();
    expect(entry.authProfileOverrideSource).toBeUndefined();
    expect(entry.authProfileOverrideCompactionCount).toBeUndefined();
  });

  it("clears compaction count when profile override is set", () => {
    const entry = makeEntry({
      authProfileOverrideCompactionCount: 5,
    });
    applyModelOverrideToSessionEntry({
      entry,
      selection: { provider: "anthropic", model: "claude-4" },
      profileOverride: "new-profile",
    });
    expect(entry.authProfileOverrideCompactionCount).toBeUndefined();
  });
});

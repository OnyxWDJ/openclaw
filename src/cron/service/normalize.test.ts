import { describe, expect, it } from "vitest";
import {
  inferLegacyName,
  normalizeOptionalAgentId,
  normalizeOptionalText,
  normalizePayloadToSystemText,
  normalizeRequiredName,
} from "./normalize.js";

describe("normalizeRequiredName", () => {
  it("returns trimmed name", () => {
    expect(normalizeRequiredName("  my job  ")).toBe("my job");
  });

  it("throws for non-string input", () => {
    expect(() => normalizeRequiredName(42)).toThrow("required");
  });

  it("throws for empty string", () => {
    expect(() => normalizeRequiredName("")).toThrow("required");
    expect(() => normalizeRequiredName("   ")).toThrow("required");
  });
});

describe("normalizeOptionalText", () => {
  it("returns trimmed text", () => {
    expect(normalizeOptionalText("  hello  ")).toBe("hello");
  });

  it("returns undefined for non-string", () => {
    expect(normalizeOptionalText(42)).toBeUndefined();
    expect(normalizeOptionalText(null)).toBeUndefined();
  });

  it("returns undefined for empty string", () => {
    expect(normalizeOptionalText("")).toBeUndefined();
    expect(normalizeOptionalText("   ")).toBeUndefined();
  });
});

describe("normalizeOptionalAgentId", () => {
  it("normalizes agent ID casing", () => {
    const result = normalizeOptionalAgentId("  MyAgent  ");
    expect(result).toBe("myagent");
  });

  it("returns undefined for non-string", () => {
    expect(normalizeOptionalAgentId(42)).toBeUndefined();
    expect(normalizeOptionalAgentId(null)).toBeUndefined();
  });

  it("returns undefined for empty string", () => {
    expect(normalizeOptionalAgentId("")).toBeUndefined();
    expect(normalizeOptionalAgentId("  ")).toBeUndefined();
  });
});

describe("inferLegacyName", () => {
  it("uses first line of systemEvent text", () => {
    const name = inferLegacyName({
      payload: { kind: "systemEvent", text: "Ship checklist\nmore details" },
    });
    expect(name).toBe("Ship checklist");
  });

  it("uses first line of agentTurn message", () => {
    const name = inferLegacyName({
      payload: { kind: "agentTurn", message: "Send reminder" },
    });
    expect(name).toBe("Send reminder");
  });

  it("falls back to cron expression", () => {
    const name = inferLegacyName({
      schedule: { kind: "cron", expr: "0 9 * * *" },
      payload: { kind: "systemEvent", text: "" },
    });
    expect(name).toBe("Cron: 0 9 * * *");
  });

  it("falls back to every interval", () => {
    const name = inferLegacyName({
      schedule: { kind: "every", everyMs: 60000 },
      payload: { kind: "systemEvent", text: "" },
    });
    expect(name).toBe("Every: 60000ms");
  });

  it("falls back to 'One-shot' for at schedule", () => {
    const name = inferLegacyName({
      schedule: { kind: "at" },
      payload: { kind: "systemEvent", text: "" },
    });
    expect(name).toBe("One-shot");
  });

  it("falls back to 'Cron job' as default", () => {
    const name = inferLegacyName({
      payload: { kind: "systemEvent", text: "" },
    });
    expect(name).toBe("Cron job");
  });

  it("truncates long text names", () => {
    const longText = "a".repeat(100);
    const name = inferLegacyName({
      payload: { kind: "systemEvent", text: longText },
    });
    expect(name.length).toBeLessThanOrEqual(60);
  });
});

describe("normalizePayloadToSystemText", () => {
  it("returns text for systemEvent payload", () => {
    expect(
      normalizePayloadToSystemText({ kind: "systemEvent", text: "  hello  " } as Parameters<
        typeof normalizePayloadToSystemText
      >[0]),
    ).toBe("hello");
  });

  it("returns message for agentTurn payload", () => {
    expect(
      normalizePayloadToSystemText({ kind: "agentTurn", message: "  task  " } as Parameters<
        typeof normalizePayloadToSystemText
      >[0]),
    ).toBe("task");
  });
});

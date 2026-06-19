import { describe, expect, it } from "vitest";
import {
  isAcpSessionKey,
  isSubagentSessionKey,
  parseAgentSessionKey,
  resolveThreadParentSessionKey,
} from "./session-key-utils.js";

describe("parseAgentSessionKey", () => {
  it("parses a valid agent session key", () => {
    const result = parseAgentSessionKey("agent:main:telegram:123");
    expect(result).toEqual({ agentId: "main", rest: "telegram:123" });
  });

  it("returns null for empty/null/undefined", () => {
    expect(parseAgentSessionKey("")).toBeNull();
    expect(parseAgentSessionKey(null)).toBeNull();
    expect(parseAgentSessionKey(undefined)).toBeNull();
    expect(parseAgentSessionKey("  ")).toBeNull();
  });

  it("returns null when fewer than 3 parts", () => {
    expect(parseAgentSessionKey("agent:main")).toBeNull();
    expect(parseAgentSessionKey("agent")).toBeNull();
  });

  it("returns null when prefix is not 'agent'", () => {
    expect(parseAgentSessionKey("session:main:rest")).toBeNull();
  });

  it("preserves multi-colon rest", () => {
    const result = parseAgentSessionKey("agent:ops:sub:agent:extra");
    expect(result).toEqual({ agentId: "ops", rest: "sub:agent:extra" });
  });
});

describe("isSubagentSessionKey", () => {
  it("detects bare subagent: prefix", () => {
    expect(isSubagentSessionKey("subagent:task-1")).toBe(true);
  });

  it("detects subagent in agent-prefixed key", () => {
    expect(isSubagentSessionKey("agent:main:subagent:task-1")).toBe(true);
  });

  it("is case-insensitive", () => {
    expect(isSubagentSessionKey("SubAgent:task-1")).toBe(true);
    expect(isSubagentSessionKey("agent:main:SubAgent:task-1")).toBe(true);
  });

  it("returns false for non-subagent keys", () => {
    expect(isSubagentSessionKey("agent:main:telegram:123")).toBe(false);
    expect(isSubagentSessionKey("")).toBe(false);
    expect(isSubagentSessionKey(null)).toBe(false);
  });
});

describe("isAcpSessionKey", () => {
  it("detects bare acp: prefix", () => {
    expect(isAcpSessionKey("acp:client-1")).toBe(true);
  });

  it("detects acp in agent-prefixed key", () => {
    expect(isAcpSessionKey("agent:main:acp:client-1")).toBe(true);
  });

  it("is case-insensitive", () => {
    expect(isAcpSessionKey("ACP:foo")).toBe(true);
  });

  it("returns false for non-acp keys", () => {
    expect(isAcpSessionKey("agent:main:telegram:123")).toBe(false);
    expect(isAcpSessionKey("")).toBe(false);
    expect(isAcpSessionKey(null)).toBe(false);
  });
});

describe("resolveThreadParentSessionKey", () => {
  it("extracts parent from :thread: marker", () => {
    expect(resolveThreadParentSessionKey("discord:guild:123:thread:456")).toBe("discord:guild:123");
  });

  it("extracts parent from :topic: marker", () => {
    expect(resolveThreadParentSessionKey("slack:chan:topic:t1")).toBe("slack:chan");
  });

  it("uses last marker when multiple exist", () => {
    expect(resolveThreadParentSessionKey("a:thread:b:thread:c")).toBe("a:thread:b");
  });

  it("is case-insensitive", () => {
    expect(resolveThreadParentSessionKey("parent:Thread:child")).toBe("parent");
  });

  it("returns null for no marker", () => {
    expect(resolveThreadParentSessionKey("telegram:123")).toBeNull();
  });

  it("returns null for empty/null/undefined", () => {
    expect(resolveThreadParentSessionKey("")).toBeNull();
    expect(resolveThreadParentSessionKey(null)).toBeNull();
    expect(resolveThreadParentSessionKey(undefined)).toBeNull();
  });

  it("returns null when marker is at position 0", () => {
    expect(resolveThreadParentSessionKey(":thread:child")).toBeNull();
  });
});

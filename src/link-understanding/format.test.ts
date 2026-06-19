import { describe, expect, it } from "vitest";
import { formatLinkUnderstandingBody } from "./format.js";

describe("formatLinkUnderstandingBody", () => {
  it("returns body when outputs are empty", () => {
    expect(formatLinkUnderstandingBody({ body: "hello", outputs: [] })).toBe("hello");
  });

  it("returns empty string when body is undefined and outputs are empty", () => {
    expect(formatLinkUnderstandingBody({ outputs: [] })).toBe("");
  });

  it("returns joined outputs when body is empty", () => {
    const result = formatLinkUnderstandingBody({ body: "", outputs: ["summary1", "summary2"] });
    expect(result).toBe("summary1\nsummary2");
  });

  it("returns joined outputs when body is undefined", () => {
    const result = formatLinkUnderstandingBody({ outputs: ["only output"] });
    expect(result).toBe("only output");
  });

  it("appends outputs to body with double newline", () => {
    const result = formatLinkUnderstandingBody({
      body: "original text",
      outputs: ["link summary"],
    });
    expect(result).toBe("original text\n\nlink summary");
  });

  it("filters empty and whitespace-only outputs", () => {
    const result = formatLinkUnderstandingBody({
      body: "text",
      outputs: ["  ", "", "valid output"],
    });
    expect(result).toBe("text\n\nvalid output");
  });

  it("trims whitespace from outputs", () => {
    const result = formatLinkUnderstandingBody({
      body: "text",
      outputs: ["  trimmed  "],
    });
    expect(result).toBe("text\n\ntrimmed");
  });
});

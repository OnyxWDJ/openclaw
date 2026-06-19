import { describe, expect, it } from "vitest";
import { convertMarkdownTables } from "./tables.js";

describe("convertMarkdownTables", () => {
  it("returns input unchanged when mode is off", () => {
    const md = "| A | B |\n|---|---|\n| 1 | 2 |";
    expect(convertMarkdownTables(md, "off")).toBe(md);
  });

  it("returns empty string for empty input", () => {
    expect(convertMarkdownTables("", "bullets")).toBe("");
  });

  it("returns input unchanged when there are no tables", () => {
    const md = "# Heading\n\nSome paragraph text.";
    expect(convertMarkdownTables(md, "bullets")).toBe(md);
  });

  it("converts tables with bullets mode", () => {
    const md = "| Name | Age |\n|------|-----|\n| Alice | 30 |";
    const result = convertMarkdownTables(md, "bullets");
    expect(result).not.toContain("|---");
    expect(result).toContain("Alice");
    expect(result).toContain("30");
  });

  it("converts tables with code mode", () => {
    const md = "| Name | Age |\n|------|-----|\n| Alice | 30 |";
    const result = convertMarkdownTables(md, "code");
    expect(result).toContain("Alice");
    expect(result).toContain("30");
  });
});

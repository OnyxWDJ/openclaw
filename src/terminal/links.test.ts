import { describe, expect, it } from "vitest";
import { DOCS_ROOT, formatDocsLink, formatDocsRootLink } from "./links.js";

describe("formatDocsLink", () => {
  it("builds a docs URL from a relative path", () => {
    const result = formatDocsLink("/start/getting-started", undefined, { force: false });
    expect(result).toContain(`${DOCS_ROOT}/start/getting-started`);
  });

  it("prepends slash if missing", () => {
    const result = formatDocsLink("start/getting-started", undefined, { force: false });
    expect(result).toContain(`${DOCS_ROOT}/start/getting-started`);
  });

  it("passes through absolute URLs", () => {
    const result = formatDocsLink("https://custom.example/page", undefined, { force: false });
    expect(result).toContain("https://custom.example/page");
  });

  it("uses custom label in TTY mode", () => {
    const result = formatDocsLink("/start", "Get Started", { force: true });
    expect(result).toContain("Get Started");
  });

  it("falls back to URL in non-TTY mode", () => {
    const result = formatDocsLink("/start", "Get Started", { force: false });
    expect(result).toContain(`${DOCS_ROOT}/start`);
  });

  it("uses fallback option", () => {
    const result = formatDocsLink("/page", undefined, { fallback: "see docs", force: false });
    expect(result).toBe("see docs");
  });
});

describe("formatDocsRootLink", () => {
  it("includes the docs root URL", () => {
    const result = formatDocsRootLink();
    expect(result).toContain(DOCS_ROOT);
  });

  it("uses custom label in TTY mode", () => {
    const result = formatDocsLink(DOCS_ROOT, "Docs", { force: true });
    expect(result).toContain("Docs");
  });
});

import { afterEach, describe, expect, it, vi } from "vitest";
import { emitSessionTranscriptUpdate, onSessionTranscriptUpdate } from "./transcript-events.js";

describe("session transcript events", () => {
  afterEach(() => {
    // clean-up is handled by unsubscribing in tests
  });

  it("notifies listeners on emit", () => {
    const listener = vi.fn();
    const unsub = onSessionTranscriptUpdate(listener);

    emitSessionTranscriptUpdate("/path/to/session.jsonl");
    expect(listener).toHaveBeenCalledWith({ sessionFile: "/path/to/session.jsonl" });

    unsub();
  });

  it("trims the session file path", () => {
    const listener = vi.fn();
    const unsub = onSessionTranscriptUpdate(listener);

    emitSessionTranscriptUpdate("  /path/to/session.jsonl  ");
    expect(listener).toHaveBeenCalledWith({ sessionFile: "/path/to/session.jsonl" });

    unsub();
  });

  it("does not emit for empty paths", () => {
    const listener = vi.fn();
    const unsub = onSessionTranscriptUpdate(listener);

    emitSessionTranscriptUpdate("");
    emitSessionTranscriptUpdate("   ");
    expect(listener).not.toHaveBeenCalled();

    unsub();
  });

  it("stops notifying after unsubscribe", () => {
    const listener = vi.fn();
    const unsub = onSessionTranscriptUpdate(listener);

    emitSessionTranscriptUpdate("/first.jsonl");
    expect(listener).toHaveBeenCalledTimes(1);

    unsub();
    emitSessionTranscriptUpdate("/second.jsonl");
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it("supports multiple listeners", () => {
    const listener1 = vi.fn();
    const listener2 = vi.fn();
    const unsub1 = onSessionTranscriptUpdate(listener1);
    const unsub2 = onSessionTranscriptUpdate(listener2);

    emitSessionTranscriptUpdate("/path.jsonl");
    expect(listener1).toHaveBeenCalledTimes(1);
    expect(listener2).toHaveBeenCalledTimes(1);

    unsub1();
    unsub2();
  });
});

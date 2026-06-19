import { resolveFetch } from "./fetch.js";

/**
 * Wraps a fetch call with an AbortController-based timeout.
 *
 * Consolidates the identical `fetchWithTimeout` helpers previously duplicated
 * across telegram/probe, telegram/audit, discord/probe, signal/client,
 * media-understanding/providers/shared, and infra/update-check.
 */
export async function fetchWithTimeout(
  url: string,
  init: RequestInit | undefined,
  timeoutMs: number,
  fetchFn?: typeof fetch,
): Promise<Response> {
  const fetchImpl = resolveFetch(fetchFn) ?? fetch;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), Math.max(1, timeoutMs));
  try {
    return await fetchImpl(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Race a promise against a timeout. Rejects with an Error if the timeout fires
 * first.
 *
 * Consolidates the identical `withTimeout` helpers previously duplicated
 * across slack/probe, line/probe, infra/archive, node-host/runner, and
 * agents/model-scan.
 */
export async function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number,
  label?: string,
): Promise<T> {
  if (!timeoutMs || timeoutMs <= 0) {
    return promise;
  }
  let timer: ReturnType<typeof setTimeout> | null = null;
  const timeout = new Promise<T>((_, reject) => {
    timer = setTimeout(
      () => reject(new Error(label ? `${label} timed out after ${timeoutMs}ms` : "timeout")),
      timeoutMs,
    );
  });
  return Promise.race([promise, timeout]).finally(() => {
    if (timer) {
      clearTimeout(timer);
    }
  });
}

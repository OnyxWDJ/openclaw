import type { OpenClawConfig } from "openclaw/plugin-sdk";
import {
  normalizeAccountId,
  listConfiguredAccountIds,
  listAccountIdsWithDefault,
  resolveDefaultFromList,
  mergeAccountConfig,
  isAccountEnabled,
  listEnabledAccounts,
} from "openclaw/plugin-sdk";
import { normalizeBlueBubblesServerUrl, type BlueBubblesAccountConfig } from "./types.js";

export type ResolvedBlueBubblesAccount = {
  accountId: string;
  enabled: boolean;
  name?: string;
  config: BlueBubblesAccountConfig;
  configured: boolean;
  baseUrl?: string;
};

export function listBlueBubblesAccountIds(cfg: OpenClawConfig): string[] {
  return listAccountIdsWithDefault(listConfiguredAccountIds(cfg.channels?.bluebubbles?.accounts));
}

export function resolveDefaultBlueBubblesAccountId(cfg: OpenClawConfig): string {
  return resolveDefaultFromList(listBlueBubblesAccountIds(cfg));
}

export function resolveBlueBubblesAccount(params: {
  cfg: OpenClawConfig;
  accountId?: string | null;
}): ResolvedBlueBubblesAccount {
  const accountId = normalizeAccountId(params.accountId);
  const merged = mergeAccountConfig<BlueBubblesAccountConfig>(
    params.cfg.channels?.bluebubbles as Record<string, unknown>,
    accountId,
  );
  // Preserve channel-specific chunkMode default
  if (!merged.chunkMode) {
    merged.chunkMode = "length";
  }
  const enabled = isAccountEnabled(params.cfg.channels?.bluebubbles, merged);
  const serverUrl = merged.serverUrl?.trim();
  const password = merged.password?.trim();
  const configured = Boolean(serverUrl && password);
  const baseUrl = serverUrl ? normalizeBlueBubblesServerUrl(serverUrl) : undefined;
  return {
    accountId,
    enabled,
    name: merged.name?.trim() || undefined,
    config: merged,
    configured,
    baseUrl,
  };
}

export function listEnabledBlueBubblesAccounts(cfg: OpenClawConfig): ResolvedBlueBubblesAccount[] {
  return listEnabledAccounts(listBlueBubblesAccountIds(cfg), (accountId) =>
    resolveBlueBubblesAccount({ cfg, accountId }),
  );
}

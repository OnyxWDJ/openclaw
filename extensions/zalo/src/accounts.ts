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
import type { ResolvedZaloAccount, ZaloAccountConfig, ZaloConfig } from "./types.js";
import { resolveZaloToken } from "./token.js";

export function listZaloAccountIds(cfg: OpenClawConfig): string[] {
  return listAccountIdsWithDefault(
    listConfiguredAccountIds((cfg.channels?.zalo as ZaloConfig | undefined)?.accounts),
  );
}

export function resolveDefaultZaloAccountId(cfg: OpenClawConfig): string {
  const zaloConfig = cfg.channels?.zalo as ZaloConfig | undefined;
  if (zaloConfig?.defaultAccount?.trim()) {
    return zaloConfig.defaultAccount.trim();
  }
  return resolveDefaultFromList(listZaloAccountIds(cfg));
}

export function resolveZaloAccount(params: {
  cfg: OpenClawConfig;
  accountId?: string | null;
}): ResolvedZaloAccount {
  const accountId = normalizeAccountId(params.accountId);
  const merged = mergeAccountConfig<ZaloAccountConfig>(
    params.cfg.channels?.zalo as Record<string, unknown>,
    accountId,
  );
  const enabled = isAccountEnabled(params.cfg.channels?.zalo as { enabled?: boolean }, merged);
  const tokenResolution = resolveZaloToken(
    params.cfg.channels?.zalo as ZaloConfig | undefined,
    accountId,
  );

  return {
    accountId,
    name: merged.name?.trim() || undefined,
    enabled,
    token: tokenResolution.token,
    tokenSource: tokenResolution.source,
    config: merged,
  };
}

export function listEnabledZaloAccounts(cfg: OpenClawConfig): ResolvedZaloAccount[] {
  return listEnabledAccounts(listZaloAccountIds(cfg), (accountId) =>
    resolveZaloAccount({ cfg, accountId }),
  );
}

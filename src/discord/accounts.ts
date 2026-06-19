import type { OpenClawConfig } from "../config/config.js";
import type { DiscordAccountConfig } from "../config/types.js";
import {
  listConfiguredAccountIds,
  listAccountIdsWithDefault,
  resolveDefaultFromList,
  mergeAccountConfig,
  isAccountEnabled,
  listEnabledAccounts,
} from "../channels/account-helpers.js";
import { normalizeAccountId } from "../routing/session-key.js";
import { resolveDiscordToken } from "./token.js";

export type ResolvedDiscordAccount = {
  accountId: string;
  enabled: boolean;
  name?: string;
  token: string;
  tokenSource: "env" | "config" | "none";
  config: DiscordAccountConfig;
};

export function listDiscordAccountIds(cfg: OpenClawConfig): string[] {
  return listAccountIdsWithDefault(listConfiguredAccountIds(cfg.channels?.discord?.accounts));
}

export function resolveDefaultDiscordAccountId(cfg: OpenClawConfig): string {
  return resolveDefaultFromList(listDiscordAccountIds(cfg));
}

export function resolveDiscordAccount(params: {
  cfg: OpenClawConfig;
  accountId?: string | null;
}): ResolvedDiscordAccount {
  const accountId = normalizeAccountId(params.accountId);
  const merged = mergeAccountConfig<DiscordAccountConfig>(
    params.cfg.channels?.discord as Record<string, unknown>,
    accountId,
  );
  const enabled = isAccountEnabled(params.cfg.channels?.discord, merged);
  const tokenResolution = resolveDiscordToken(params.cfg, { accountId });
  return {
    accountId,
    enabled,
    name: merged.name?.trim() || undefined,
    token: tokenResolution.token,
    tokenSource: tokenResolution.source,
    config: merged,
  };
}

export function listEnabledDiscordAccounts(cfg: OpenClawConfig): ResolvedDiscordAccount[] {
  return listEnabledAccounts(listDiscordAccountIds(cfg), (accountId) =>
    resolveDiscordAccount({ cfg, accountId }),
  );
}

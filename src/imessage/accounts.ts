import type { OpenClawConfig } from "../config/config.js";
import type { IMessageAccountConfig } from "../config/types.js";
import {
  listConfiguredAccountIds,
  listAccountIdsWithDefault,
  resolveDefaultFromList,
  mergeAccountConfig,
  listEnabledAccounts,
} from "../channels/account-helpers.js";
import { normalizeAccountId } from "../routing/session-key.js";

export type ResolvedIMessageAccount = {
  accountId: string;
  enabled: boolean;
  name?: string;
  config: IMessageAccountConfig;
  configured: boolean;
};

export function listIMessageAccountIds(cfg: OpenClawConfig): string[] {
  return listAccountIdsWithDefault(listConfiguredAccountIds(cfg.channels?.imessage?.accounts));
}

export function resolveDefaultIMessageAccountId(cfg: OpenClawConfig): string {
  return resolveDefaultFromList(listIMessageAccountIds(cfg));
}

export function resolveIMessageAccount(params: {
  cfg: OpenClawConfig;
  accountId?: string | null;
}): ResolvedIMessageAccount {
  const accountId = normalizeAccountId(params.accountId);
  const merged = mergeAccountConfig<IMessageAccountConfig>(
    params.cfg.channels?.imessage as Record<string, unknown>,
    accountId,
  );
  const baseEnabled = params.cfg.channels?.imessage?.enabled !== false;
  const accountEnabled = merged.enabled !== false;
  const configured = Boolean(
    merged.cliPath?.trim() ||
    merged.dbPath?.trim() ||
    merged.service ||
    merged.region?.trim() ||
    (merged.allowFrom && merged.allowFrom.length > 0) ||
    (merged.groupAllowFrom && merged.groupAllowFrom.length > 0) ||
    merged.dmPolicy ||
    merged.groupPolicy ||
    typeof merged.includeAttachments === "boolean" ||
    typeof merged.mediaMaxMb === "number" ||
    typeof merged.textChunkLimit === "number" ||
    (merged.groups && Object.keys(merged.groups).length > 0),
  );
  return {
    accountId,
    enabled: baseEnabled && accountEnabled,
    name: merged.name?.trim() || undefined,
    config: merged,
    configured,
  };
}

export function listEnabledIMessageAccounts(cfg: OpenClawConfig): ResolvedIMessageAccount[] {
  return listEnabledAccounts(listIMessageAccountIds(cfg), (accountId) =>
    resolveIMessageAccount({ cfg, accountId }),
  );
}

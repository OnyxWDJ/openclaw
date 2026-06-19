import { DEFAULT_ACCOUNT_ID } from "../routing/session-key.js";

/**
 * Base shape every resolved account includes. Channel-specific resolvers
 * extend this with token fields, config overrides, etc.
 */
export type BaseResolvedAccount = {
  accountId: string;
  enabled: boolean;
  name?: string;
};

// Minimal shape expected from a channel's account config object.
type AccountConfigLike = { enabled?: boolean; name?: string };

/**
 * Extract configured account IDs from a channel's `accounts` record.
 *
 * Consolidates the identical `listConfiguredAccountIds` helper previously
 * duplicated in every channel's accounts.ts.
 */
export function listConfiguredAccountIds(
  accounts: Record<string, unknown> | undefined | null,
): string[] {
  if (!accounts || typeof accounts !== "object") {
    return [];
  }
  return Object.keys(accounts).filter(Boolean);
}

/**
 * Return sorted account IDs, falling back to `[DEFAULT_ACCOUNT_ID]` when no
 * accounts are configured.
 */
export function listAccountIdsWithDefault(configuredIds: string[]): string[] {
  if (configuredIds.length === 0) {
    return [DEFAULT_ACCOUNT_ID];
  }
  return configuredIds.toSorted((a, b) => a.localeCompare(b));
}

/**
 * Pick the default account from a sorted list of IDs.
 * Prefers `DEFAULT_ACCOUNT_ID` if present, otherwise the first ID.
 */
export function resolveDefaultFromList(ids: string[]): string {
  if (ids.includes(DEFAULT_ACCOUNT_ID)) {
    return DEFAULT_ACCOUNT_ID;
  }
  return ids[0] ?? DEFAULT_ACCOUNT_ID;
}

/**
 * Look up a single account's config from the accounts record.
 */
export function resolveAccountConfig<T>(
  accounts: Record<string, unknown> | undefined | null,
  accountId: string,
): T | undefined {
  if (!accounts || typeof accounts !== "object") {
    return undefined;
  }
  return accounts[accountId] as T | undefined;
}

/**
 * Merge base channel config with per-account overrides.
 * Strips the `accounts` key from the base before spreading.
 */
export function mergeAccountConfig<T extends Record<string, unknown>>(
  channelConfig: Record<string, unknown> | undefined | null,
  accountId: string,
): T {
  const raw = (channelConfig ?? {}) as Record<string, unknown> & { accounts?: unknown };
  const { accounts: _ignored, ...base } = raw;
  const account =
    resolveAccountConfig<Record<string, unknown>>(
      raw.accounts as Record<string, unknown>,
      accountId,
    ) ?? {};
  return { ...base, ...account } as T;
}

/**
 * Check whether an account is enabled, considering both channel-level and
 * per-account `enabled` flags.
 */
export function isAccountEnabled(
  channelConfig: { enabled?: boolean } | undefined | null,
  accountConfig: AccountConfigLike | undefined | null,
): boolean {
  const baseEnabled = channelConfig?.enabled !== false;
  const accountEnabled = accountConfig?.enabled !== false;
  return baseEnabled && accountEnabled;
}

/**
 * Generic "list enabled accounts" — maps IDs through a resolver, filters by
 * `enabled`. Every channel previously had an identical 3-line version.
 */
export function listEnabledAccounts<T extends BaseResolvedAccount>(
  ids: string[],
  resolve: (accountId: string) => T,
): T[] {
  return ids.map((accountId) => resolve(accountId)).filter((account) => account.enabled);
}

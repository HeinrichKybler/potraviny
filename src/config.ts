/**
 * Konfigurace projektu Potraviny.
 * Jméno "potraviny" se používá konzistentně (package name, repo, storage klíče).
 */

// GitHub repo, ze kterého auto-update čte poslední release.
// Placeholder – uprav, pokud bude repo jinde.
export const GITHUB_OWNER = 'HeinrichKybler';
export const GITHUB_REPO = 'potraviny';

// Klíče do AsyncStorage.
export const STORAGE_KEYS = {
  list: 'potraviny:list',
  checked: 'potraviny:checked',
} as const;

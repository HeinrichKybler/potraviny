/**
 * Auto-update přes GitHub Releases (appka se instaluje sideloadem mimo Google Play).
 *
 * 1. Zavolá GitHub API a zjistí poslední release.
 * 2. Porovná verzi s aktuálně nainstalovanou (APP_VERSION).
 * 3. Vrátí UpdateInfo, pokud je novější verze dostupná.
 * 4. downloadAndInstall stáhne .apk asset a spustí systémový instalátor přes Android intent.
 */
import ReactNativeBlobUtil from 'react-native-blob-util';
import {GITHUB_OWNER, GITHUB_REPO} from '../config';
import {APP_VERSION} from '../version';
import type {UpdateInfo} from '../types';

const APK_MIME = 'application/vnd.android.package-archive';

/** Rozloží "1.2.3" / "v1.2.3" na [1,2,3]. */
function parseVersion(v: string): number[] {
  return v
    .trim()
    .replace(/^v/i, '')
    .split('.')
    .map(n => parseInt(n, 10) || 0);
}

/** true, pokud je verze `a` novější než `b`. */
export function isNewer(a: string, b: string): boolean {
  const pa = parseVersion(a);
  const pb = parseVersion(b);
  const len = Math.max(pa.length, pb.length);
  for (let i = 0; i < len; i++) {
    const x = pa[i] ?? 0;
    const y = pb[i] ?? 0;
    if (x > y) {
      return true;
    }
    if (x < y) {
      return false;
    }
  }
  return false;
}

interface GithubAsset {
  name: string;
  browser_download_url: string;
}
interface GithubRelease {
  tag_name: string;
  name: string;
  body: string;
  assets: GithubAsset[];
}

/**
 * Zjistí, jestli je dostupná novější verze.
 * Vrací UpdateInfo pokud ano, jinak null. Chyby sítě promítá výjimkou.
 */
export async function checkForUpdate(): Promise<UpdateInfo | null> {
  const url = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/releases/latest`;
  const res = await fetch(url, {
    headers: {Accept: 'application/vnd.github+json'},
  });
  if (!res.ok) {
    // 404 = zatím žádný release; bereme jako "není novější verze".
    if (res.status === 404) {
      return null;
    }
    throw new Error(`GitHub API vrátilo ${res.status}`);
  }

  const data = (await res.json()) as GithubRelease;
  const latest = data.tag_name;
  if (!isNewer(latest, APP_VERSION)) {
    return null;
  }

  const apk = data.assets.find(a => a.name.toLowerCase().endsWith('.apk'));
  if (!apk) {
    // Novější tag, ale bez APK assetu – instalovat nemáme co.
    return null;
  }

  return {
    version: latest.replace(/^v/i, ''),
    notes: data.body ?? '',
    apkUrl: apk.browser_download_url,
  };
}

/**
 * Stáhne APK a spustí systémový instalátor.
 * Vyžaduje oprávnění REQUEST_INSTALL_PACKAGES a povolení "instalace neznámých aplikací".
 */
export async function downloadAndInstall(
  apkUrl: string,
  onProgress?: (received: number, total: number) => void,
): Promise<void> {
  if (!apkUrl) {
    throw new Error('Chybí odkaz na APK.');
  }

  // Cache dir je pokrytý FileProviderem blob-utilu, takže z něj jde spustit instalace.
  const dest = `${ReactNativeBlobUtil.fs.dirs.CacheDir}/potraviny-update.apk`;

  // Smaž případný zbytek z minula (jinak by fetch mohl selhat na existující cestě).
  try {
    if (await ReactNativeBlobUtil.fs.exists(dest)) {
      await ReactNativeBlobUtil.fs.unlink(dest);
    }
  } catch {
    // ignorujeme – když nejde smazat, fetch to případně přepíše
  }

  const task = ReactNativeBlobUtil.config({path: dest}).fetch('GET', apkUrl);

  if (onProgress) {
    task.progress((received, total) =>
      onProgress(Number(received), Number(total)),
    );
  }

  const result = await task;

  // blob-util fetch neháže výjimku na HTTP chybu – musíme status zkontrolovat sami.
  const status = result.info()?.status ?? 0;
  if (status < 200 || status >= 300) {
    throw new Error(`Stažení selhalo (HTTP ${status}).`);
  }

  const path = result.path();
  const size = await ReactNativeBlobUtil.fs.stat(path).then(s => Number(s.size));
  if (!size || size < 1024) {
    throw new Error('Stažený soubor je poškozený (prázdný).');
  }

  // Spustí instalátor. actionViewIntent interně vyřeší content:// URI přes FileProvider.
  await ReactNativeBlobUtil.android.actionViewIntent(path, APK_MIME);
}

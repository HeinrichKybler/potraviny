#!/usr/bin/env node
/**
 * Release skript appky Potraviny.
 *
 * Zbuildí release APK a vytvoří / aktualizuje GitHub Release s APK jako assetem,
 * aby ho auto-update mechanismus (src/services/update.ts) našel.
 *
 * Analogie k `electron-builder --publish always` u ostatních projektů, ale pro
 * React Native Android: Gradle build + `gh` CLI publish.
 *
 * Předpoklady:
 *   - nainstalovaný Android toolchain (JDK, Android SDK) pro `gradlew assembleRelease`
 *   - `gh` CLI přihlášené (gh auth login) s právem vytvářet releasy v cílovém repu
 *
 * Verzi bere z package.json (bump verze řeší release-manager před spuštěním).
 */
import {execFileSync, execSync} from 'node:child_process';
import {existsSync, mkdirSync, copyFileSync, readFileSync, writeFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');
const isWindows = process.platform === 'win32';

function log(msg) {
  console.log(`[release] ${msg}`);
}
function fail(msg) {
  console.error(`[release] CHYBA: ${msg}`);
  process.exit(1);
}

// --- Verze z package.json ---
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const version = pkg.version;
if (!/^\d+\.\d+\.\d+$/.test(version)) {
  fail(`Neočekávaný formát verze v package.json: "${version}" (čekám x.y.z)`);
}
const tag = `v${version}`;
const owner = 'HeinrichKybler';
const repo = 'potraviny';
log(`Verze ${version} (tag ${tag}), repo ${owner}/${repo}`);

// --- Kontrola gh CLI ---
try {
  execSync('gh --version', {stdio: 'ignore'});
} catch {
  fail('`gh` CLI není dostupné. Nainstaluj GitHub CLI a přihlas se: gh auth login');
}

// --- Sync verze do build.gradle (versionName + monotónní versionCode) ---
const gradlePath = join(root, 'android', 'app', 'build.gradle');
let gradle = readFileSync(gradlePath, 'utf8');
const [maj, min, pat] = version.split('.').map(Number);
const versionCode = maj * 10000 + min * 100 + pat; // 1.0.0 -> 10000
gradle = gradle.replace(/versionName\s+"[^"]*"/, `versionName "${version}"`);
gradle = gradle.replace(/versionCode\s+\d+/, `versionCode ${versionCode}`);
writeFileSync(gradlePath, gradle);
log(`build.gradle: versionName ${version}, versionCode ${versionCode}`);

// --- Build APK ---
log('Buildím release APK (gradlew assembleRelease)…');
const androidDir = join(root, 'android');
const gradlew = isWindows ? 'gradlew.bat' : './gradlew';
try {
  execSync(`${gradlew} assembleRelease`, {
    cwd: androidDir,
    stdio: 'inherit',
  });
} catch {
  fail('Gradle build selhal. Je nainstalovaný Android toolchain (JDK + Android SDK)?');
}

const apkSrc = join(
  androidDir,
  'app',
  'build',
  'outputs',
  'apk',
  'release',
  'app-release.apk',
);
if (!existsSync(apkSrc)) {
  fail(`APK nenalezeno: ${apkSrc}`);
}

// Přejmenuj na potraviny-<version>.apk (bez mezer) do dist/.
const distDir = join(root, 'dist');
mkdirSync(distDir, {recursive: true});
const apkOut = join(distDir, `potraviny-${version}.apk`);
copyFileSync(apkSrc, apkOut);
log(`APK připraveno: ${apkOut}`);

// --- Vytvoř / aktualizuj GitHub Release ---
function gh(args) {
  return execFileSync('gh', args, {cwd: root, stdio: 'inherit'});
}

let releaseExists = false;
try {
  execFileSync('gh', ['release', 'view', tag, '--repo', `${owner}/${repo}`], {
    stdio: 'ignore',
  });
  releaseExists = true;
} catch {
  releaseExists = false;
}

if (releaseExists) {
  log(`Release ${tag} existuje – nahrávám APK (--clobber).`);
  gh([
    'release',
    'upload',
    tag,
    apkOut,
    '--repo',
    `${owner}/${repo}`,
    '--clobber',
  ]);
} else {
  log(`Vytvářím nový release ${tag}.`);
  gh([
    'release',
    'create',
    tag,
    apkOut,
    '--repo',
    `${owner}/${repo}`,
    '--title',
    `Potraviny ${version}`,
    '--notes',
    `Release ${version}`,
  ]);
}

log(`Hotovo. Release ${tag} má připojené potraviny-${version}.apk`);

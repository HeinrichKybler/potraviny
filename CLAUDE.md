# Potraviny – nákupní checklist appka

Osobní nákupní checklist. Uživatel naimportuje JSON se seznamem nákupu, appka
vytvoří záložky podle obchodů a v nich checklist položek s cenou.

## Stack
React Native CLI (NE Expo), TypeScript, Android only, sideload mimo Google Play.

## Datový formát importu
JSON: `{ list_name, items: [{ name, amount, unit, price, store }] }`
Nový import vždy úplně nahradí předchozí seznam – žádná historie, žádné verzování seznamů.

## Paleta (Violet Neon)
- Pozadí appky: `#060508`
- Pozadí karet/položek: `#120D1F` / `#1A1224`
- Neaktivní záložky: `#2A1650`
- Akcent/aktivní prvky: `#6B1FA8` až `#9B2FD4`
- Zvýraznění cen a aktivních prvků: `#CC44FF`
- Primární text: `#EEEDFE`
- Sekundární/ztlumený text: `#8A7FA8`

Sans-serif font, zaoblené rohy karet (~10–12px), žádné gradienty ani stíny, ploché plochy.
(Paleta žije v kódu v `src/theme/palette.ts` – tam sahej, ne do jednotlivých komponent.)

## Konvence
- Po dokončení sady funkcí: zvyš verzi v `package.json` a spusť release skript.
- Neukončuj práci samostatným `npm run build` – o build se stará release skript (`npm run release`).
- Auto-update appky čte GitHub Releases repa `HeinrichKybler/potraviny`.
- Odškrtnutá položka checklistu = nižší kontrast, NIKDY přeškrtnutí/strikethrough.

## Struktura
```
src/
  components/   UI prvky (StoreTabs, ChecklistItemRow, StoreSummary, PrimaryButton)
  screens/      HomeScreen, SettingsModal
  services/     import.ts (file picker + parse), update.ts (GitHub Releases)
  storage/      storage.ts (AsyncStorage perzistence)
  theme/        palette.ts
  types/        datové typy
  utils/        format.ts (cena, odvození obchodů)
  config.ts     repo owner/name, storage klíče
  version.ts    APP_VERSION (čte se z package.json)
scripts/
  release.mjs   build APK + GitHub Release přes gh CLI
```

## Verze / release
- Verze appky za běhu se čte z `package.json` (`src/version.ts`). Release skript zároveň
  synchronizuje `versionName`/`versionCode` v `android/app/build.gradle`.
- **Primární release je v cloudu přes GitHub Actions** (`.github/workflows/release.yml`) –
  runner má Android SDK, takže lokální toolchain není potřeba. Workflow spustí `npm run release`.
  Trigger: záložka Actions → „Release" → Run workflow, nebo push tagu `v*`.
- `npm run release` = Gradle build release APK + vytvoření/aktualizace GitHub Release s APK
  assetem (`potraviny-<verze>.apk`). Lokálně vyžaduje Android toolchain a přihlášené `gh` CLI;
  v CI je obojí k dispozici (gh přes `GH_TOKEN`).
- Release build je podepsaný `android/app/debug.keystore` (verzovaný v repu) → konzistentní
  podpis pro všechny buildy, takže se update instaluje přes předchozí verzi.

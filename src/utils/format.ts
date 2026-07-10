/**
 * Pomocné funkce pro formátování a odvození dat ze seznamu.
 */
import type {ListItem} from '../types';

/** Cena ve formátu "24,90 Kč". */
export function formatPrice(value: number): string {
  return `${value.toFixed(2).replace('.', ',')} Kč`;
}

/** Množství + jednotka, např. "500 g". Prázdné, pokud amount není smysluplné. */
export function formatAmount(amount: number, unit: string): string {
  if (!amount && !unit) {
    return '';
  }
  const num = Number.isInteger(amount) ? String(amount) : String(amount);
  return `${num} ${unit}`.trim();
}

/** Unikátní obchody v pořadí prvního výskytu. */
export function uniqueStores(items: ListItem[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const it of items) {
    if (!seen.has(it.store)) {
      seen.add(it.store);
      result.push(it.store);
    }
  }
  return result;
}

/** Položky patřící danému obchodu. */
export function itemsForStore(items: ListItem[], store: string): ListItem[] {
  return items.filter(it => it.store === store);
}

/** Součet cen položek. */
export function sumPrice(items: ListItem[]): number {
  return items.reduce((acc, it) => acc + (it.price || 0), 0);
}

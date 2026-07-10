/**
 * Datové typy appky Potraviny.
 */

/** Jedna položka tak, jak přijde v importovaném JSON. */
export interface ImportedItem {
  name: string;
  amount: number;
  unit: string;
  price: number;
  store: string;
}

/** Kořen importovaného JSON. */
export interface ImportedList {
  list_name: string;
  items: ImportedItem[];
}

/** Položka po importu – obohacená o stabilní id pro perzistenci zaškrtnutí. */
export interface ListItem extends ImportedItem {
  id: string;
}

/** Seznam uložený lokálně. */
export interface ShoppingList {
  list_name: string;
  items: ListItem[];
}

/** Mapa id položky -> zaškrtnuto. */
export type CheckedState = Record<string, boolean>;

/** Informace o dostupné aktualizaci z GitHub Releases. */
export interface UpdateInfo {
  version: string;
  notes: string;
  apkUrl: string;
}

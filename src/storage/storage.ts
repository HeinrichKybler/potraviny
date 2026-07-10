/**
 * Lokální perzistence (AsyncStorage). Žádný cloud, žádný účet – čistě on-device.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import {STORAGE_KEYS} from '../config';
import type {CheckedState, ShoppingList} from '../types';

/** Uloží seznam. Nový import vždy úplně nahradí předchozí seznam. */
export async function saveList(list: ShoppingList): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.list, JSON.stringify(list));
}

/** Načte uložený seznam, nebo null pokud žádný není. */
export async function loadList(): Promise<ShoppingList | null> {
  const raw = await AsyncStorage.getItem(STORAGE_KEYS.list);
  if (!raw) {
    return null;
  }
  try {
    return JSON.parse(raw) as ShoppingList;
  } catch {
    return null;
  }
}

/** Uloží stav zaškrtnutí. */
export async function saveChecked(state: CheckedState): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.checked, JSON.stringify(state));
}

/** Načte stav zaškrtnutí, nebo prázdnou mapu. */
export async function loadChecked(): Promise<CheckedState> {
  const raw = await AsyncStorage.getItem(STORAGE_KEYS.checked);
  if (!raw) {
    return {};
  }
  try {
    return JSON.parse(raw) as CheckedState;
  } catch {
    return {};
  }
}

/**
 * Uloží nový seznam a zároveň resetuje zaškrtnutí.
 * Používá se při importu – nový seznam začíná s čistým checklistem.
 */
export async function replaceList(list: ShoppingList): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.list, JSON.stringify(list));
  await AsyncStorage.setItem(STORAGE_KEYS.checked, JSON.stringify({}));
}

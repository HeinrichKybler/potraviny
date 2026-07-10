/**
 * Import nákupního seznamu z .json souboru přes systémový file picker.
 */
import {
  pick,
  keepLocalCopy,
  types,
  errorCodes,
  isErrorWithCode,
} from '@react-native-documents/picker';
import ReactNativeBlobUtil from 'react-native-blob-util';
import type {ImportedItem, ImportedList, ListItem, ShoppingList} from '../types';

/** Uživatel zrušil výběr souboru. */
export class ImportCancelled extends Error {
  constructor() {
    super('Import zrušen');
    this.name = 'ImportCancelled';
  }
}

/** Soubor nešel naparsovat nebo nemá očekávanou strukturu. */
export class ImportInvalid extends Error {}

function readFileContent(uri: string): Promise<string> {
  // keepLocalCopy vrací file:// cestu do cache, kterou blob-util umí přečíst.
  const path = decodeURIComponent(uri.replace(/^file:\/\//, ''));
  return ReactNativeBlobUtil.fs.readFile(path, 'utf8') as Promise<string>;
}

function isImportedItem(x: unknown): x is ImportedItem {
  if (typeof x !== 'object' || x === null) {
    return false;
  }
  const it = x as Record<string, unknown>;
  return (
    typeof it.name === 'string' &&
    typeof it.amount === 'number' &&
    typeof it.unit === 'string' &&
    typeof it.price === 'number' &&
    typeof it.store === 'string'
  );
}

function parseList(content: string): ShoppingList {
  let data: unknown;
  try {
    data = JSON.parse(content);
  } catch {
    throw new ImportInvalid('Soubor není platný JSON.');
  }

  if (typeof data !== 'object' || data === null) {
    throw new ImportInvalid('Neočekávaná struktura souboru.');
  }
  const obj = data as Partial<ImportedList>;
  if (!Array.isArray(obj.items)) {
    throw new ImportInvalid('Chybí pole "items".');
  }
  if (!obj.items.every(isImportedItem)) {
    throw new ImportInvalid(
      'Některá položka nemá očekávaná pole (name, amount, unit, price, store).',
    );
  }

  const items: ListItem[] = obj.items.map((it, index) => ({
    ...it,
    // Stabilní id v rámci jednoho seznamu (index stačí, seznam se nemění).
    id: `${index}`,
  }));

  return {
    list_name: typeof obj.list_name === 'string' ? obj.list_name : 'Nákup',
    items,
  };
}

/**
 * Otevře file picker, přečte a naparsuje vybraný .json.
 * Vyhazuje ImportCancelled / ImportInvalid.
 */
export async function pickAndImport(): Promise<ShoppingList> {
  let localUri: string;
  try {
    const [file] = await pick({type: [types.json, types.allFiles]});
    // content:// URI převedeme na lokální kopii v cache, ať ji jde spolehlivě přečíst.
    const [copy] = await keepLocalCopy({
      files: [{uri: file.uri, fileName: file.name ?? 'import.json'}],
      destination: 'cachesDirectory',
    });
    if (copy.status !== 'success') {
      throw new ImportInvalid('Soubor se nepodařilo načíst.');
    }
    localUri = copy.localUri;
  } catch (e) {
    if (isErrorWithCode(e) && e.code === errorCodes.OPERATION_CANCELED) {
      throw new ImportCancelled();
    }
    throw e;
  }

  const content = await readFileContent(localUri);
  return parseList(content);
}

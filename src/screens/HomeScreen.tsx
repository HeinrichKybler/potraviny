/**
 * Hlavní obrazovka: záložky obchodů + checklist aktivního obchodu.
 */
import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';

import {colors} from '../theme/palette';
import StoreTabs from '../components/StoreTabs';
import StoreSummary from '../components/StoreSummary';
import ProgressBar from '../components/ProgressBar';
import ChecklistItemRow from '../components/ChecklistItemRow';
import PrimaryButton from '../components/PrimaryButton';
import SettingsModal from './SettingsModal';

import {loadChecked, loadList, replaceList, saveChecked} from '../storage/storage';
import {ImportCancelled, ImportInvalid, pickAndImport} from '../services/import';
import {checkForUpdate, downloadAndInstall} from '../services/update';
import {
  itemsForStore,
  sumPrice,
  uniqueStores,
} from '../utils/format';
import type {CheckedState, ShoppingList, UpdateInfo} from '../types';

function HomeScreen(): React.JSX.Element {
  const [list, setList] = useState<ShoppingList | null>(null);
  const [checked, setChecked] = useState<CheckedState>({});
  const [activeStore, setActiveStore] = useState<string>('');

  const [loading, setLoading] = useState(true);
  const [importing, setImporting] = useState(false);
  const [checkingUpdate, setCheckingUpdate] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [downloadPct, setDownloadPct] = useState(0);
  const [settingsVisible, setSettingsVisible] = useState(false);

  // Odvozená data pro aktivní obchod.
  const stores = useMemo(
    () => (list ? uniqueStores(list.items) : []),
    [list],
  );
  const storeItems = useMemo(
    () => (list ? itemsForStore(list.items, activeStore) : []),
    [list, activeStore],
  );
  const subtotal = useMemo(() => sumPrice(storeItems), [storeItems]);

  // Celkový progres nákupu (napříč všemi obchody).
  const totalItems = list ? list.items.length : 0;
  const checkedCount = useMemo(
    () => (list ? list.items.filter(it => checked[it.id]).length : 0),
    [list, checked],
  );

  // Zajistí, že aktivní obchod vždy existuje v aktuálním seznamu.
  useEffect(() => {
    if (stores.length > 0 && !stores.includes(activeStore)) {
      setActiveStore(stores[0]);
    }
  }, [stores, activeStore]);

  // Načtení uloženého stavu + tichá kontrola aktualizací při startu.
  useEffect(() => {
    (async () => {
      const [savedList, savedChecked] = await Promise.all([
        loadList(),
        loadChecked(),
      ]);
      if (savedList) {
        setList(savedList);
        setChecked(savedChecked);
        const s = uniqueStores(savedList.items);
        if (s.length > 0) {
          setActiveStore(s[0]);
        }
      }
      setLoading(false);
      // Tichá kontrola – bez hlášky, pokud nic není.
      runUpdateCheck(false);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleImport = useCallback(async () => {
    setImporting(true);
    try {
      const imported = await pickAndImport();
      await replaceList(imported); // nový import vždy nahradí předchozí seznam
      setList(imported);
      setChecked({});
      const s = uniqueStores(imported.items);
      setActiveStore(s[0] ?? '');
      setSettingsVisible(false);
    } catch (e) {
      if (e instanceof ImportCancelled) {
        // uživatel zrušil – nic neděláme
      } else if (e instanceof ImportInvalid) {
        Alert.alert('Import se nezdařil', e.message);
      } else {
        Alert.alert('Import se nezdařil', 'Soubor se nepodařilo přečíst.');
      }
    } finally {
      setImporting(false);
    }
  }, []);

  const toggleItem = useCallback(
    (id: string) => {
      setChecked(prev => {
        const next = {...prev, [id]: !prev[id]};
        saveChecked(next); // fire-and-forget perzistence
        return next;
      });
    },
    [],
  );

  const startDownload = useCallback(async (info: UpdateInfo) => {
    setDownloading(true);
    setDownloadPct(0);
    try {
      await downloadAndInstall(info.apkUrl, (received, total) => {
        if (total > 0) {
          setDownloadPct(Math.round((received / total) * 100));
        }
      });
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      Alert.alert('Aktualizace se nezdařila', msg);
    } finally {
      setDownloading(false);
    }
  }, []);

  const promptUpdate = useCallback(
    (info: UpdateInfo) => {
      Alert.alert(
        'Dostupná aktualizace',
        `Verze ${info.version} je k dispozici.${
          info.notes ? `\n\n${info.notes}` : ''
        }`,
        [
          {text: 'Později', style: 'cancel'},
          {text: 'Stáhnout', onPress: () => startDownload(info)},
        ],
      );
    },
    [startDownload],
  );

  const runUpdateCheck = useCallback(
    async (manual: boolean) => {
      if (manual) {
        setCheckingUpdate(true);
      }
      try {
        const info = await checkForUpdate();
        if (info) {
          promptUpdate(info);
        } else if (manual) {
          Alert.alert('Aktualizace', 'Máte nejnovější verzi.');
        }
      } catch {
        if (manual) {
          Alert.alert('Aktualizace', 'Kontrola se nezdařila.');
        }
      } finally {
        if (manual) {
          setCheckingUpdate(false);
        }
      }
    },
    [promptUpdate],
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.centered}>
        <ActivityIndicator color={colors.accentBright} />
      </SafeAreaView>
    );
  }

  // Prázdný stav – zatím žádný seznam.
  if (!list || list.items.length === 0) {
    return (
      <SafeAreaView style={styles.centered} edges={['top', 'bottom']}>
        <Text style={styles.emptyTitle}>Potraviny</Text>
        <Text style={styles.emptySub}>
          Naimportuj JSON se seznamem nákupu a appka vytvoří záložky podle obchodů.
        </Text>
        <PrimaryButton
          label="Importovat seznam"
          onPress={handleImport}
          loading={importing}
          style={styles.emptyButton}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Horní lišta */}
      <View style={styles.topBar}>
        <Text style={styles.listName} numberOfLines={1}>
          Nákup
        </Text>
        <TouchableOpacity
          onPress={() => setSettingsVisible(true)}
          hitSlop={12}
          style={styles.gear}>
          <Text style={styles.gearIcon}>⚙︎</Text>
        </TouchableOpacity>
      </View>

      <ProgressBar checked={checkedCount} total={totalItems} />
      <StoreTabs stores={stores} active={activeStore} onSelect={setActiveStore} />
      <StoreSummary count={storeItems.length} subtotal={subtotal} />

      <FlatList
        data={storeItems}
        keyExtractor={it => it.id}
        renderItem={({item}) => (
          <ChecklistItemRow
            item={item}
            checked={!!checked[item.id]}
            onToggle={toggleItem}
          />
        )}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />

      <SettingsModal
        visible={settingsVisible}
        onClose={() => setSettingsVisible(false)}
        onImport={handleImport}
        onCheckUpdate={() => runUpdateCheck(true)}
        checkingUpdate={checkingUpdate}
      />

      {/* Overlay při stahování aktualizace */}
      {downloading ? (
        <View style={styles.downloadOverlay}>
          <ActivityIndicator color={colors.accentBright} size="large" />
          <Text style={styles.downloadText}>Stahuji aktualizaci… {downloadPct}%</Text>
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  centered: {
    flex: 1,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  emptyTitle: {
    color: colors.textPrimary,
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 12,
  },
  emptySub: {
    color: colors.textSecondary,
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 28,
  },
  emptyButton: {
    alignSelf: 'stretch',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 4,
  },
  listName: {
    color: colors.textPrimary,
    fontSize: 22,
    fontWeight: '700',
    flex: 1,
    paddingRight: 12,
  },
  gear: {
    padding: 4,
  },
  gearIcon: {
    color: colors.textSecondary,
    fontSize: 22,
  },
  listContent: {
    paddingTop: 4,
    paddingBottom: 32,
  },
  downloadOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#000000CC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  downloadText: {
    color: colors.textPrimary,
    fontSize: 15,
    marginTop: 16,
  },
});

export default HomeScreen;

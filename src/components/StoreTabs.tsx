/**
 * Záložky obchodů. Aktivní záložka je zvýrazněná fialovým akcentem.
 * Při jediném obchodu se roztáhne přes celou šířku, název vycentrovaný uprostřed.
 */
import React from 'react';
import {ScrollView, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {colors, radius} from '../theme/palette';

interface Props {
  stores: string[];
  active: string;
  onSelect: (store: string) => void;
}

function StoreTabs({stores, active, onSelect}: Props): React.JSX.Element {
  // Jediný obchod → obdélník přes celou šířku, text uprostřed.
  if (stores.length === 1) {
    return (
      <View style={styles.singleWrap}>
        <View style={[styles.tab, styles.tabActive, styles.singleTab]}>
          <Text
            numberOfLines={1}
            style={[styles.label, styles.labelActive, styles.centered]}>
            {stores[0]}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}>
      {stores.map(store => {
        const isActive = store === active;
        return (
          <TouchableOpacity
            key={store}
            activeOpacity={0.8}
            onPress={() => onSelect(store)}
            style={[styles.tab, isActive ? styles.tabActive : styles.tabInactive]}>
            <Text
              numberOfLines={1}
              style={[
                styles.label,
                styles.centered,
                isActive ? styles.labelActive : styles.labelInactive,
              ]}>
              {store}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  singleWrap: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  tab: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: radius,
    maxWidth: 220,
    alignItems: 'center',
    justifyContent: 'center',
  },
  singleTab: {
    maxWidth: undefined,
    width: '100%',
    minHeight: 52,
  },
  tabActive: {
    backgroundColor: colors.accent,
  },
  tabInactive: {
    backgroundColor: colors.tabInactive,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
  },
  centered: {
    textAlign: 'center',
  },
  labelActive: {
    color: colors.textPrimary,
  },
  labelInactive: {
    color: colors.textSecondary,
  },
});

export default StoreTabs;

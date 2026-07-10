/**
 * Vodorovné záložky obchodů. Aktivní záložka je zvýrazněná fialovým akcentem.
 */
import React from 'react';
import {ScrollView, StyleSheet, Text, TouchableOpacity} from 'react-native';
import {colors, radius} from '../theme/palette';

interface Props {
  stores: string[];
  active: string;
  onSelect: (store: string) => void;
}

function StoreTabs({stores, active, onSelect}: Props): React.JSX.Element {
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
  tab: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: radius,
    maxWidth: 220,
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
  labelActive: {
    color: colors.textPrimary,
  },
  labelInactive: {
    color: colors.textSecondary,
  },
});

export default StoreTabs;

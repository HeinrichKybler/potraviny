/**
 * Hlavička záložky: počet položek + mezisoučet cen za AKTIVNÍ obchod (ne celkový).
 */
import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {colors} from '../theme/palette';
import {formatPrice} from '../utils/format';

interface Props {
  count: number;
  subtotal: number;
}

function itemsLabel(count: number): string {
  if (count === 1) {
    return '1 položka';
  }
  if (count >= 2 && count <= 4) {
    return `${count} položky`;
  }
  return `${count} položek`;
}

function StoreSummary({count, subtotal}: Props): React.JSX.Element {
  return (
    <View style={styles.container}>
      <Text style={styles.count}>{itemsLabel(count)}</Text>
      <Text style={styles.subtotal}>{formatPrice(subtotal)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 14,
  },
  count: {
    color: colors.textSecondary,
    fontSize: 14,
    fontWeight: '500',
  },
  subtotal: {
    color: colors.highlight,
    fontSize: 18,
    fontWeight: '700',
  },
});

export default StoreSummary;

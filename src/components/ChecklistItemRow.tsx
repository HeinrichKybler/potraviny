/**
 * Řádek checklistu: název, množství+jednotka pod ním menším písmem, cena vpravo.
 * Tap = toggle. Odškrtnutá položka má NIŽŠÍ KONTRAST (ztlumený text i cena),
 * NIKDY přeškrtnutí/strikethrough.
 */
import React from 'react';
import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {colors, radius} from '../theme/palette';
import {formatAmount, formatPrice} from '../utils/format';
import type {ListItem} from '../types';

interface Props {
  item: ListItem;
  checked: boolean;
  onToggle: (id: string) => void;
}

function ChecklistItemRow({item, checked, onToggle}: Props): React.JSX.Element {
  const amount = formatAmount(item.amount, item.unit);
  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={() => onToggle(item.id)}
      style={styles.card}>
      <View
        style={[
          styles.checkbox,
          checked ? styles.checkboxChecked : styles.checkboxEmpty,
        ]}>
        {checked ? <Text style={styles.checkMark}>✓</Text> : null}
      </View>

      <View style={styles.texts}>
        <Text
          style={[styles.name, checked && styles.nameChecked]}
          numberOfLines={2}>
          {item.name}
        </Text>
        {amount ? (
          <Text style={[styles.amount, checked && styles.amountChecked]}>
            {amount}
          </Text>
        ) : null}
      </View>

      <Text style={[styles.price, checked && styles.priceChecked]}>
        {formatPrice(item.price)}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius,
    paddingVertical: 14,
    paddingHorizontal: 14,
    marginHorizontal: 16,
    marginBottom: 10,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 7,
    marginRight: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxEmpty: {
    borderWidth: 2,
    borderColor: '#4A2E6E',
    backgroundColor: '#1C1230',
  },
  checkboxChecked: {
    backgroundColor: colors.accentBright,
  },
  checkMark: {
    color: colors.textPrimary,
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 18,
  },
  texts: {
    flex: 1,
    paddingRight: 12,
  },
  name: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: '500',
  },
  nameChecked: {
    color: colors.textMuted,
  },
  amount: {
    color: colors.textSecondary,
    fontSize: 13,
    marginTop: 3,
  },
  amountChecked: {
    color: colors.textMuted,
  },
  price: {
    color: colors.highlight,
    fontSize: 16,
    fontWeight: '700',
  },
  priceChecked: {
    color: colors.highlightMuted,
  },
});

export default ChecklistItemRow;

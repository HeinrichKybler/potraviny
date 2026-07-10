/**
 * Progres nákupu – kolik položek z celého seznamu je odškrtnutých.
 * Umístěný úplně nahoře, nad záložkami obchodů.
 */
import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {colors} from '../theme/palette';

interface Props {
  checked: number;
  total: number;
}

function ProgressBar({checked, total}: Props): React.JSX.Element {
  const ratio = total > 0 ? checked / total : 0;
  const pct = Math.round(ratio * 100);
  return (
    <View style={styles.container}>
      <View style={styles.labels}>
        <Text style={styles.label}>Nakoupeno</Text>
        <Text style={styles.count}>
          {checked}/{total} · {pct}%
        </Text>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, {width: `${pct}%`}]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingTop: 6,
    paddingBottom: 4,
  },
  labels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  label: {
    color: colors.textSecondary,
    fontSize: 13,
    fontWeight: '500',
  },
  count: {
    color: colors.highlight,
    fontSize: 13,
    fontWeight: '700',
  },
  track: {
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.tabInactive,
    overflow: 'hidden',
  },
  fill: {
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.highlight,
  },
});

export default ProgressBar;

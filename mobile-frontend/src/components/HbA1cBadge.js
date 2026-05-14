/**
 * src/components/HbA1cBadge.js
 * Displays an HbA1c value with ADA-based color coding.
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { classifyHbA1c } from '../lib/api';

/**
 * @param {number} value       - HbA1c percentage e.g. 7.2
 * @param {'sm'|'md'|'lg'} size
 * @param {boolean} showLabel  - Show the classification label next to the number
 */
export default function HbA1cBadge({ value, size = 'md', showLabel = false }) {
  if (value == null) {
    return <Text style={styles.empty}>—</Text>;
  }

  const { label, color } = classifyHbA1c(value);

  const numberSize = { sm: 14, md: 20, lg: 28 }[size] ?? 20;
  const unitSize   = { sm: 11, md: 13, lg: 15 }[size] ?? 13;

  return (
    <View style={styles.row}>
      <Text style={[styles.number, { color, fontSize: numberSize }]}>
        {value.toFixed(1)}
      </Text>
      <Text style={[styles.unit, { fontSize: unitSize }]}>%</Text>
      {showLabel && (
        <View style={[styles.labelBadge, { backgroundColor: `${color}30` }]}>
          <Text style={[styles.labelText, { color }]}>{label}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  empty: { color: '#9ca3af', fontSize: 16 },
  row: { flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap' },
  number: { fontWeight: '700' },
  unit: { color: '#6b7280', marginLeft: 1 },
  labelBadge: {
    marginLeft: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 999,
  },
  labelText: { fontSize: 11, fontWeight: '600' },
});

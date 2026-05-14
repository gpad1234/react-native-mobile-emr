/**
 * src/components/DiabetesTypeBadge.js
 * Colored pill badge showing the patient's diabetes type.
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const TYPE_STYLES = {
  'Type 1':      { bg: '#dbeafe', text: '#1e40af' },
  'Type 2':      { bg: '#f3e8ff', text: '#6b21a8' },
  'LADA':        { bg: '#e0e7ff', text: '#3730a3' },
  'Gestational': { bg: '#fce7f3', text: '#9d174d' },
  'Prediabetes': { bg: '#fef9c3', text: '#854d0e' },
};

const DEFAULT_STYLE = { bg: '#f3f4f6', text: '#374151' };

/**
 * @param {string} type   - Diabetes type from API
 * @param {'sm'|'lg'} size
 */
export default function DiabetesTypeBadge({ type, size = 'sm' }) {
  const style = TYPE_STYLES[type] || DEFAULT_STYLE;
  const label = type || 'Unknown';
  const isLg  = size === 'lg';

  return (
    <View style={[styles.badge, { backgroundColor: style.bg }]}>
      <Text style={[styles.text, { color: style.text, fontSize: isLg ? 13 : 11 }]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    alignSelf: 'flex-start',
  },
  text: {
    fontWeight: '600',
  },
});

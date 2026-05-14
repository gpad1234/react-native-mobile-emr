/**
 * src/components/LoadMoreButton.js
 * "Load More" button for paginated lists.
 */

import React from 'react';
import { TouchableOpacity, Text, View, ActivityIndicator, StyleSheet } from 'react-native';

/**
 * @param {Function} onClick    - Called when tapped
 * @param {boolean}  isLoading  - Show spinner instead of label
 * @param {boolean}  hasMore    - If false, renders nothing
 * @param {string}   label      - Button text (default "Load More")
 */
export default function LoadMoreButton({
  onClick,
  isLoading,
  hasMore,
  label = 'Load More',
}) {
  if (!hasMore) return null;

  return (
    <View style={styles.container}>
      <TouchableOpacity
        onPress={onClick}
        disabled={isLoading}
        style={[styles.button, isLoading && styles.buttonDisabled]}
        activeOpacity={0.7}
      >
        {isLoading ? (
          <ActivityIndicator size="small" color="#0d9488" />
        ) : (
          <Text style={styles.label}>{label}</Text>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', paddingTop: 8, paddingBottom: 16 },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#99f6e4',
    backgroundColor: '#ffffff',
  },
  buttonDisabled: { opacity: 0.6, backgroundColor: '#f9fafb' },
  label: { color: '#0f766e', fontWeight: '600', fontSize: 14 },
});

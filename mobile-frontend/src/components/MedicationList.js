/**
 * src/components/MedicationList.js
 * Displays a patient's active (or all) medications.
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { formatDate } from '../lib/api';

export default function MedicationList({ medications = [], showInactive = false }) {
  const displayMeds = showInactive
    ? medications
    : medications.filter((m) => m.is_active);

  if (displayMeds.length === 0) {
    return (
      <Text style={styles.empty}>
        No {showInactive ? '' : 'active '}medications on record
      </Text>
    );
  }

  return (
    <View style={styles.list}>
      {displayMeds.map((med) => (
        <MedicationItem key={med.id} med={med} />
      ))}
    </View>
  );
}

function MedicationItem({ med }) {
  const routeStyle = getRouteStyle(med.route);

  return (
    <View style={[styles.card, !med.is_active && styles.cardInactive]}>
      <View style={styles.row}>
        {/* Left: drug info */}
        <View style={styles.info}>
          <View style={styles.nameRow}>
            <Text style={styles.medName}>{med.medication_name}</Text>
            {med.brand_name && (
              <Text style={styles.brand}> ({med.brand_name})</Text>
            )}
            {!med.is_active && (
              <View style={styles.discBadge}>
                <Text style={styles.discText}>Discontinued</Text>
              </View>
            )}
          </View>

          {(med.dosage || med.frequency) && (
            <Text style={styles.dosage}>
              {[med.dosage, med.frequency].filter(Boolean).join(' · ')}
            </Text>
          )}

          {med.route && (
            <View style={[styles.routeBadge, { backgroundColor: routeStyle.bg }]}>
              <Text style={[styles.routeText, { color: routeStyle.text }]}>
                {med.route}
              </Text>
            </View>
          )}

          {med.notes && (
            <Text style={styles.notes}>{med.notes}</Text>
          )}
        </View>

        {/* Right: dates */}
        <View style={styles.dates}>
          {med.start_date && (
            <Text style={styles.dateText}>Since {formatDate(med.start_date)}</Text>
          )}
          {!med.is_active && med.end_date && (
            <Text style={styles.dateText}>Until {formatDate(med.end_date)}</Text>
          )}
          {med.prescribing_provider && (
            <Text style={styles.provider} numberOfLines={1}>
              {med.prescribing_provider}
            </Text>
          )}
        </View>
      </View>
    </View>
  );
}

function getRouteStyle(route) {
  if (!route) return { bg: '#f3f4f6', text: '#4b5563' };
  const r = route.toLowerCase();
  if (r.includes('subcutaneous') || r.includes('injection'))
    return { bg: '#dbeafe', text: '#1d4ed8' };
  if (r.includes('oral'))
    return { bg: '#dcfce7', text: '#15803d' };
  if (r.includes('pump'))
    return { bg: '#e0e7ff', text: '#4338ca' };
  if (r.includes('iv'))
    return { bg: '#fee2e2', text: '#b91c1c' };
  return { bg: '#f3f4f6', text: '#4b5563' };
}

const styles = StyleSheet.create({
  list: { gap: 10 },
  empty: { color: '#9ca3af', fontSize: 14, textAlign: 'center', paddingVertical: 16 },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#f3f4f6',
    padding: 12,
  },
  cardInactive: { backgroundColor: '#f9fafb', opacity: 0.7 },
  row: { flexDirection: 'row', gap: 8 },
  info: { flex: 1 },
  nameRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 4 },
  medName: { fontWeight: '600', fontSize: 14, color: '#111827' },
  brand: { fontSize: 12, color: '#9ca3af' },
  discBadge: { backgroundColor: '#e5e7eb', borderRadius: 999, paddingHorizontal: 6, paddingVertical: 2 },
  discText: { fontSize: 11, color: '#4b5563' },
  dosage: { fontSize: 12, color: '#4b5563', marginTop: 2 },
  routeBadge: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999, marginTop: 4 },
  routeText: { fontSize: 11, fontWeight: '600' },
  notes: { fontSize: 11, color: '#9ca3af', fontStyle: 'italic', marginTop: 6, lineHeight: 16 },
  dates: { alignItems: 'flex-end', minWidth: 80 },
  dateText: { fontSize: 11, color: '#9ca3af' },
  provider: { fontSize: 11, color: '#d1d5db', marginTop: 4, maxWidth: 100 },
});

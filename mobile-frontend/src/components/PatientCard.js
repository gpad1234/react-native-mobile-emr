/**
 * src/components/PatientCard.js
 * Tappable card shown in the patient list.
 */

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import DiabetesTypeBadge from './DiabetesTypeBadge';
import { calculateAge, formatDate } from '../lib/api';

export default function PatientCard({ patient }) {
  const navigation = useNavigation();
  const age = calculateAge(patient.date_of_birth);
  const accentColor = getTypeAccentColor(patient.diabetes_type);
  const avatarStyle = getTypeAvatarStyle(patient.diabetes_type);

  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.75}
      onPress={() => navigation.navigate('PatientDetail', { patientId: patient.id })}
      accessibilityLabel={`View ${patient.first_name} ${patient.last_name}'s record`}
    >
      {/* Top accent bar */}
      <View style={[styles.accentBar, { backgroundColor: accentColor }]} />

      <View style={styles.content}>
        {/* Avatar */}
        <View style={[styles.avatar, { backgroundColor: avatarStyle.bg }]}>
          <Text style={[styles.avatarText, { color: avatarStyle.text }]}>
            {patient.first_name[0]}{patient.last_name[0]}
          </Text>
        </View>

        {/* Info */}
        <View style={styles.info}>
          <View style={styles.nameRow}>
            <Text style={styles.name} numberOfLines={1}>
              {patient.first_name} {patient.last_name}
            </Text>
            <DiabetesTypeBadge type={patient.diabetes_type} />
          </View>

          <Text style={styles.sub}>
            {age} yrs · {patient.gender}
            {patient.diagnosis_date
              ? ` · Dx ${new Date(patient.diagnosis_date).getFullYear()}`
              : ''}
          </Text>

          {patient.primary_care_provider && (
            <Text style={styles.provider} numberOfLines={1}>
              👨‍⚕️ {patient.primary_care_provider}
            </Text>
          )}
        </View>

        {/* Right side */}
        <View style={styles.right}>
          {patient.bmi && (
            <View>
              <Text style={styles.bmiLabel}>BMI</Text>
              <Text style={[styles.bmiValue, { color: getBmiColor(patient.bmi) }]}>
                {patient.bmi}
              </Text>
            </View>
          )}
          <Text style={styles.chevron}>›</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

function getBmiColor(bmi) {
  if (bmi < 18.5) return '#2563eb';
  if (bmi < 25)   return '#16a34a';
  if (bmi < 30)   return '#d97706';
  return '#dc2626';
}

function getTypeAccentColor(type) {
  const map = {
    'Type 1':      '#60a5fa',
    'Type 2':      '#a78bfa',
    'LADA':        '#818cf8',
    'Gestational': '#f472b6',
    'Prediabetes': '#fbbf24',
  };
  return map[type] || '#9ca3af';
}

function getTypeAvatarStyle(type) {
  const map = {
    'Type 1':      { bg: '#dbeafe', text: '#1d4ed8' },
    'Type 2':      { bg: '#f3e8ff', text: '#6d28d9' },
    'LADA':        { bg: '#e0e7ff', text: '#4338ca' },
    'Gestational': { bg: '#fce7f3', text: '#be185d' },
    'Prediabetes': { bg: '#fef9c3', text: '#92400e' },
  };
  return map[type] || { bg: '#f3f4f6', text: '#4b5563' };
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
    overflow: 'hidden',
  },
  accentBar: { height: 4 },
  content: { flexDirection: 'row', alignItems: 'flex-start', padding: 14, gap: 12 },
  avatar: {
    width: 44, height: 44,
    borderRadius: 22,
    alignItems: 'center', justifyContent: 'center',
    flexShrink: 0,
  },
  avatarText: { fontWeight: '700', fontSize: 15 },
  info: { flex: 1, minWidth: 0 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  name: { fontWeight: '600', fontSize: 14, color: '#111827', flexShrink: 1 },
  sub:  { fontSize: 12, color: '#6b7280', marginTop: 2 },
  provider: { fontSize: 12, color: '#9ca3af', marginTop: 4 },
  right: { alignItems: 'flex-end', gap: 4, flexShrink: 0 },
  bmiLabel: { fontSize: 11, color: '#9ca3af', textAlign: 'right' },
  bmiValue: { fontSize: 14, fontWeight: '600', textAlign: 'right' },
  chevron: { color: '#d1d5db', fontSize: 22, lineHeight: 24 },
});

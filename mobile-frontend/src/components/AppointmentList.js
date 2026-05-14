/**
 * src/components/AppointmentList.js
 * Displays a patient's appointments in a list.
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { formatDateTime } from '../lib/api';

export default function AppointmentList({ appointments = [] }) {
  if (appointments.length === 0) {
    return (
      <Text style={styles.empty}>No appointments on record</Text>
    );
  }

  return (
    <View style={styles.list}>
      {appointments.map((appt) => (
        <AppointmentItem key={appt.id} appointment={appt} />
      ))}
    </View>
  );
}

function AppointmentItem({ appointment: appt }) {
  const { bgColor, textColor, label } = getStatusStyle(appt.status);
  const isUpcoming =
    new Date(appt.appointment_datetime) > new Date() && appt.status === 'Scheduled';
  const dt = new Date(appt.appointment_datetime);

  return (
    <View style={[styles.card, isUpcoming && styles.cardUpcoming]}>
      <View style={styles.row}>
        {/* Date block */}
        <View style={styles.dateBlock}>
          <Text style={styles.month}>
            {dt.toLocaleString('default', { month: 'short' }).toUpperCase()}
          </Text>
          <Text style={styles.day}>{dt.getDate()}</Text>
          <Text style={styles.year}>{dt.getFullYear()}</Text>
        </View>

        {/* Details */}
        <View style={styles.details}>
          <Text style={styles.type}>{appt.appointment_type}</Text>
          <Text style={styles.time}>
            {dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </Text>
          {appt.provider_name && (
            <Text style={styles.provider} numberOfLines={1}>
              👨‍⚕️ {appt.provider_name}
            </Text>
          )}
          {appt.notes && appt.status === 'Completed' && (
            <Text style={styles.notes} numberOfLines={2}>{appt.notes}</Text>
          )}
        </View>

        {/* Status badge */}
        <View style={[styles.badge, { backgroundColor: bgColor }]}>
          <Text style={[styles.badgeText, { color: textColor }]}>{label}</Text>
        </View>
      </View>
    </View>
  );
}

function getStatusStyle(status) {
  const map = {
    'Scheduled':   { bgColor: '#dbeafe', textColor: '#1d4ed8', label: 'Scheduled' },
    'Completed':   { bgColor: '#dcfce7', textColor: '#15803d', label: 'Completed' },
    'Cancelled':   { bgColor: '#f3f4f6', textColor: '#4b5563', label: 'Cancelled' },
    'No-show':     { bgColor: '#fee2e2', textColor: '#b91c1c', label: 'No-show' },
    'In-progress': { bgColor: '#fef9c3', textColor: '#92400e', label: 'In Progress' },
  };
  return map[status] || { bgColor: '#f3f4f6', textColor: '#4b5563', label: status };
}

const styles = StyleSheet.create({
  list: { gap: 8 },
  empty: { color: '#9ca3af', fontSize: 14, textAlign: 'center', paddingVertical: 16 },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#f3f4f6',
    padding: 12,
  },
  cardUpcoming: { borderColor: '#bfdbfe', backgroundColor: '#eff6ff' },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  dateBlock: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#f3f4f6',
    paddingHorizontal: 8,
    paddingVertical: 4,
    alignItems: 'center',
    minWidth: 48,
  },
  month: { fontSize: 11, fontWeight: '700', color: '#0d9488', letterSpacing: 0.5 },
  day:   { fontSize: 22, fontWeight: '700', color: '#111827', lineHeight: 26 },
  year:  { fontSize: 11, color: '#9ca3af' },
  details: { flex: 1 },
  type:     { fontWeight: '600', fontSize: 14, color: '#111827' },
  time:     { fontSize: 12, color: '#6b7280', marginTop: 2 },
  provider: { fontSize: 12, color: '#9ca3af', marginTop: 4 },
  notes:    { fontSize: 12, color: '#6b7280', marginTop: 4, lineHeight: 18 },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    alignSelf: 'flex-start',
  },
  badgeText: { fontSize: 11, fontWeight: '600' },
});

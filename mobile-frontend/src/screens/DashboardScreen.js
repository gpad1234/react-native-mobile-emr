/**
 * src/screens/DashboardScreen.js
 * Home screen — shows aggregate statistics for the entire patient population.
 * Mirrors pages/index.js from the Next.js frontend.
 *
 * API: GET /api/v1/stats/dashboard
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  ActivityIndicator, RefreshControl, StyleSheet,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { fetcher, getHbA1cColor, classifyHbA1c } from '../lib/api';

// Diabetes type → badge colors
const TYPE_CONFIG = {
  'Type 1':      { bg: '#dbeafe', text: '#1e40af' },
  'Type 2':      { bg: '#f3e8ff', text: '#6b21a8' },
  'LADA':        { bg: '#e0e7ff', text: '#3730a3' },
  'Gestational': { bg: '#fce7f3', text: '#9d174d' },
  'Prediabetes': { bg: '#fef9c3', text: '#854d0e' },
  'Other':       { bg: '#f3f4f6', text: '#374151' },
};

export default function DashboardScreen() {
  const navigation = useNavigation();
  const [stats,      setStats]      = useState(null);
  const [isLoading,  setIsLoading]  = useState(true);
  const [error,      setError]      = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const loadStats = useCallback(async () => {
    try {
      setError(null);
      const data = await fetcher('/api/v1/stats/dashboard');
      setStats(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { loadStats(); }, [loadStats]);

  const onRefresh = () => {
    setRefreshing(true);
    loadStats();
  };

  // ── Loading ───────────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#0d9488" />
        <Text style={styles.loadingText}>Loading dashboard…</Text>
      </View>
    );
  }

  // ── Error ─────────────────────────────────────────────────────────────────
  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorTitle}>Failed to load dashboard</Text>
        <Text style={styles.errorSub}>{error}</Text>
        <TouchableOpacity style={styles.retryBtn} onPress={loadStats}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!stats) return null;

  const totalPatients = stats.total_patients ?? 0;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#0d9488']} />}
    >
      {/* ── Alert banners ─────────────────────────────────────────────────── */}
      {stats.high_hba1c_count > 0 && (
        <AlertBanner
          icon="⚠️"
          type="warning"
          title={`${stats.high_hba1c_count} patient${stats.high_hba1c_count > 1 ? 's' : ''} with HbA1c above 9%`}
          subtitle="Review treatment plans for poorly controlled patients"
          onPress={() => navigation.navigate('Patients')}
        />
      )}
      {stats.recent_hypoglycemia_count > 0 && (
        <AlertBanner
          icon="🚨"
          type="critical"
          title={`${stats.recent_hypoglycemia_count} hypoglycemia event${stats.recent_hypoglycemia_count > 1 ? 's' : ''} in the last 7 days`}
          subtitle="Glucose readings below 70 mg/dL detected"
          onPress={() => navigation.navigate('Patients')}
        />
      )}

      {/* ── Key metrics grid ──────────────────────────────────────────────── */}
      <View style={styles.grid}>
        <StatCard
          label="Total Patients"
          value={stats.total_patients}
          icon="👥"
          highlight
          onPress={() => navigation.navigate('Patients')}
        />
        <StatCard
          label="Avg HbA1c (30d)"
          value={stats.avg_hba1c_last_30_days
            ? `${stats.avg_hba1c_last_30_days.toFixed(1)}%`
            : 'N/A'}
          icon="🩺"
          valueColor={getHbA1cColor(stats.avg_hba1c_last_30_days)}
        />
        <StatCard
          label="HbA1c > 9%"
          value={stats.high_hba1c_count}
          icon="📈"
          valueColor={stats.high_hba1c_count > 0 ? '#dc2626' : '#16a34a'}
        />
        <StatCard
          label="Active Meds"
          value={stats.active_medications_count}
          icon="💊"
        />
      </View>

      {/* ── By diabetes type ─────────────────────────────────────────────── */}
      {stats.by_diabetes_type && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>By Diabetes Type</Text>
          <View style={styles.card}>
            {Object.entries(stats.by_diabetes_type)
              .sort(([, a], [, b]) => b - a)
              .map(([type, count]) => {
                const cfg = TYPE_CONFIG[type] || TYPE_CONFIG['Other'];
                const pct = totalPatients > 0
                  ? Math.round((count / totalPatients) * 100)
                  : 0;
                return (
                  <View key={type} style={styles.typeRow}>
                    <View style={[styles.typeBadge, { backgroundColor: cfg.bg }]}>
                      <Text style={[styles.typeBadgeText, { color: cfg.text }]}>
                        {type}
                      </Text>
                    </View>
                    <View style={styles.progressBg}>
                      <View style={[styles.progressFill, { width: `${pct}%` }]} />
                    </View>
                    <Text style={styles.typeCount}>{count}</Text>
                  </View>
                );
              })}
          </View>
        </View>
      )}

      {/* ── View all patients button ──────────────────────────────────────── */}
      <TouchableOpacity
        style={styles.primaryBtn}
        activeOpacity={0.8}
        onPress={() => navigation.navigate('Patients')}
      >
        <Text style={styles.primaryBtnText}>View All Patients  ›</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

// ── Sub-components ───────────────────────────────────────────────────────────

function StatCard({ label, value, icon, highlight, onPress, valueColor }) {
  const card = (
    <View style={[styles.statCard, highlight && styles.statCardHighlight]}>
      <Text style={styles.statIcon}>{icon}</Text>
      <Text style={[styles.statValue, valueColor ? { color: valueColor } : null]}>
        {value ?? '—'}
      </Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity style={styles.statCardWrapper} activeOpacity={0.75} onPress={onPress}>
        {card}
      </TouchableOpacity>
    );
  }
  return <View style={styles.statCardWrapper}>{card}</View>;
}

function AlertBanner({ icon, type, title, subtitle, onPress }) {
  const isCritical = type === 'critical';
  return (
    <TouchableOpacity
      style={[styles.alert, isCritical ? styles.alertCritical : styles.alertWarning]}
      activeOpacity={0.8}
      onPress={onPress}
    >
      <Text style={styles.alertIcon}>{icon}</Text>
      <View style={{ flex: 1 }}>
        <Text style={[styles.alertTitle, isCritical ? styles.alertTitleCritical : styles.alertTitleWarning]}>
          {title}
        </Text>
        <Text style={[styles.alertSub, isCritical ? styles.alertSubCritical : styles.alertSubWarning]}>
          {subtitle}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb' },
  content: { padding: 16, gap: 14, paddingBottom: 32 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8, padding: 24 },
  loadingText: { color: '#6b7280', fontSize: 14, marginTop: 8 },
  errorTitle: { color: '#b91c1c', fontWeight: '600', fontSize: 16 },
  errorSub:   { color: '#6b7280', fontSize: 13, textAlign: 'center' },
  retryBtn:   { marginTop: 12, paddingHorizontal: 20, paddingVertical: 8, backgroundColor: '#0d9488', borderRadius: 8 },
  retryText:  { color: '#fff', fontWeight: '600' },

  // Alerts
  alert: { flexDirection: 'row', alignItems: 'flex-start', padding: 12, borderRadius: 12, borderWidth: 1, gap: 8 },
  alertWarning:  { backgroundColor: '#fffbeb', borderColor: '#fde68a' },
  alertCritical: { backgroundColor: '#fef2f2', borderColor: '#fca5a5' },
  alertIcon: { fontSize: 18 },
  alertTitle: { fontWeight: '600', fontSize: 14 },
  alertTitleWarning:  { color: '#92400e' },
  alertTitleCritical: { color: '#b91c1c' },
  alertSub: { fontSize: 12, marginTop: 2 },
  alertSubWarning:  { color: '#b45309' },
  alertSubCritical: { color: '#dc2626' },

  // Stats grid
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  statCardWrapper: { width: '47%' },
  statCard: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#f3f4f6',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 1,
  },
  statCardHighlight: { borderColor: '#99f6e4' },
  statIcon: { fontSize: 24, marginBottom: 4 },
  statValue: { fontSize: 28, fontWeight: '700', color: '#111827' },
  statLabel: { fontSize: 12, color: '#6b7280', textAlign: 'center', marginTop: 2 },

  // Section
  section: { gap: 8 },
  sectionTitle: { fontSize: 13, fontWeight: '600', color: '#6b7280', textTransform: 'uppercase', letterSpacing: 0.5 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#f3f4f6',
    gap: 10,
  },

  // Type rows
  typeRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  typeBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, minWidth: 90, alignItems: 'center' },
  typeBadgeText: { fontSize: 11, fontWeight: '600' },
  progressBg: { flex: 1, height: 8, backgroundColor: '#f3f4f6', borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: 8, backgroundColor: '#0d9488', borderRadius: 4 },
  typeCount: { fontSize: 13, fontWeight: '600', color: '#374151', width: 24, textAlign: 'right' },

  // Primary button
  primaryBtn: {
    backgroundColor: '#0d9488',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  primaryBtnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});

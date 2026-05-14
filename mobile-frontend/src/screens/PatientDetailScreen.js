/**
 * src/screens/PatientDetailScreen.js
 * Full clinical record for a single patient.
 * Mirrors pages/patients/[id].js from the Next.js frontend.
 *
 * API:
 *   GET /api/v1/patients/{id}/summary
 *   GET /api/v1/patients/{id}/glucose  (paginated)
 */

import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  ActivityIndicator, StyleSheet, RefreshControl,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import DiabetesTypeBadge from '../components/DiabetesTypeBadge';
import HbA1cBadge from '../components/HbA1cBadge';
import GlucoseChart from '../components/GlucoseChart';
import MedicationList from '../components/MedicationList';
import AppointmentList from '../components/AppointmentList';
import LoadMoreButton from '../components/LoadMoreButton';
import {
  calculateAge, classifyGlucose, buildGlucoseUrl,
  formatDate, formatDateTime, fetcher,
} from '../lib/api';

const GLUCOSE_PAGE_SIZE = 20;

export default function PatientDetailScreen() {
  const route     = useRoute();
  const navigation = useNavigation();
  const { patientId } = route.params;

  const [summary,        setSummary]        = useState(null);
  const [summaryLoading, setSummaryLoading] = useState(true);
  const [summaryError,   setSummaryError]   = useState(null);
  const [refreshing,     setRefreshing]     = useState(false);

  const [glucoseReadings, setGlucoseReadings] = useState([]);
  const [glucoseSkip,     setGlucoseSkip]     = useState(0);
  const [glucoseHasMore,  setGlucoseHasMore]  = useState(false);
  const [glucoseLoading,  setGlucoseLoading]  = useState(false);

  // ── Load summary ──────────────────────────────────────────────────────────
  const loadSummary = async () => {
    setSummaryError(null);
    try {
      const data = await fetcher(`/api/v1/patients/${patientId}/summary`);
      setSummary(data);
    } catch (err) {
      setSummaryError(err.message);
    } finally {
      setSummaryLoading(false);
      setRefreshing(false);
    }
  };

  // ── Load glucose readings (paginated) ─────────────────────────────────────
  const fetchGlucose = async (currentSkip) => {
    setGlucoseLoading(true);
    try {
      const url  = buildGlucoseUrl(patientId, currentSkip, GLUCOSE_PAGE_SIZE);
      const data = await fetcher(url);
      setGlucoseReadings((prev) =>
        currentSkip === 0 ? data.readings : [...prev, ...data.readings]
      );
      setGlucoseHasMore(data.has_more);
      setGlucoseSkip(currentSkip + GLUCOSE_PAGE_SIZE);
    } catch (err) {
      // Non-critical; summary still shows
      console.warn('Glucose fetch failed:', err.message);
    } finally {
      setGlucoseLoading(false);
    }
  };

  useEffect(() => {
    loadSummary();
    fetchGlucose(0);
  }, [patientId]); // eslint-disable-line react-hooks/exhaustive-deps

  const onRefresh = () => {
    setRefreshing(true);
    setGlucoseReadings([]);
    setGlucoseSkip(0);
    loadSummary();
    fetchGlucose(0);
  };

  // ── Loading / Error states ────────────────────────────────────────────────
  if (summaryLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#0d9488" />
        <Text style={styles.loadingText}>Loading patient record…</Text>
      </View>
    );
  }

  if (summaryError) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorTitle}>Patient not found</Text>
        <Text style={styles.errorSub}>{summaryError}</Text>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backBtnText}>← Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!summary) return null;

  const {
    patient,
    latest_hba1c,
    latest_glucose,
    latest_bp,
    active_medications,
    recent_hba1c,
    upcoming_appointments,
  } = summary;

  const age          = calculateAge(patient.date_of_birth);
  const glucoseAlert = latest_glucose &&
    (latest_glucose.value_mgdl < 70 || latest_glucose.value_mgdl > 300);
  const hba1cAlert   = latest_hba1c && latest_hba1c.value_percent > 9;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#0d9488']} />
      }
    >
      {/* ── Section A: Patient header ─────────────────────────────────────── */}
      <View style={styles.heroSection}>
        <View style={styles.heroRow}>
          <View style={styles.heroAvatar}>
            <Text style={styles.heroAvatarText}>
              {patient.first_name[0]}{patient.last_name[0]}
            </Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.heroName}>
              {patient.first_name} {patient.last_name}
            </Text>
            <Text style={styles.heroSub}>
              {age} yrs · {patient.gender}
              {patient.bmi ? ` · BMI ${patient.bmi}` : ''}
            </Text>
          </View>
        </View>

        <View style={styles.heroBadgeRow}>
          <DiabetesTypeBadge type={patient.diabetes_type} size="lg" />
          {patient.primary_care_provider && (
            <Text style={styles.heroProvider}>{patient.primary_care_provider}</Text>
          )}
        </View>

        {patient.diagnosis_date && (
          <Text style={styles.heroDx}>Diagnosed: {formatDate(patient.diagnosis_date)}</Text>
        )}
        {patient.notes && (
          <Text style={styles.heroNotes} numberOfLines={2}>{patient.notes}</Text>
        )}
      </View>

      {/* ── Section B: Clinical alerts ────────────────────────────────────── */}
      {(glucoseAlert || hba1cAlert) && (
        <View style={styles.alertsContainer}>
          {hba1cAlert && (
            <View style={[styles.alertBox, styles.alertRed]}>
              <Text style={styles.alertRedTitle}>
                ⚠️ HbA1c {latest_hba1c.value_percent.toFixed(1)}% — Poorly Controlled
              </Text>
              <Text style={styles.alertRedSub}>Review treatment plan</Text>
            </View>
          )}
          {glucoseAlert && (
            <View style={[
              styles.alertBox,
              latest_glucose.value_mgdl < 70 ? styles.alertRed : styles.alertAmber,
            ]}>
              <Text style={[
                styles.alertRedTitle,
                latest_glucose.value_mgdl < 70 ? null : { color: '#92400e' },
              ]}>
                {latest_glucose.value_mgdl < 70
                  ? `🚨 Hypoglycemia: ${latest_glucose.value_mgdl} mg/dL`
                  : `📈 High Glucose: ${latest_glucose.value_mgdl} mg/dL`}
              </Text>
              <Text style={[
                styles.alertRedSub,
                latest_glucose.value_mgdl < 70 ? null : { color: '#b45309' },
              ]}>
                Recorded {formatDateTime(latest_glucose.reading_datetime)}
              </Text>
            </View>
          )}
        </View>
      )}

      {/* ── Section C: Latest vitals ──────────────────────────────────────── */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Latest Readings</Text>
        <View style={styles.vitalsGrid}>
          <VitalCard label="HbA1c">
            {latest_hba1c
              ? <HbA1cBadge value={latest_hba1c.value_percent} size="lg" showLabel />
              : <Text style={styles.vitalNA}>—</Text>}
            {latest_hba1c?.test_date && (
              <Text style={styles.vitalSub}>{formatDate(latest_hba1c.test_date)}</Text>
            )}
          </VitalCard>

          <VitalCard label="Glucose">
            {latest_glucose ? (
              <>
                <GlucoseValue value={latest_glucose.value_mgdl} />
                <Text style={styles.vitalSub}>{latest_glucose.reading_type}</Text>
              </>
            ) : <Text style={styles.vitalNA}>—</Text>}
          </VitalCard>

          <VitalCard label="Blood Pressure">
            {latest_bp ? (
              <>
                <Text style={styles.vitalBigNum}>
                  {latest_bp.systolic}/{latest_bp.diastolic}
                </Text>
                <Text style={styles.vitalSub}>mmHg</Text>
              </>
            ) : <Text style={styles.vitalNA}>—</Text>}
          </VitalCard>

          <VitalCard label="BMI">
            {patient.bmi ? (
              <>
                <Text style={styles.vitalBigNum}>{patient.bmi}</Text>
                <Text style={styles.vitalSub}>{getBmiLabel(patient.bmi)}</Text>
              </>
            ) : <Text style={styles.vitalNA}>—</Text>}
          </VitalCard>
        </View>
      </View>

      {/* ── Section D: HbA1c Trend ────────────────────────────────────────── */}
      {recent_hba1c && recent_hba1c.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>HbA1c Trend</Text>
          <View style={styles.card}>
            <View style={styles.trendRow}>
              {recent_hba1c.slice(0, 4).reverse().map((reading) => (
                <View key={reading.id} style={styles.trendItem}>
                  <HbA1cBadge value={reading.value_percent} size="sm" />
                  <Text style={styles.trendDate}>
                    {new Date(reading.test_date).toLocaleDateString('default', {
                      month: 'short', year: '2-digit',
                    })}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </View>
      )}

      {/* ── Section E: Active medications ─────────────────────────────────── */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Active Medications</Text>
          {active_medications?.length > 0 && (
            <View style={styles.countBadge}>
              <Text style={styles.countBadgeText}>{active_medications.length}</Text>
            </View>
          )}
        </View>
        <MedicationList medications={active_medications || []} />
      </View>

      {/* ── Section F: Upcoming appointments ─────────────────────────────── */}
      {upcoming_appointments && upcoming_appointments.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Upcoming Appointments</Text>
          <AppointmentList appointments={upcoming_appointments} />
        </View>
      )}

      {/* ── Section G: Glucose history ────────────────────────────────────── */}
      <View style={[styles.section, { paddingBottom: 32 }]}>
        <Text style={styles.sectionTitle}>Glucose History</Text>

        {glucoseReadings.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.chartLabel}>Last {glucoseReadings.length} readings</Text>
            <GlucoseChart readings={glucoseReadings} />
          </View>
        )}

        <View style={styles.glucoseRows}>
          {glucoseReadings.map((reading) => (
            <GlucoseRow key={reading.id} reading={reading} />
          ))}
        </View>

        {glucoseLoading && glucoseReadings.length === 0 && (
          <View style={styles.skeletonList}>
            {[0, 1, 2].map((i) => <View key={i} style={styles.skeleton} />)}
          </View>
        )}

        <LoadMoreButton
          onClick={() => fetchGlucose(glucoseSkip)}
          isLoading={glucoseLoading}
          hasMore={glucoseHasMore}
          label="Load More Readings"
        />
      </View>
    </ScrollView>
  );
}

// ── Helper sub-components ─────────────────────────────────────────────────────

function VitalCard({ label, children }) {
  return (
    <View style={styles.vitalCard}>
      <Text style={styles.vitalLabel}>{label}</Text>
      {children}
    </View>
  );
}

function GlucoseValue({ value }) {
  const { color } = classifyGlucose(value);
  return (
    <View style={styles.glucoseValueRow}>
      <Text style={[styles.vitalBigNum, { color }]}>{Math.round(value)}</Text>
      <Text style={styles.vitalUnit}>mg/dL</Text>
    </View>
  );
}

function GlucoseRow({ reading }) {
  const { label, color } = classifyGlucose(reading.value_mgdl);
  return (
    <View style={styles.glucoseRow}>
      <View>
        <Text style={styles.glucoseType}>{reading.reading_type}</Text>
        <Text style={styles.glucoseTime}>{formatDateTime(reading.reading_datetime)}</Text>
      </View>
      <View style={styles.glucoseRight}>
        <Text style={[styles.glucoseValue, { color }]}>
          {Math.round(reading.value_mgdl)}
          <Text style={styles.glucoseUnit}> mg/dL</Text>
        </Text>
        <Text style={[styles.glucoseClass, { color }]}>{label}</Text>
      </View>
    </View>
  );
}

function getBmiLabel(bmi) {
  if (bmi < 18.5) return 'Underweight';
  if (bmi < 25)   return 'Normal';
  if (bmi < 30)   return 'Overweight';
  return 'Obese';
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb' },
  content:   { paddingBottom: 32 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8, padding: 24 },
  loadingText: { color: '#6b7280', fontSize: 14, marginTop: 8 },
  errorTitle: { color: '#b91c1c', fontWeight: '600', fontSize: 16 },
  errorSub:   { color: '#6b7280', fontSize: 13, textAlign: 'center' },
  backBtn:    { marginTop: 14, paddingHorizontal: 20, paddingVertical: 8, backgroundColor: '#0d9488', borderRadius: 8 },
  backBtnText: { color: '#fff', fontWeight: '600' },

  // Hero
  heroSection: {
    backgroundColor: '#0d9488',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 24,
    gap: 10,
  },
  heroRow:     { flexDirection: 'row', alignItems: 'center', gap: 14 },
  heroAvatar:  {
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  heroAvatarText: { color: '#fff', fontWeight: '700', fontSize: 20 },
  heroName:       { color: '#fff', fontWeight: '700', fontSize: 20, lineHeight: 26 },
  heroSub:        { color: '#ccfbf1', fontSize: 13, marginTop: 2 },
  heroBadgeRow:   { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  heroProvider:   { color: '#99f6e4', fontSize: 12 },
  heroDx:         { color: '#a7f3d0', fontSize: 12 },
  heroNotes:      { color: '#ccfbf1', fontSize: 12, lineHeight: 18 },

  // Alerts
  alertsContainer: { padding: 16, gap: 8 },
  alertBox: { borderRadius: 12, borderWidth: 1, padding: 12 },
  alertRed:   { backgroundColor: '#fef2f2', borderColor: '#fca5a5' },
  alertAmber: { backgroundColor: '#fffbeb', borderColor: '#fde68a' },
  alertRedTitle: { color: '#b91c1c', fontWeight: '600', fontSize: 14 },
  alertRedSub:   { color: '#dc2626', fontSize: 12, marginTop: 2 },

  // Section
  section: { paddingHorizontal: 16, paddingTop: 16, gap: 10 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  sectionTitle: {
    fontSize: 13, fontWeight: '600', color: '#6b7280',
    textTransform: 'uppercase', letterSpacing: 0.5,
  },
  countBadge: {
    backgroundColor: '#ccfbf1', borderRadius: 999,
    paddingHorizontal: 6, paddingVertical: 2,
  },
  countBadgeText: { color: '#0d9488', fontSize: 11, fontWeight: '700' },

  // Vitals grid
  vitalsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  vitalCard: {
    width: '47%',
    backgroundColor: '#fff', borderRadius: 14,
    padding: 14, alignItems: 'center',
    borderWidth: 1, borderColor: '#f3f4f6',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04, shadowRadius: 3, elevation: 1,
  },
  vitalLabel:    { fontSize: 12, color: '#6b7280', marginBottom: 6 },
  vitalNA:       { fontSize: 22, color: '#d1d5db' },
  vitalBigNum:   { fontSize: 24, fontWeight: '700', color: '#111827' },
  vitalUnit:     { fontSize: 12, color: '#9ca3af' },
  vitalSub:      { fontSize: 11, color: '#9ca3af', marginTop: 3 },
  glucoseValueRow: { flexDirection: 'row', alignItems: 'baseline', gap: 2 },

  // Trend
  card: {
    backgroundColor: '#fff', borderRadius: 14,
    padding: 14, borderWidth: 1, borderColor: '#f3f4f6',
  },
  trendRow:  { flexDirection: 'row', justifyContent: 'space-around' },
  trendItem: { alignItems: 'center', gap: 4 },
  trendDate: { fontSize: 11, color: '#9ca3af' },
  chartLabel: { fontSize: 12, color: '#9ca3af', marginBottom: 8 },

  // Glucose
  glucoseRows: { gap: 8, marginTop: 8 },
  glucoseRow: {
    backgroundColor: '#fff', borderRadius: 12, padding: 12,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    borderWidth: 1, borderColor: '#f3f4f6',
  },
  glucoseType:  { fontSize: 14, color: '#374151' },
  glucoseTime:  { fontSize: 12, color: '#9ca3af', marginTop: 2 },
  glucoseRight: { alignItems: 'flex-end' },
  glucoseValue: { fontSize: 22, fontWeight: '700' },
  glucoseUnit:  { fontSize: 12, color: '#9ca3af', fontWeight: '400' },
  glucoseClass: { fontSize: 12, fontWeight: '500', marginTop: 1 },

  skeletonList: { gap: 8 },
  skeleton: { backgroundColor: '#e5e7eb', borderRadius: 12, height: 56, opacity: 0.6 },
});

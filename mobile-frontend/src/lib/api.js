/**
 * src/lib/api.js - API Client Layer
 * ====================================
 * Centralises all communication with the FastAPI backend.
 *
 * BASE_URL is selected automatically by platform:
 *   - Android Emulator: http://10.0.2.2:8000  (emulator's alias for host localhost)
 *   - iOS Simulator   : http://localhost:8000
 *   - Web (expo web)  : http://localhost:8000
 *   - Physical device : set EXPO_PUBLIC_API_URL=http://<your-lan-ip>:8000
 */

import { Platform } from 'react-native';

export const BASE_URL =
  process.env.EXPO_PUBLIC_API_URL ||
  (Platform.OS === 'android' ? 'http://10.0.2.2:8000' : 'http://localhost:8000');

// ─────────────────────────────────────────────────────────────────────────────
// Core fetch helper
// ─────────────────────────────────────────────────────────────────────────────

async function apiFetch(path, options = {}) {
  const url = `${BASE_URL}${path}`;

  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      typeof data?.detail === 'string'
        ? data.detail
        : Array.isArray(data?.detail)
        ? data.detail.map((e) => `${e.loc?.join('.')}: ${e.msg}`).join(', ')
        : `HTTP ${response.status}`;

    throw new Error(message);
  }

  return data;
}

// ─────────────────────────────────────────────────────────────────────────────
// HTTP helpers
// ─────────────────────────────────────────────────────────────────────────────

export const fetcher = (path) => apiFetch(path);
export const post  = (path, body) => apiFetch(path, { method: 'POST',  body: JSON.stringify(body) });
export const patch = (path, body) => apiFetch(path, { method: 'PATCH', body: JSON.stringify(body) });
export const del   = (path)       => apiFetch(path, { method: 'DELETE' });

// ─────────────────────────────────────────────────────────────────────────────
// URL builders
// ─────────────────────────────────────────────────────────────────────────────

export function buildPatientsUrl(skip = 0, limit = 10, search = '', diabetesType = '') {
  const params = new URLSearchParams({ skip, limit });
  if (search)       params.set('search', search);
  if (diabetesType) params.set('diabetes_type', diabetesType);
  return `/api/v1/patients?${params.toString()}`;
}

export function buildGlucoseUrl(patientId, skip = 0, limit = 20, readingType = '') {
  const params = new URLSearchParams({ skip, limit });
  if (readingType) params.set('reading_type', readingType);
  return `/api/v1/patients/${patientId}/glucose?${params.toString()}`;
}

// ─────────────────────────────────────────────────────────────────────────────
// Clinical utility functions
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Classify a glucose value (mg/dL) into a label and hex color.
 */
export function classifyGlucose(value) {
  if (value < 54)  return { label: 'Very Low',   color: '#dc2626' };
  if (value < 70)  return { label: 'Low',         color: '#ef4444' };
  if (value <= 100) return { label: 'Normal',     color: '#16a34a' };
  if (value <= 140) return { label: 'Elevated',   color: '#d97706' };
  if (value <= 180) return { label: 'High',       color: '#ea580c' };
  if (value <= 250) return { label: 'Very High',  color: '#dc2626' };
  return                    { label: 'Critical',  color: '#7f1d1d' };
}

/**
 * Classify an HbA1c percentage into a label and hex color.
 * ADA thresholds.
 */
export function classifyHbA1c(value) {
  if (value < 5.7)  return { label: 'Normal',              color: '#16a34a' };
  if (value < 6.5)  return { label: 'Prediabetes',         color: '#ca8a04' };
  if (value < 7.0)  return { label: 'At Target',           color: '#16a34a' };
  if (value < 8.5)  return { label: 'Above Target',        color: '#d97706' };
  if (value < 10.0) return { label: 'Uncontrolled',        color: '#ea580c' };
  return                   { label: 'Severely Uncontrolled', color: '#dc2626' };
}

/**
 * Calculate age in years from a date-of-birth string.
 */
export function calculateAge(dob) {
  if (!dob) return null;
  const birth = new Date(dob);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
  return age;
}

/**
 * Format an ISO date string as "Jan 5, 2024".
 */
export function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
  });
}

/**
 * Format an ISO datetime string as "Jan 5, 2:30 PM".
 */
export function formatDateTime(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleString('en-US', {
    month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit',
  });
}

/**
 * HbA1c value → Tailwind-equivalent color string.
 */
export function getHbA1cColor(value) {
  if (!value) return '#6b7280';
  if (value < 7)  return '#16a34a';
  if (value < 8.5) return '#d97706';
  return '#dc2626';
}

/**
 * src/screens/PatientsScreen.js
 * Patient list with search, type-filter, and "Load More" pagination.
 * Mirrors pages/patients/index.js from the Next.js frontend.
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, FlatList, TextInput, TouchableOpacity,
  ActivityIndicator, StyleSheet, Modal, SafeAreaView,
} from 'react-native';
import PatientCard from '../components/PatientCard';
import LoadMoreButton from '../components/LoadMoreButton';
import { buildPatientsUrl, fetcher } from '../lib/api';

const PAGE_SIZE = 10;

const DIABETES_TYPES = ['', 'Type 1', 'Type 2', 'LADA', 'Gestational', 'Prediabetes', 'Other'];

export default function PatientsScreen() {
  const [patients,         setPatients]         = useState([]);
  const [skip,             setSkip]             = useState(0);
  const [hasMore,          setHasMore]          = useState(false);
  const [isLoading,        setIsLoading]        = useState(false);
  const [error,            setError]            = useState(null);
  const [search,           setSearch]           = useState('');
  const [debouncedSearch,  setDebouncedSearch]  = useState('');
  const [typeFilter,       setTypeFilter]       = useState('');
  const [pickerVisible,    setPickerVisible]    = useState(false);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  // Reset when query changes
  useEffect(() => {
    setPatients([]);
    setSkip(0);
    setHasMore(false);
    setError(null);
  }, [debouncedSearch, typeFilter]);

  // Fetch function
  const fetchPatients = useCallback(async (currentSkip) => {
    setIsLoading(true);
    setError(null);
    try {
      const url = buildPatientsUrl(currentSkip, PAGE_SIZE, debouncedSearch, typeFilter);
      const data = await fetcher(url);
      setPatients((prev) =>
        currentSkip === 0 ? data.patients : [...prev, ...data.patients]
      );
      setHasMore(data.has_more);
      setSkip(currentSkip + PAGE_SIZE);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, [debouncedSearch, typeFilter]);

  useEffect(() => { fetchPatients(0); }, [fetchPatients]);

  const handleLoadMore = () => {
    if (!isLoading && hasMore) fetchPatients(skip);
  };

  // ── Render helpers ────────────────────────────────────────────────────────

  const ListHeader = (
    <View style={styles.header}>
      {/* Search bar */}
      <View style={styles.searchRow}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Search patients by name…"
          placeholderTextColor="#9ca3af"
          value={search}
          onChangeText={setSearch}
          returnKeyType="search"
          clearButtonMode="while-editing"
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')} style={styles.clearBtn}>
            <Text style={styles.clearText}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Type filter selector */}
      <TouchableOpacity
        style={styles.pickerTrigger}
        onPress={() => setPickerVisible(true)}
        activeOpacity={0.7}
      >
        <Text style={[styles.pickerText, typeFilter ? styles.pickerTextActive : null]}>
          {typeFilter || 'All Diabetes Types'}
        </Text>
        <Text style={styles.pickerArrow}>▾</Text>
      </TouchableOpacity>

      {/* Error */}
      {error && (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>Failed to load patients: {error}</Text>
        </View>
      )}

      {/* Empty state */}
      {!isLoading && patients.length === 0 && !error && (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>🔍</Text>
          <Text style={styles.emptyTitle}>No patients found</Text>
          {(debouncedSearch || typeFilter) && (
            <Text style={styles.emptySub}>Try adjusting your search or filter</Text>
          )}
        </View>
      )}

      {/* Initial loading skeletons */}
      {isLoading && patients.length === 0 && (
        <View style={styles.skeletonList}>
          {[0, 1, 2, 3].map((i) => (
            <View key={i} style={styles.skeleton} />
          ))}
        </View>
      )}
    </View>
  );

  const ListFooter = (
    <View style={styles.footer}>
      {patients.length > 0 && (
        <Text style={styles.countText}>
          Showing {patients.length} patient{patients.length !== 1 ? 's' : ''}
          {(debouncedSearch || typeFilter) ? ' matching your filter' : ''}
        </Text>
      )}
      <LoadMoreButton
        onClick={handleLoadMore}
        isLoading={isLoading && patients.length > 0}
        hasMore={hasMore}
      />
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={patients}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => <PatientCard patient={item} />}
        ListHeaderComponent={ListHeader}
        ListFooterComponent={ListFooter}
        contentContainerStyle={styles.listContent}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      />

      {/* Type picker modal */}
      <Modal
        visible={pickerVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setPickerVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setPickerVisible(false)}
        >
          <View style={styles.pickerSheet}>
            <Text style={styles.pickerSheetTitle}>Filter by Type</Text>
            {DIABETES_TYPES.map((type) => (
              <TouchableOpacity
                key={type || '__all__'}
                style={[styles.pickerOption, typeFilter === type && styles.pickerOptionActive]}
                onPress={() => { setTypeFilter(type); setPickerVisible(false); }}
              >
                <Text style={[styles.pickerOptionText, typeFilter === type && styles.pickerOptionTextActive]}>
                  {type || 'All Diabetes Types'}
                </Text>
                {typeFilter === type && <Text style={styles.checkmark}>✓</Text>}
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb' },
  listContent: { paddingHorizontal: 16, paddingBottom: 16 },

  header: { paddingTop: 12, gap: 10, marginBottom: 10 },
  searchRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#fff', borderRadius: 12, borderWidth: 1,
    borderColor: '#e5e7eb', paddingHorizontal: 12, height: 44,
  },
  searchIcon: { fontSize: 14, marginRight: 6 },
  searchInput: { flex: 1, fontSize: 14, color: '#111827' },
  clearBtn: { padding: 4 },
  clearText: { color: '#9ca3af', fontSize: 14 },

  pickerTrigger: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: '#fff', borderRadius: 12, borderWidth: 1,
    borderColor: '#e5e7eb', paddingHorizontal: 14, height: 44,
  },
  pickerText: { fontSize: 14, color: '#9ca3af' },
  pickerTextActive: { color: '#111827' },
  pickerArrow: { color: '#9ca3af', fontSize: 14 },

  errorBox: {
    backgroundColor: '#fef2f2', borderRadius: 10, borderWidth: 1,
    borderColor: '#fca5a5', padding: 12,
  },
  errorText: { color: '#b91c1c', fontSize: 13 },

  emptyState: { alignItems: 'center', paddingVertical: 40, gap: 6 },
  emptyIcon: { fontSize: 36 },
  emptyTitle: { fontWeight: '600', color: '#6b7280', fontSize: 16 },
  emptySub:   { color: '#9ca3af', fontSize: 13 },

  skeletonList: { gap: 10 },
  skeleton: {
    backgroundColor: '#e5e7eb', borderRadius: 14, height: 80,
    opacity: 0.6,
  },

  footer: { alignItems: 'center', paddingTop: 4, paddingBottom: 24, gap: 8 },
  countText: { color: '#9ca3af', fontSize: 12 },

  // Modal picker
  modalOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.4)' },
  pickerSheet: {
    backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20,
    paddingTop: 20, paddingBottom: 40, paddingHorizontal: 20,
  },
  pickerSheetTitle: { fontWeight: '700', fontSize: 16, marginBottom: 16, color: '#111827' },
  pickerOption: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#f3f4f6',
  },
  pickerOptionActive: { backgroundColor: '#f0fdfa' },
  pickerOptionText: { fontSize: 15, color: '#374151' },
  pickerOptionTextActive: { color: '#0d9488', fontWeight: '600' },
  checkmark: { color: '#0d9488', fontSize: 18 },
});

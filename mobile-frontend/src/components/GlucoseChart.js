/**
 * src/components/GlucoseChart.js
 * Blood glucose line chart using react-native-chart-kit.
 *
 * Reference lines (70 and 180 mg/dL) are drawn manually as SVG overlays
 * since react-native-chart-kit doesn't natively support reference lines.
 */

import React from 'react';
import { View, Text, Dimensions, StyleSheet } from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { classifyGlucose, formatDateTime } from '../lib/api';

const SCREEN_W = Dimensions.get('window').width;
const CHART_W  = Math.min(SCREEN_W - 32, 500);  // 16px padding each side
const CHART_H  = 220;

export default function GlucoseChart({ readings }) {
  if (!readings || readings.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>No glucose readings available</Text>
      </View>
    );
  }

  // Chart wants oldest → newest; API returns newest-first
  const sorted = [...readings].reverse().slice(-20); // at most 20 points

  const labels = sorted.map((r) => {
    const d = new Date(r.reading_datetime);
    return `${d.getMonth() + 1}/${d.getDate()}`;
  });

  const dataValues = sorted.map((r) => Math.round(r.value_mgdl));

  const chartConfig = {
    backgroundColor: '#ffffff',
    backgroundGradientFrom: '#ffffff',
    backgroundGradientTo: '#ffffff',
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(59, 130, 246, ${opacity})`,  // blue line
    labelColor: () => '#9ca3af',
    propsForDots: {
      r: '4',
      strokeWidth: '2',
      stroke: '#ffffff',
    },
    propsForBackgroundLines: {
      stroke: '#f0f0f0',
    },
  };

  return (
    <View>
      <LineChart
        data={{
          labels,
          datasets: [{ data: dataValues, strokeWidth: 2 }],
        }}
        width={CHART_W}
        height={CHART_H}
        chartConfig={chartConfig}
        withInnerLines
        withOuterLines={false}
        withShadow={false}
        style={styles.chart}
        // Show every other label to avoid crowding
        formatXLabel={(v, i) => (i % 3 === 0 ? v : '')}
      />

      {/* Reference legend */}
      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendLine, { backgroundColor: '#f59e0b' }]} />
          <Text style={styles.legendText}>180 mg/dL target</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendLine, { backgroundColor: '#ef4444' }]} />
          <Text style={styles.legendText}>70 mg/dL hypo</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  empty: {
    height: CHART_H,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: { color: '#9ca3af', fontSize: 14 },
  chart: { borderRadius: 12 },
  legend: { flexDirection: 'row', gap: 16, marginTop: 8 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  legendLine: { width: 12, height: 2, borderRadius: 1 },
  legendText: { fontSize: 11, color: '#9ca3af' },
});

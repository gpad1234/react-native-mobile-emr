/**
 * src/navigation/AppNavigator.js
 * ================================
 * Root navigator:
 *   Bottom Tab Navigator  (Dashboard | Patients | Search)
 *     └─ Patients Stack  → PatientsScreen → PatientDetailScreen
 *
 * Mirrors the NavBar + routing from the Next.js frontend.
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';

import DashboardScreen   from '../screens/DashboardScreen';
import PatientsScreen    from '../screens/PatientsScreen';
import PatientDetailScreen from '../screens/PatientDetailScreen';

const Tab   = createBottomTabNavigator();
const Stack = createStackNavigator();

// ── Patients stack (list → detail) ───────────────────────────────────────────
function PatientsStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="PatientsList"
        component={PatientsScreen}
        options={{
          title: 'Patients',
          headerStyle: styles.header,
          headerTitleStyle: styles.headerTitle,
          headerTintColor: '#0d9488',
        }}
      />
      <Stack.Screen
        name="PatientDetail"
        component={PatientDetailScreen}
        options={({ route }) => ({
          title: route.params?.title || 'Patient',
          headerStyle: styles.header,
          headerTitleStyle: styles.headerTitle,
          headerTintColor: '#0d9488',
          headerBackTitle: 'Back',
        })}
      />
    </Stack.Navigator>
  );
}

// ── Bottom Tab icons ──────────────────────────────────────────────────────────
function TabIcon({ emoji, label, focused }) {
  return (
    <View style={[tabStyles.iconContainer, focused && tabStyles.iconActive]}>
      <Text style={tabStyles.emoji}>{emoji}</Text>
      <Text style={[tabStyles.label, focused && tabStyles.labelActive]}>{label}</Text>
    </View>
  );
}

// ── Root navigator ────────────────────────────────────────────────────────────
export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={{
          tabBarStyle: tabStyles.bar,
          tabBarShowLabel: false,
          headerStyle: styles.header,
          headerTitleStyle: styles.headerTitle,
        }}
      >
        <Tab.Screen
          name="Dashboard"
          component={DashboardScreen}
          options={{
            title: 'Dashboard',
            headerTitle: () => (
              <Text style={styles.brandTitle}>
                <Text style={{ color: '#0d9488' }}>Diabetes</Text> EMR
              </Text>
            ),
            tabBarIcon: ({ focused }) => (
              <TabIcon emoji="🏠" label="Dashboard" focused={focused} />
            ),
          }}
        />
        <Tab.Screen
          name="Patients"
          component={PatientsStack}
          options={{
            headerShown: false,   // Stack handles its own header
            tabBarIcon: ({ focused }) => (
              <TabIcon emoji="👥" label="Patients" focused={focused} />
            ),
          }}
        />
        <Tab.Screen
          name="Search"
          component={PatientsScreen}  // reuse — automatically focuses search
          options={{
            title: 'Search',
            tabBarIcon: ({ focused }) => (
              <TabIcon emoji="🔍" label="Search" focused={focused} />
            ),
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: '#ffffff',
    elevation: 0,
    shadowColor: 'transparent',
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  headerTitle: { fontSize: 17, fontWeight: '600', color: '#111827' },
  brandTitle:  { fontSize: 17, fontWeight: '700', color: '#111827' },
});

const tabStyles = StyleSheet.create({
  bar: {
    backgroundColor: '#ffffff',
    borderTopColor: '#f3f4f6',
    borderTopWidth: 1,
    height: 64,
    paddingBottom: 8,
  },
  iconContainer: {
    alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: 16, paddingVertical: 6,
    borderRadius: 16,
    gap: 2,
  },
  iconActive: { backgroundColor: '#f0fdfa' },
  emoji: { fontSize: 22 },
  label: { fontSize: 11, color: '#9ca3af', fontWeight: '500' },
  labelActive: { color: '#0d9488', fontWeight: '700' },
});

/**
 * App.js - Root entry point for the Diabetes EMR React Native app.
 *
 * Backend: FastAPI (unchanged) running at http://localhost:8000
 * To change the API URL, edit src/lib/api.js → BASE_URL.
 *
 * Run:
 *   npx expo start
 */

import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AppNavigator from './src/navigation/AppNavigator';

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <AppNavigator />
    </SafeAreaProvider>
  );
}


import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView, StyleSheet } from 'react-native';

// Importación de todas las pantallas
import MapScreen from './src/screens/MapScreen';
import ReportScreen from './src/screens/ReportScreen';
import ChatAIScreen from './src/screens/ChatAIScreen'; 
import ProfileScreen from './src/screens/ProfileScreen'; 
import MedicalScreen from './src/screens/security/MedicalScreen'; 
import SOSScreen from './src/screens/security/SOSScreen'; 
import SettingsScreen from './src/screens/security/SettingsScreen'; 

export default function App() {
  const [currentTab, setCurrentTab] = useState('map');

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      
      {currentTab === 'map' && (
        <MapScreen onNavigateTab={(tab) => setCurrentTab(tab)} />
      )}
      
      {currentTab === 'alerts' && (
        <ReportScreen
          onBack={() => setCurrentTab('map')}
          onNavigateTab={(tab) => setCurrentTab(tab)}
        />
      )}
      
      {currentTab === 'chat' && (
        <ChatAIScreen
          onBack={() => setCurrentTab('map')}
          onNavigateTab={(tab) => setCurrentTab(tab)}
        />
      )}
      
      {currentTab === 'profile' && (
        <ProfileScreen
          onBack={() => setCurrentTab('map')}
          onNavigateTab={(tab) => setCurrentTab(tab)}
        />
      )}

      {currentTab === 'medical_info' && (
        <MedicalScreen
          onBack={() => setCurrentTab('profile')}
        />
      )}

      {currentTab === 'sos_contacts' && (
        <SOSScreen
          onBack={() => setCurrentTab('profile')}
        />
      )}

      {currentTab === 'settings' && (
        <SettingsScreen
          onBack={() => setCurrentTab('profile')}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#070B11',
  },
});
import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView, StyleSheet } from 'react-native';

import MapScreen from './src/screens/MapScreen';
import ReportScreen from './src/screens/ReportScreen';
import ChatAIScreen from './src/screens/ChatAIScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import MedicalScreen from './src/screens/security/MedicalScreen';
import SettingsScreen from './src/screens/security/SettingsScreen';
import ChangePasswordScreen from './src/screens/security/ChangePasswordScreen';
import HelpCenterScreen from './src/screens/security/HelpCenterScreen';
import TermsConditionsScreen from './src/screens/security/TermsConditionsScreen';

export default function App() {
  const [currentTab, setCurrentTab] = useState('map');

  // ESTADOS GLOBALES DE SESIÓN
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userId, setUserId] = useState(null);
  const [userData, setUserData] = useState({
    fullName: 'Usuario SecureMapp',
    username: 'usuario_bogota',
    email: '',
    phone: '',
  });

  // RUTA SEGURA RECOMENDADA POR IA-AEGIS
  const [activeRoute, setActiveRoute] = useState(null);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />

      {currentTab === 'map' && (
        <MapScreen
          onNavigateTab={(tab) => setCurrentTab(tab)}
          activeRoute={activeRoute}
          onClearRoute={() => setActiveRoute(null)}
        />
      )}

      {currentTab === 'alerts' && (
        <ReportScreen
          onBack={() => setCurrentTab('map')}
          onNavigateTab={(tab) => setCurrentTab(tab)}
          userId={userId}
        />
      )}

      {currentTab === 'chat' && (
        <ChatAIScreen
          onBack={() => setCurrentTab('map')}
          onNavigateTab={(tab) => setCurrentTab(tab)}
          onSelectRoute={(routeComparison) => {
            setActiveRoute(routeComparison);
            setCurrentTab('map');
          }}
        />
      )}

      {currentTab === 'profile' && (
        <ProfileScreen
          onBack={() => setCurrentTab('map')}
          onNavigateTab={(tab) => setCurrentTab(tab)}
          isLoggedIn={isLoggedIn}
          setIsLoggedIn={setIsLoggedIn}
          userId={userId}
          setUserId={setUserId}
          userData={userData}
          setUserData={setUserData}
        />
      )}

      {currentTab === 'medical_info' && (
        <MedicalScreen
          onBack={() => setCurrentTab('profile')}
          userId={userId}
        />
      )}

      {currentTab === 'settings' && (
        <SettingsScreen
          onBack={() => setCurrentTab('profile')}
          onNavigate={(tab) => setCurrentTab(tab)}
          userId={userId}
          onDeleteAccount={() => {
            setUserId(null);
            setIsLoggedIn(false);
            setCurrentTab('profile');
          }}
        />
      )}

      {currentTab === 'change_password' && (
        <ChangePasswordScreen
          onBack={() => setCurrentTab('settings')}
          userId={userId}
        />
      )}

      {currentTab === 'help_center' && (
        <HelpCenterScreen
          onBack={() => setCurrentTab('settings')}
        />
      )}

      {currentTab === 'terms_conditions' && (
        <TermsConditionsScreen
          onBack={() => setCurrentTab('settings')}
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
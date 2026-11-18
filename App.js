import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView, StyleSheet } from 'react-native';

import MapScreen from './src/screens/MapScreen';
import ReportScreen from './src/screens/ReportScreen';
import ChatAIScreen from './src/screens/ChatAIScreen'; 
import ProfileScreen from './src/screens/ProfileScreen'; 
import MedicalScreen from './src/screens/security/MedicalScreen'; 
// Eliminamos SOSScreen de las importaciones
import SettingsScreen from './src/screens/security/SettingsScreen'; 
import ChangePasswordScreen from './src/screens/security/ChangePasswordScreen';
import HelpCenterScreen from './src/screens/security/HelpCenterScreen'; 
import TermsConditionsScreen from './src/screens/security/TermsConditionsScreen';

export default function App() {
  const [currentTab, setCurrentTab] = useState('map');
  
  // ESTADO GLOBAL: Controla el inicio de sesión para que no se pierda al cambiar de pantalla
  const [isLoggedIn, setIsLoggedIn] = useState(false);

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
          isLoggedIn={isLoggedIn} // Pasamos el estado
          setIsLoggedIn={setIsLoggedIn} // Pasamos la función para actualizarlo
        />
      )}

      {currentTab === 'medical_info' && (
        <MedicalScreen
          onBack={() => setCurrentTab('profile')}
        />
      )}

      {/* Se eliminó la ruta condicional de sos_contacts */}

      {currentTab === 'settings' && (
       <SettingsScreen
        onBack={() => setCurrentTab('profile')}
        onNavigate={(tab) => setCurrentTab(tab)}
        onDeleteAccount={() => {
          setIsLoggedIn(false);
          setCurrentTab('profile');
         }}
       />
      )}

      {currentTab === 'change_password' && (
        <ChangePasswordScreen
          onBack={() => setCurrentTab('settings')}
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
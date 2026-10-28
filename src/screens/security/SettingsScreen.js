import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  ScrollView,
  Switch,
} from 'react-native';
import { Feather, MaterialIcons, Ionicons } from '@expo/vector-icons';

export default function SettingsScreen({ onBack }) {
  // Estados para los interruptores
  const [pushNotifications, setPushNotifications] = useState(true);
  const [overrideSilence, setOverrideSilence] = useState(false);
  const [backgroundLocation, setBackgroundLocation] = useState(true);
  const [biometrics, setBiometrics] = useState(false);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0B0F17" />

      {/* --- ENCABEZADO --- */}
      <SafeAreaView style={styles.headerSafeArea}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={onBack}>
            <Feather name="arrow-left" size={26} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Ajustes</Text>
          <View style={{ width: 26 }} />
        </View>
      </SafeAreaView>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        
        {/* --- SECCIÓN 1: CUENTA Y SEGURIDAD --- */}
        <Text style={styles.sectionTitle}>Cuenta y Seguridad</Text>
        <View style={styles.card}>
          <TouchableOpacity style={styles.row}>
            <View style={styles.rowIconText}>
              <Feather name="lock" size={20} color="#94A3B8" />
              <Text style={styles.rowText}>Cambiar contraseña</Text>
            </View>
            <Feather name="chevron-right" size={20} color="#64748B" />
          </TouchableOpacity>
          <View style={styles.divider} />
          <View style={styles.row}>
            <View style={styles.rowIconText}>
              <Ionicons name="finger-print" size={20} color="#94A3B8" />
              <Text style={styles.rowText}>Acceso biométrico</Text>
            </View>
            <Switch
              value={biometrics}
              onValueChange={setBiometrics}
              trackColor={{ false: '#334155', true: '#0095FF' }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        {/* --- SECCIÓN 2: NOTIFICACIONES DE PELIGRO --- */}
        <Text style={styles.sectionTitle}>Notificaciones de Peligro</Text>
        <View style={styles.card}>
          <View style={styles.row}>
            <View style={styles.rowIconText}>
              <Feather name="bell" size={20} color="#94A3B8" />
              <View>
                <Text style={styles.rowText}>Alertas push</Text>
                <Text style={styles.rowSubText}>Incidentes cercanos (3km)</Text>
              </View>
            </View>
            <Switch
              value={pushNotifications}
              onValueChange={setPushNotifications}
              trackColor={{ false: '#334155', true: '#0095FF' }}
              thumbColor="#FFFFFF"
            />
          </View>
          <View style={styles.divider} />
          <View style={styles.row}>
            <View style={styles.rowIconText}>
              <Feather name="volume-2" size={20} color="#94A3B8" />
              <View>
                <Text style={styles.rowText}>Ignorar modo silencio</Text>
                <Text style={styles.rowSubText}>Solo para alertas críticas (SOS)</Text>
              </View>
            </View>
            <Switch
              value={overrideSilence}
              onValueChange={setOverrideSilence}
              trackColor={{ false: '#334155', true: '#EF4444' }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        {/* --- SECCIÓN 3: PRIVACIDAD Y UBICACIÓN --- */}
        <Text style={styles.sectionTitle}>Privacidad</Text>
        <View style={styles.card}>
          <View style={styles.row}>
            <View style={styles.rowIconText}>
              <Feather name="map-pin" size={20} color="#94A3B8" />
              <View>
                <Text style={styles.rowText}>Ubicación en segundo plano</Text>
                <Text style={styles.rowSubText}>Necesario para avisos automáticos</Text>
              </View>
            </View>
            <Switch
              value={backgroundLocation}
              onValueChange={setBackgroundLocation}
              trackColor={{ false: '#334155', true: '#0095FF' }}
              thumbColor="#FFFFFF"
            />
          </View>
          <View style={styles.divider} />
          <TouchableOpacity style={styles.row}>
            <View style={styles.rowIconText}>
              <Feather name="download" size={20} color="#94A3B8" />
              <Text style={styles.rowText}>Descargar mis datos</Text>
            </View>
            <Feather name="chevron-right" size={20} color="#64748B" />
          </TouchableOpacity>
        </View>

        {/* --- SECCIÓN 4: SOPORTE Y ZONA DE PELIGRO --- */}
        <Text style={styles.sectionTitle}>Soporte</Text>
        <View style={styles.card}>
          <TouchableOpacity style={styles.row}>
            <View style={styles.rowIconText}>
              <Feather name="help-circle" size={20} color="#94A3B8" />
              <Text style={styles.rowText}>Centro de ayuda</Text>
            </View>
            <Feather name="chevron-right" size={20} color="#64748B" />
          </TouchableOpacity>
          <View style={styles.divider} />
          <TouchableOpacity style={styles.row}>
            <View style={styles.rowIconText}>
              <Feather name="file-text" size={20} color="#94A3B8" />
              <Text style={styles.rowText}>Términos y condiciones</Text>
            </View>
            <Feather name="chevron-right" size={20} color="#64748B" />
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.deleteButton}>
          <Feather name="trash-2" size={18} color="#EF4444" />
          <Text style={styles.deleteButtonText}>Eliminar cuenta definitivamente</Text>
        </TouchableOpacity>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#070B11',
  },
  headerSafeArea: {
    backgroundColor: '#0B0F17',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 40,
  },
  sectionTitle: {
    color: '#94A3B8',
    fontSize: 13,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 12,
    marginLeft: 4,
  },
  card: {
    backgroundColor: '#0F141C',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#1E293B',
    marginBottom: 24,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  rowIconText: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    paddingRight: 16,
  },
  rowText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '500',
  },
  rowSubText: {
    color: '#64748B',
    fontSize: 12,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: '#1E293B',
    marginLeft: 48,
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderRadius: 12,
    paddingVertical: 16,
    marginTop: 12,
    gap: 8,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
  },
  deleteButtonText: {
    color: '#EF4444',
    fontSize: 15,
    fontWeight: 'bold',
  },
});
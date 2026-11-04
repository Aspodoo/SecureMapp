import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  ScrollView,
  Switch,
} from 'react-native';
import { Feather, MaterialIcons, Ionicons, FontAwesome } from '@expo/vector-icons';

export default function ProfileScreen({ onBack, onNavigateTab }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [authMode, setAuthMode] = useState('login'); 
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [isAnonymous, setIsAnonymous] = useState(false);

  // NUEVO ESTADO: Tipo de documento por defecto
  const [docType, setDocType] = useState('CC');

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0B0F17" />

      {/* --- ENCABEZADO --- */}
      <SafeAreaView style={styles.headerSafeArea}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={onBack}>
            <Feather name="arrow-left" size={26} color="#FFFFFF" />
          </TouchableOpacity>

          <View style={styles.logoContainer}>
            <MaterialIcons name="security" size={24} color="#0095FF" />
            <Text style={styles.logoText}>
              securem<Text style={styles.redDot}>a</Text>pp
            </Text>
          </View>

          <View style={{ width: 26 }} />
        </View>
      </SafeAreaView>

      {/* --- LÓGICA CONDICIONAL: AUTENTICACIÓN vs PERFIL --- */}
      {!isLoggedIn ? (
        
        authMode === 'login' ? (
          // --- VISTA 1.A: FORMULARIO DE INICIO DE SESIÓN ---
          <ScrollView contentContainerStyle={styles.authScroll} showsVerticalScrollIndicator={false}>
            <View style={styles.authLogoContainer}>
              <MaterialIcons name="security" size={72} color="#0095FF" style={{ marginBottom: 8 }} />
              <Text style={styles.authLogoText}>
                securem<Text style={styles.redDot}>a</Text>pp
              </Text>
            </View>

            <Text style={styles.inputLabel}>Correo Electrónico</Text>
            <TextInput
              style={styles.authInput}
              placeholder="usuario@ejemplo.com"
              placeholderTextColor="#64748B"
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <Text style={styles.inputLabel}>Contraseña</Text>
            <TextInput
              style={styles.authInput}
              placeholder="••••••••"
              placeholderTextColor="#64748B"
              secureTextEntry={true}
            />

            <TouchableOpacity style={styles.authButton} onPress={() => setIsLoggedIn(true)}>
              <Text style={styles.authButtonText}>Iniciar Sesión</Text>
            </TouchableOpacity>

            <Text style={styles.dividerText}>______ o continúa con ______</Text>

            <View style={styles.socialRow}>
              <TouchableOpacity style={[styles.socialBtn, styles.socialBtnGoogle]}>
                <FontAwesome name="google" size={14} color="#EA4335" style={styles.socialIcon} />
                <Text style={[styles.socialTextBase, styles.socialTextGoogle]}>Google</Text>
              </TouchableOpacity>

              <TouchableOpacity style={[styles.socialBtn, styles.socialBtnFb]}>
                <FontAwesome name="facebook" size={14} color="#FFFFFF" style={styles.socialIcon} />
                <Text style={[styles.socialTextBase, styles.socialTextFb]}>Facebook</Text>
              </TouchableOpacity>

              <TouchableOpacity style={[styles.socialBtn, styles.socialBtnApple]}>
                <FontAwesome name="apple" size={14} color="#FFFFFF" style={styles.socialIcon} />
                <Text style={[styles.socialTextBase, styles.socialTextApple]}>Apple</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.toggleAuthContainer}>
              <Text style={styles.toggleAuthPrompt}>¿No tienes cuenta?</Text>
              <TouchableOpacity onPress={() => setAuthMode('register')}>
                <Text style={styles.toggleAuthLink}>Registrarse</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        ) : (
          // --- VISTA 1.B: FORMULARIO DE REGISTRO (ACTUALIZADO CON TIPO DE DOC) ---
          <ScrollView contentContainerStyle={styles.authScroll} showsVerticalScrollIndicator={false}>
            <View style={styles.authLogoContainer}>
              <MaterialIcons name="person-add-alt-1" size={56} color="#0095FF" style={{ marginBottom: 12 }} />
              <Text style={[styles.authLogoText, { fontSize: 24 }]}>
                crear <Text style={styles.redDot}>cuenta</Text>
              </Text>
            </View>

            <Text style={styles.inputLabel}>Nombre Completo</Text>
            <TextInput
              style={styles.authInput}
              placeholder="Ej. Juan Pérez"
              placeholderTextColor="#64748B"
            />

            {/* NUEVO: SELECTOR DE TIPO DE DOCUMENTO */}
            <Text style={styles.inputLabel}>Tipo de Documento</Text>
            <View style={styles.docTypeContainer}>
              {['CC', 'TI', 'CE', 'PEP'].map((type) => (
                <TouchableOpacity
                  key={type}
                  style={[styles.docTypeBtn, docType === type && styles.docTypeBtnActive]}
                  onPress={() => setDocType(type)}
                >
                  <Text style={[styles.docTypeText, docType === type && styles.docTypeTextActive]}>
                    {type}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.inputLabel}>Número de Documento</Text>
            <TextInput
              style={styles.authInput}
              placeholder="Ej. 1000222333"
              placeholderTextColor="#64748B"
              keyboardType="numeric"
            />

            <View style={styles.rowInputs}>
              <View style={styles.halfInputContainer}>
                <Text style={styles.inputLabel}>F. Nacimiento</Text>
                <TextInput
                  style={styles.authInput}
                  placeholder="DD/MM/AAAA"
                  placeholderTextColor="#64748B"
                  keyboardType="numeric"
                />
              </View>
              <View style={styles.halfInputContainer}>
                <Text style={styles.inputLabel}>F. Expedición</Text>
                <TextInput
                  style={styles.authInput}
                  placeholder="DD/MM/AAAA"
                  placeholderTextColor="#64748B"
                  keyboardType="numeric"
                />
              </View>
            </View>

            <Text style={styles.inputLabel}>Nombre de Usuario</Text>
            <TextInput
              style={styles.authInput}
              placeholder="Ej. juanperez99"
              placeholderTextColor="#64748B"
              autoCapitalize="none"
            />

            <Text style={styles.inputLabel}>Correo Electrónico</Text>
            <TextInput
              style={styles.authInput}
              placeholder="usuario@ejemplo.com"
              placeholderTextColor="#64748B"
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <Text style={styles.inputLabel}>Contraseña</Text>
            <TextInput
              style={styles.authInput}
              placeholder="Mínimo 8 caracteres"
              placeholderTextColor="#64748B"
              secureTextEntry={true}
            />

            <Text style={styles.inputLabel}>Confirmar Contraseña</Text>
            <TextInput
              style={styles.authInput}
              placeholder="Repite tu contraseña"
              placeholderTextColor="#64748B"
              secureTextEntry={true}
            />

            <TouchableOpacity style={styles.authButton} onPress={() => setIsLoggedIn(true)}>
              <Text style={styles.authButtonText}>Registrarme</Text>
            </TouchableOpacity>

            <View style={[styles.toggleAuthContainer, { marginTop: 32 }]}>
              <Text style={styles.toggleAuthPrompt}>¿Ya tienes cuenta?</Text>
              <TouchableOpacity onPress={() => setAuthMode('login')}>
                <Text style={styles.toggleAuthLink}>Iniciar Sesión</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        )
      ) : (
        // --- VISTA 2: PERFIL DEL USUARIO ---
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <View style={styles.topSection}>
            <View style={styles.avatarWrapper}>
              <View style={styles.avatarCircle}>
                <Feather name="user" size={64} color="#1E2634" />
              </View>
              <TouchableOpacity style={styles.editBadge}>
                <Feather name="edit-2" size={14} color="#CBD5E1" />
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.settingsPill} onPress={() => onNavigateTab('settings')}>
              <Feather name="settings" size={20} color="#1E2634" />
              <Text style={styles.settingsText}>Ajustes</Text>
            </TouchableOpacity>

            <View style={styles.themePill}>
              <Feather name="sun" size={22} color={isDarkMode ? '#64748B' : '#F59E0B'} />
              <TouchableOpacity
                style={[styles.switchTrack, { backgroundColor: isDarkMode ? '#6D5BB6' : '#94A3B8' }]}
                onPress={() => setIsDarkMode(!isDarkMode)}
                activeOpacity={0.8}
              >
                <View style={[styles.switchThumb, isDarkMode ? styles.thumbRight : styles.thumbLeft]} />
              </TouchableOpacity>
              <Feather name="moon" size={22} color={isDarkMode ? '#CBD5E1' : '#64748B'} />
            </View>
          </View>

          <View style={styles.securitySection}>
            <Text style={styles.sectionTitle}>Mi Impacto Ciudadano</Text>
            
            <View style={styles.statsCard}>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>12</Text>
                <Text style={styles.statLabel}>Reportes</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Ionicons name="shield-checkmark" size={28} color="#22C55E" />
                <Text style={[styles.statLabel, { marginTop: 4 }]}>Confiable</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>4</Text>
                <Text style={styles.statLabel}>Rutas Seguras</Text>
              </View>
            </View>

            <Text style={styles.sectionTitle}>Centro de Seguridad</Text>

            <View style={styles.optionsMenu}>
              
              <View style={styles.menuRow}>
                <View style={styles.menuIconText}>
                  <View style={[styles.iconBox, { backgroundColor: 'rgba(0, 149, 255, 0.15)' }]}>
                    <Feather name="eye-off" size={18} color="#0095FF" />
                  </View>
                  <View>
                    <Text style={styles.menuTitle}>Modo Anónimo</Text>
                    <Text style={styles.menuSub}>Ocultar mi nombre en reportes</Text>
                  </View>
                </View>
                <Switch
                  value={isAnonymous}
                  onValueChange={setIsAnonymous}
                  trackColor={{ false: '#334155', true: '#0095FF' }}
                  thumbColor="#FFFFFF"
                />
              </View>

              <View style={styles.menuDivider} />

              <TouchableOpacity 
                style={styles.menuRow}
                onPress={() => onNavigateTab('sos_contacts')}
              >
                <View style={styles.menuIconText}>
                  <View style={[styles.iconBox, { backgroundColor: 'rgba(239, 68, 68, 0.15)' }]}>
                    <Feather name="phone-call" size={18} color="#EF4444" />
                  </View>
                  <View>
                    <Text style={styles.menuTitle}>Contactos SOS</Text>
                    <Text style={styles.menuSub}>Avisar en caso de emergencia</Text>
                  </View>
                </View>
                <Feather name="chevron-right" size={20} color="#64748B" />
              </TouchableOpacity>

              <View style={styles.menuDivider} />

              <TouchableOpacity 
                style={styles.menuRow} 
                onPress={() => onNavigateTab('medical_info')}
              >
                <View style={styles.menuIconText}>
                  <View style={[styles.iconBox, { backgroundColor: 'rgba(34, 197, 94, 0.15)' }]}>
                    <Feather name="heart" size={18} color="#22C55E" />
                  </View>
                  <View>
                    <Text style={styles.menuTitle}>Información Médica</Text>
                    <Text style={styles.menuSub}>Datos vitales para rescatistas</Text>
                  </View>
                </View>
                <Feather name="chevron-right" size={20} color="#64748B" />
              </TouchableOpacity>

            </View>
          </View>
          
          <TouchableOpacity 
            style={[styles.authButton, { marginHorizontal: 20, marginTop: 32, backgroundColor: '#1E293B' }]} 
            onPress={() => setIsLoggedIn(false)}
          >
            <Text style={styles.authButtonText}>Cerrar Sesión</Text>
          </TouchableOpacity>

          <View style={{ height: 100 }} /> 
        </ScrollView>
      )}

      {/* --- BARRA INFERIOR --- */}
      <View style={styles.bottomBarContainer}>
        <View style={styles.bottomBar}>
          <TouchableOpacity style={styles.tabButton} onPress={() => onNavigateTab('map')}>
            <Feather name="map" size={22} color="#FFFFFF" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.tabButton} onPress={() => onNavigateTab('alerts')}>
            <Feather name="alert-triangle" size={22} color="#FFFFFF" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.tabButton} onPress={() => onNavigateTab('chat')}>
            <View style={styles.aiIconWrapper}>
              <Ionicons name="chatbubble-outline" size={24} color="#FFFFFF" />
              <Text style={[styles.aiInsideText, { color: '#FFFFFF' }]}>IA</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.tabButton, styles.activeTabButton]}>
            <Feather name="user" size={22} color="#0B0F17" />
          </TouchableOpacity>
        </View>
      </View>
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
  },
  backButton: {
    padding: 4,
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  logoText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  redDot: {
    color: '#FF2E56',
  },
  scrollContent: {
    paddingTop: 36,
  },
  topSection: {
    alignItems: 'flex-start',
    paddingHorizontal: 28,
  },
  avatarWrapper: {
    alignSelf: 'center',
    position: 'relative',
    marginBottom: 44,
  },
  avatarCircle: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: '#CBD5E1',
    justifyContent: 'center',
    alignItems: 'center',
  },
  editBadge: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#475569',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#070B11',
  },
  settingsPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E2E8F0',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 24,
    gap: 10,
    marginBottom: 20,
  },
  settingsText: {
    color: '#334155',
    fontSize: 20,
    fontWeight: '500',
    letterSpacing: 0.3,
  },
  themePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#CBD5E1',
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 24,
    gap: 12,
  },
  switchTrack: {
    width: 58,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  switchThumb: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#FFFFFF',
  },
  thumbLeft: {
    alignSelf: 'flex-start',
  },
  thumbRight: {
    alignSelf: 'flex-end',
  },
  securitySection: {
    marginTop: 40,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    color: '#94A3B8',
    fontSize: 14,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 12,
    marginLeft: 4,
  },
  statsCard: {
    flexDirection: 'row',
    backgroundColor: '#0F141C',
    borderRadius: 16,
    paddingVertical: 16,
    justifyContent: 'space-evenly',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#1E293B',
    marginBottom: 28,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statNumber: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
  },
  statLabel: {
    color: '#64748B',
    fontSize: 12,
    marginTop: 4,
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: '#1E293B',
  },
  optionsMenu: {
    backgroundColor: '#0F141C',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#1E293B',
    paddingHorizontal: 16,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
  },
  menuIconText: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '500',
  },
  menuSub: {
    color: '#64748B',
    fontSize: 12,
    marginTop: 2,
  },
  menuDivider: {
    height: 1,
    backgroundColor: '#1E293B',
    marginLeft: 48,
  },
  authScroll: {
    paddingHorizontal: 32,
    paddingTop: 40,
    paddingBottom: 120,
  },
  authLogoContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  authLogoText: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  inputLabel: {
    color: '#CBD5E1',
    fontSize: 14,
    marginBottom: 8,
  },
  authInput: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: '#FFFFFF',
    fontSize: 14,
    marginBottom: 24,
    outlineStyle: 'none',
  },
  rowInputs: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 16,
  },
  halfInputContainer: {
    flex: 1,
  },
  /* ESTILOS NUEVOS PARA EL SELECTOR DE DOCUMENTO */
  docTypeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
    gap: 8,
  },
  docTypeBtn: {
    flex: 1,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 8,
    backgroundColor: '#0F141C',
    alignItems: 'center',
  },
  docTypeBtnActive: {
    borderColor: '#0095FF',
    backgroundColor: 'rgba(0, 149, 255, 0.15)',
  },
  docTypeText: {
    color: '#64748B',
    fontSize: 13,
    fontWeight: 'bold',
  },
  docTypeTextActive: {
    color: '#0095FF',
  },
  authButton: {
    backgroundColor: '#2A2A2A',
    borderRadius: 8,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 24,
    marginTop: 8,
  },
  authButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '500',
  },
  dividerText: {
    color: '#FFFFFF',
    fontSize: 11,
    textAlign: 'center',
    marginBottom: 24,
  },
  socialRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 48,
    gap: 12,
  },
  socialBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 16,
    flex: 1,
  },
  socialBtnGoogle: {
    backgroundColor: '#FFFFFF',
  },
  socialBtnFb: {
    backgroundColor: '#1877F2',
  },
  socialBtnApple: {
    backgroundColor: '#000000',
  },
  socialIcon: {
    marginRight: 6,
  },
  socialTextBase: {
    fontSize: 11,
    fontWeight: 'bold',
  },
  socialTextGoogle: { color: '#000000' },
  socialTextFb: { color: '#FFFFFF' },
  socialTextApple: { color: '#FFFFFF' },
  toggleAuthContainer: {
    alignItems: 'center',
  },
  toggleAuthPrompt: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  toggleAuthLink: {
    color: '#0055FF',
    fontSize: 15,
    fontWeight: 'bold',
  },
  bottomBarContainer: {
    position: 'absolute',
    bottom: 24,
    left: 20,
    right: 20,
    alignItems: 'center',
  },
  bottomBar: {
    flexDirection: 'row',
    backgroundColor: '#0F141C',
    width: '100%',
    height: 64,
    borderRadius: 35,
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingHorizontal: 10,
    elevation: 8,
    shadowColor: '#000',
    shadowOpacity: 0.4,
    shadowOffset: { width: 0, height: 4 },
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  tabButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  activeTabButton: {
    backgroundColor: '#FFFFFF',
  },
  aiIconWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  aiInsideText: {
    position: 'absolute',
    fontSize: 9,
    fontWeight: 'bold',
    top: 5,
  },
});
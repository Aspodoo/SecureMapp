import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  ScrollView,
  TextInput,
} from 'react-native';
import { Feather, MaterialIcons } from '@expo/vector-icons';

export default function HelpCenterScreen({ onBack }) {
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0B0F17" />

      {/* --- ENCABEZADO --- */}
      <SafeAreaView style={styles.headerSafeArea}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={onBack}>
            <Feather name="arrow-left" size={26} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Centro de Ayuda</Text>
          <View style={{ width: 26 }} />
        </View>
      </SafeAreaView>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        
        {/* --- BUSCADOR --- */}
        <View style={styles.searchContainer}>
          <Feather name="search" size={20} color="#64748B" />
          <TextInput
            style={styles.searchInput}
            placeholder="¿En qué te podemos ayudar?"
            placeholderTextColor="#64748B"
          />
        </View>

        <Text style={styles.sectionTitle}>Preguntas Frecuentes</Text>

        {/* --- LISTA DE PREGUNTAS (FAQ) --- */}
        <View style={styles.faqCard}>
          
          <TouchableOpacity style={styles.faqRow}>
            <View style={styles.faqIconText}>
              <View style={[styles.iconBox, { backgroundColor: 'rgba(0, 149, 255, 0.15)' }]}>
                <Feather name="map-pin" size={18} color="#0095FF" />
              </View>
              <Text style={styles.faqText}>¿Cómo reportar un incidente en el mapa?</Text>
            </View>
            <Feather name="chevron-down" size={20} color="#64748B" />
          </TouchableOpacity>
          <View style={styles.divider} />

          <TouchableOpacity style={styles.faqRow}>
            <View style={styles.faqIconText}>
              <View style={[styles.iconBox, { backgroundColor: 'rgba(239, 68, 68, 0.15)' }]}>
                <Feather name="phone-call" size={18} color="#EF4444" />
              </View>
              <Text style={styles.faqText}>¿Quién recibe mis alertas SOS?</Text>
            </View>
            <Feather name="chevron-down" size={20} color="#64748B" />
          </TouchableOpacity>
          <View style={styles.divider} />

          <TouchableOpacity style={styles.faqRow}>
            <View style={styles.faqIconText}>
              <View style={[styles.iconBox, { backgroundColor: 'rgba(34, 197, 94, 0.15)' }]}>
                <Feather name="eye-off" size={18} color="#22C55E" />
              </View>
              <Text style={styles.faqText}>¿Cómo funciona el Modo Anónimo?</Text>
            </View>
            <Feather name="chevron-down" size={20} color="#64748B" />
          </TouchableOpacity>
          <View style={styles.divider} />

          <TouchableOpacity style={styles.faqRow}>
            <View style={styles.faqIconText}>
              <View style={[styles.iconBox, { backgroundColor: 'rgba(245, 158, 11, 0.15)' }]}>
                <Feather name="cpu" size={18} color="#F59E0B" />
              </View>
              <Text style={styles.faqText}>¿Qué es el asistente Aegis (IA)?</Text>
            </View>
            <Feather name="chevron-down" size={20} color="#64748B" />
          </TouchableOpacity>

        </View>

        {/* --- CONTACTO SOPORTE --- */}
        <Text style={styles.sectionTitle}>¿Necesitas más ayuda?</Text>
        <TouchableOpacity style={styles.supportButton}>
          <MaterialIcons name="support-agent" size={24} color="#FFFFFF" />
          <View style={styles.supportTextContainer}>
            <Text style={styles.supportButtonTitle}>Contactar a Soporte</Text>
            <Text style={styles.supportButtonSub}>Respondemos en menos de 24h</Text>
          </View>
          <Feather name="external-link" size={20} color="#CBD5E1" />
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
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0F141C',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 50,
    marginBottom: 32,
  },
  searchInput: {
    flex: 1,
    marginLeft: 12,
    color: '#FFFFFF',
    fontSize: 15,
    outlineStyle: 'none',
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
  faqCard: {
    backgroundColor: '#0F141C',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#1E293B',
    marginBottom: 32,
    overflow: 'hidden',
  },
  faqRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  faqIconText: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    paddingRight: 16,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  faqText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '500',
    flexShrink: 1,
  },
  divider: {
    height: 1,
    backgroundColor: '#1E293B',
    marginLeft: 60,
  },
  supportButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#334155',
  },
  supportTextContainer: {
    flex: 1,
    marginLeft: 12,
  },
  supportButtonTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
  supportButtonSub: {
    color: '#94A3B8',
    fontSize: 12,
    marginTop: 2,
  },
});
import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  ScrollView,
} from 'react-native';
import { Feather, MaterialIcons } from '@expo/vector-icons';

export default function TermsConditionsScreen({ onBack }) {
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0B0F17" />

      {/* --- ENCABEZADO --- */}
      <SafeAreaView style={styles.headerSafeArea}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={onBack}>
            <Feather name="arrow-left" size={26} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Términos y Condiciones</Text>
          <View style={{ width: 26 }} />
        </View>
      </SafeAreaView>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        
        <View style={styles.updateBadge}>
          <Feather name="clock" size={14} color="#0095FF" />
          <Text style={styles.updateText}>Última actualización: Noviembre 2026</Text>
        </View>

        <Text style={styles.paragraph}>
          Bienvenido a SecureMapp. Al utilizar nuestra aplicación, aceptas estar sujeto a los siguientes términos y condiciones. Por favor, léelos cuidadosamente.
        </Text>

        <Text style={styles.sectionTitle}>1. Uso de la Aplicación</Text>
        <Text style={styles.paragraph}>
          SecureMapp es una herramienta de asistencia y colaboración ciudadana diseñada para mejorar la seguridad urbana en Bogotá. La información proporcionada en el mapa es generada por la comunidad y verificada por IA, pero no reemplaza el criterio personal ni las directrices de las autoridades competentes.
        </Text>

        <Text style={styles.sectionTitle}>2. Privacidad y Habeas Data</Text>
        <Text style={styles.paragraph}>
          En cumplimiento de la Ley Estatutaria 1581 de 2012 de Colombia, tus datos personales (incluyendo ubicación en tiempo real, contactos SOS y reportes) son cifrados y utilizados exclusivamente para las finalidades descritas en nuestra Política de Privacidad. Puedes solicitar la eliminación de tu cuenta en cualquier momento.
        </Text>

        <Text style={styles.sectionTitle}>3. Precisión de los Reportes</Text>
        <Text style={styles.paragraph}>
          Al emitir un reporte, te comprometes a proporcionar información veraz. El uso indebido de las alertas o la generación sistemática de reportes falsos conllevará a la suspensión definitiva de la cuenta.
        </Text>

        <Text style={styles.sectionTitle}>4. Contactos de Emergencia (SOS)</Text>
        <Text style={styles.paragraph}>
          La función de marcación rápida y envío de coordenadas SOS depende de la disponibilidad de tu red móvil y señal GPS. SecureMapp no garantiza el tiempo de respuesta de las líneas oficiales (123) ni de tus contactos personales.
        </Text>

        <View style={styles.footerInfo}>
          <MaterialIcons name="verified-user" size={32} color="#1E293B" />
          <Text style={styles.footerText}>SecureMapp - Tu seguridad, en comunidad.</Text>
        </View>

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
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 60,
  },
  updateBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 149, 255, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    alignSelf: 'flex-start',
    marginBottom: 24,
    gap: 8,
  },
  updateText: {
    color: '#0095FF',
    fontSize: 12,
    fontWeight: '600',
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 24,
    marginBottom: 12,
  },
  paragraph: {
    color: '#94A3B8',
    fontSize: 14,
    lineHeight: 22,
    textAlign: 'justify',
  },
  footerInfo: {
    alignItems: 'center',
    marginTop: 48,
    paddingTop: 24,
    borderTopWidth: 1,
    borderTopColor: '#1E293B',
  },
  footerText: {
    color: '#475569',
    fontSize: 12,
    marginTop: 8,
    fontWeight: '500',
  },
});
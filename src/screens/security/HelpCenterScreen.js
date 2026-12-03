import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  ScrollView,
  TextInput,
} from 'react-native';6
import { Feather, MaterialIcons } from '@expo/vector-icons';

// 1. Aquí definimos los datos con las respuestas reales
const faqData = [ 
  {
    id: '1',
    question: '¿Cómo reportar un incidente en el mapa?',
    answer: 'Ve a la pantalla principal del mapa, presiona el botón de Alertas (el icono de triángulo) en el menú inferior, selecciona la categoría del peligro, añade una descripción si lo deseas y presiona publicar. Tu reporte aparecerá al instante.',
    icon: 'map-pin',
    iconColor: '#0095FF',
    bgColor: 'rgba(0, 149, 255, 0.15)',
  },
  {
    id: '2',
    question: '¿Quién recibe mis alertas SOS?',
    answer: 'Tus alertas se envían a los contactos que hayas registrado en tu "Red de Confianza". Si usas el botón de "Líneas Oficiales", la aplicación te conectará directamente con el 123 de Bogotá.',
    icon: 'phone-call',
    iconColor: '#EF4444',
    bgColor: 'rgba(239, 68, 68, 0.15)',
  },
  {
    id: '3',
    question: '¿Cómo funciona el Modo Anónimo?',
    answer: 'Al activar el Modo Anónimo en Ajustes, tu nombre e información de perfil se ocultan al hacer un reporte. Los demás usuarios verán la alerta en el mapa, pero aparecerá publicada por un "Usuario Anónimo".',
    icon: 'eye-off',
    iconColor: '#22C55E',
    bgColor: 'rgba(34, 197, 94, 0.15)',
  },
  {
    id: '4',
    question: '¿Qué es el asistente Aegis (IA)?',
    answer: 'Aegis es la Inteligencia Artificial de SecureMapp. Está entrenada para ayudarte a analizar zonas de riesgo, recomendarte rutas seguras para llegar a tu destino y responder cualquier duda sobre tu seguridad ciudadana.',
    icon: 'cpu',
    iconColor: '#F59E0B',
    bgColor: 'rgba(245, 158, 11, 0.15)',
  }
];

// 2. Sub-componente para hacer que cada pregunta se pueda abrir y cerrar
const FaqItem = ({ item, isLast }) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <View>
      <TouchableOpacity 
        style={styles.faqRow} 
        onPress={() => setExpanded(!expanded)} 
        activeOpacity={0.7}
      >
        <View style={styles.faqIconText}>
          <View style={[styles.iconBox, { backgroundColor: item.bgColor }]}>
            <Feather name={item.icon} size={18} color={item.iconColor} />
          </View>
          <Text style={styles.faqText}>{item.question}</Text>
        </View>
        <Feather name={expanded ? "chevron-up" : "chevron-down"} size={20} color="#64748B" />
      </TouchableOpacity>

      {/* Si está expandido, mostramos la respuesta */}
      {expanded && (
        <View style={styles.answerContainer}>
          <Text style={styles.answerText}>{item.answer}</Text>
        </View>
      )}

      {/* Línea divisoria */}
      {!isLast && <View style={styles.divider} />}
    </View>
  );
};

// 3. Pantalla Principal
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

        {/* --- LISTA DE PREGUNTAS CON RESPUESTAS --- */}
        <View style={styles.faqCard}>
          {faqData.map((item, index) => (
            <FaqItem 
              key={item.id} 
              item={item} 
              isLast={index === faqData.length - 1} 
            />
          ))}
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
  answerContainer: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    paddingLeft: 64, 
  },
  answerText: {
    color: '#94A3B8',
    fontSize: 13,
    lineHeight: 20,
  },
  divider: {
    height: 1,
    backgroundColor: '#1E293B',
    marginLeft: 64,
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
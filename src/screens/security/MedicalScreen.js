import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  ScrollView,
} from 'react-native';
import { Feather, MaterialIcons } from '@expo/vector-icons';

export default function MedicalInfoScreen({ onBack }) {
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0B0F17" />

      {/* --- ENCABEZADO --- */}
      <SafeAreaView style={styles.headerSafeArea}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={onBack}>
            <Feather name="arrow-left" size={26} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Ficha Médica</Text>
          <View style={{ width: 26 }} />
        </View>
      </SafeAreaView>

      <ScrollView contentContainerStyle={styles.formContainer} showsVerticalScrollIndicator={false}>
        <View style={styles.infoAlert}>
          <MaterialIcons name="info-outline" size={20} color="#0095FF" />
          <Text style={styles.infoText}>
            Estos datos solo serán visibles para equipos de emergencia en caso de un incidente grave.
          </Text>
        </View>

        <Text style={styles.inputLabel}>EPS / Medicina Prepagada</Text>
        <TextInput style={styles.input} placeholder="Ej. Compensar, Sanitas" placeholderTextColor="#64748B" />

        <Text style={styles.inputLabel}>Tipo de Sangre y Rh</Text>
        <TextInput style={styles.input} placeholder="Ej. O+, A-" placeholderTextColor="#64748B" />

        <Text style={styles.inputLabel}>Alergias Graves</Text>
        <TextInput style={styles.input} placeholder="Ej. Penicilina, Látex (Separar con comas)" placeholderTextColor="#64748B" />

        <Text style={styles.inputLabel}>Condiciones Médicas Preexistentes</Text>
        <TextInput style={styles.input} placeholder="Ej. Asma, Diabetes, Hipertensión" placeholderTextColor="#64748B" />

        <Text style={styles.inputLabel}>Medicamentos Actuales</Text>
        <TextInput style={styles.input} placeholder="Ej. Insulina, Losartán" placeholderTextColor="#64748B" />

        <TouchableOpacity style={styles.saveButton} onPress={onBack}>
          <Text style={styles.saveButtonText}>Guardar Datos</Text>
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
  formContainer: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 40,
  },
  infoAlert: {
    flexDirection: 'row',
    backgroundColor: 'rgba(0, 149, 255, 0.1)',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(0, 149, 255, 0.3)',
    marginBottom: 24,
    gap: 12,
  },
  infoText: {
    color: '#CBD5E1',
    fontSize: 13,
    flex: 1,
    lineHeight: 18,
  },
  inputLabel: {
    color: '#94A3B8',
    fontSize: 14,
    marginBottom: 8,
    fontWeight: '500',
  },
  input: {
    backgroundColor: '#0F141C',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: '#FFFFFF',
    fontSize: 15,
    marginBottom: 20,
    outlineStyle: 'none',
  },
  saveButton: {
    backgroundColor: '#0095FF',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 10,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
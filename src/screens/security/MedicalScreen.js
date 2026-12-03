import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  ScrollView,
  Modal,
  Switch,
} from 'react-native';
import { Feather, MaterialIcons, FontAwesome5 } from '@expo/vector-icons';

const API_URL = 'http://localhost:8000';

export default function MedicalScreen({ onBack, userId }) {
  // Estados funcionales para capturar la información
  const [eps, setEps] = useState('');
  const [bloodType, setBloodType] = useState('');
  const [allergies, setAllergies] = useState('');
  const [conditions, setConditions] = useState('');
  const [medications, setMedications] = useState('');
  const [isDonor, setIsDonor] = useState(false);

  const [isLoading, setIsLoading] = useState(false);

  // Control del modal del tipo de sangre
  const [modalVisible, setModalVisible] = useState(false);
  const bloodTypes = ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'];

  // Cargar datos médicos guardados al abrir la pantalla
  useEffect(() => {
    const fetchMedicalInfo = async () => {
      if (!userId) return;
      try {
        const response = await fetch(`${API_URL}/api/medical/${userId}`);
        if (!response.ok) return;
        const data = await response.json();
        setEps(data.eps || '');
        setBloodType(data.bloodType || '');
        setIsDonor(Boolean(data.isDonor));
        setAllergies(data.allergies || '');
        setConditions(data.conditions || '');
        setMedications(data.medications || '');
      } catch (error) {
        console.log('Error al cargar ficha médica:', error);
      }
    };

    fetchMedicalInfo();
  }, [userId]);

  const handleSave = async () => {
    if (!userId) {
      alert('No se encontró una sesión activa. Vuelve a iniciar sesión.');
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/medical/${userId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eps: eps.trim(),
          bloodType,
          isDonor,
          allergies: allergies.trim(),
          conditions: conditions.trim(),
          medications: medications.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.detail || 'No se pudo guardar la ficha médica.');
        return;
      }

      onBack();
    } catch (error) {
      alert('Error de conexión con el servidor. Verifica que FastAPI esté encendido.');
    } finally {
      setIsLoading(false);
    }
  };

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

        {/* --- FORMULARIO --- */}
        <Text style={styles.inputLabel}>EPS / Medicina Prepagada</Text>
        <TextInput 
          style={styles.input} 
          placeholder="Ej. Compensar, Sanitas" 
          placeholderTextColor="#64748B"
          value={eps}
          onChangeText={setEps}
        />

        <Text style={styles.inputLabel}>Tipo de Sangre y Rh</Text>
        <TouchableOpacity 
          style={styles.selectorInput} 
          onPress={() => setModalVisible(true)}
          activeOpacity={0.7}
        >
          <Text style={[styles.selectorText, !bloodType && styles.placeholderText]}>
            {bloodType ? bloodType : 'Selecciona tu tipo de sangre'}
          </Text>
          <Feather name="chevron-down" size={20} color="#64748B" />
        </TouchableOpacity>

        {/* Donante de Órganos */}
        <View style={styles.switchRow}>
          <View style={styles.switchLabelContainer}>
            <FontAwesome5 name="hand-holding-heart" size={18} color="#EF4444" />
            <Text style={styles.switchLabel}>Soy donante de órganos</Text>
          </View>
          <Switch
            value={isDonor}
            onValueChange={setIsDonor}
            trackColor={{ false: '#334155', true: '#EF4444' }}
            thumbColor="#FFFFFF"
          />
        </View>

        <Text style={styles.inputLabel}>Alergias Graves</Text>
        <TextInput 
          style={styles.input} 
          placeholder="Ej. Penicilina, Látex (Separar con comas)" 
          placeholderTextColor="#64748B"
          value={allergies}
          onChangeText={setAllergies}
        />

        <Text style={styles.inputLabel}>Condiciones Médicas Preexistentes</Text>
        <TextInput 
          style={styles.input} 
          placeholder="Ej. Asma, Diabetes, Hipertensión" 
          placeholderTextColor="#64748B"
          value={conditions}
          onChangeText={setConditions}
        />

        <Text style={styles.inputLabel}>Medicamentos Actuales</Text>
        <TextInput 
          style={styles.input} 
          placeholder="Ej. Insulina, Losartán" 
          placeholderTextColor="#64748B"
          value={medications}
          onChangeText={setMedications}
        />

        <TouchableOpacity
          style={[styles.saveButton, isLoading && { opacity: 0.6 }]}
          onPress={handleSave}
          disabled={isLoading}
        >
          <Text style={styles.saveButtonText}>
            {isLoading ? 'Guardando...' : 'Guardar Datos'}
          </Text>
        </TouchableOpacity>
      </ScrollView>

      {/* --- MODAL DE TIPO DE SANGRE --- */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Tipo de Sangre</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Feather name="x" size={24} color="#64748B" />
              </TouchableOpacity>
            </View>

            <View style={styles.bloodGrid}>
              {bloodTypes.map((type) => (
                <TouchableOpacity
                  key={type}
                  style={[styles.bloodPill, bloodType === type && styles.bloodPillActive]}
                  onPress={() => {
                    setBloodType(type);
                    setModalVisible(false);
                  }}
                >
                  <Text style={[styles.bloodPillText, bloodType === type && styles.bloodPillTextActive]}>
                    {type}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      </Modal>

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
  selectorInput: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#0F141C',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 20,
  },
  selectorText: {
    color: '#FFFFFF',
    fontSize: 15,
  },
  placeholderText: {
    color: '#64748B',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#0F141C',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 20,
  },
  switchLabelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  switchLabel: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '500',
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: '#0B0F17',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: '#1E293B',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  modalTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  bloodGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
    paddingBottom: 20,
  },
  bloodPill: {
    width: '22%',
    backgroundColor: '#0F141C',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  bloodPillActive: {
    borderColor: '#EF4444',
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
  },
  bloodPillText: {
    color: '#94A3B8',
    fontSize: 16,
    fontWeight: 'bold',
  },
  bloodPillTextActive: {
    color: '#EF4444',
  },
});
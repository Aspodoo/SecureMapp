import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  ScrollView,
  Modal,
  TextInput,
} from 'react-native';
import { Feather, MaterialIcons } from '@expo/vector-icons';

export default function SOSScreen({ onBack }) {
  const [contacts, setContacts] = useState([
    { id: '1', name: 'Mamá', phone: '300 123 4567', isStar: true },
    { id: '2', name: 'Hermano', phone: '312 987 6543', isStar: false },
  ]);

  const [modalVisible, setModalVisible] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');

  // Función para guardar el nuevo contacto
  const handleAddContact = () => {
    if (newName.trim() === '' || newPhone.trim() === '') return;

    const newContact = {
      id: Date.now().toString(),
      name: newName,
      phone: newPhone,
      isStar: false,
    };

    setContacts([...contacts, newContact]);
    setModalVisible(false);
    setNewName(''); 
    setNewPhone('');
  };

  // NUEVA Función para eliminar un contacto
  const handleDeleteContact = (idToRemove) => {
    setContacts(contacts.filter(contact => contact.id !== idToRemove));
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
          <Text style={styles.headerTitle}>Contactos SOS</Text>
          <View style={{ width: 26 }} />
        </View>
      </SafeAreaView>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        
        {/* --- LÍNEAS OFICIALES --- */}
        <Text style={styles.sectionTitle}>Líneas Oficiales (Bogotá)</Text>
        
        <View style={styles.officialCard}>
          <View style={styles.contactInfo}>
            <View style={[styles.iconWrapper, { backgroundColor: '#EF4444' }]}>
              <MaterialIcons name="local-police" size={24} color="#FFFFFF" />
            </View>
            <View>
              <Text style={styles.contactName}>Línea Única de Emergencias</Text>
              <Text style={styles.contactPhone}>123</Text>
            </View>
          </View>
          <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#EF4444' }]}>
            <Feather name="phone-call" size={18} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        {/* --- RED DE CONFIANZA --- */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Red de Confianza</Text>
          <Text style={styles.counterText}>{contacts.length} / 5</Text>
        </View>

        {/* --- RENDERIZADO DINÁMICO DE CONTACTOS --- */}
        {contacts.map((contact) => (
          <View key={contact.id} style={styles.trustCard}>
            <View style={styles.contactInfo}>
              <View style={styles.avatarInitial}>
                <Text style={styles.avatarText}>{contact.name.charAt(0).toUpperCase()}</Text>
              </View>
              <View>
                <View style={styles.nameRow}>
                  <Text style={styles.contactName}>{contact.name}</Text>
                  {contact.isStar && <MaterialIcons name="star" size={16} color="#F59E0B" />}
                </View>
                <Text style={styles.contactPhone}>{contact.phone}</Text>
              </View>
            </View>
            
            <View style={styles.actionsRow}>
              <TouchableOpacity style={styles.iconActionBtn}>
                <MaterialIcons name="location-on" size={20} color="#0095FF" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.iconActionBtn}>
                <Feather name="phone" size={20} color="#22C55E" />
              </TouchableOpacity>
              
              {/* Botón de Eliminar */}
              <TouchableOpacity 
                style={[styles.iconActionBtn, { backgroundColor: 'rgba(239, 68, 68, 0.1)' }]}
                onPress={() => handleDeleteContact(contact.id)}
              >
                <Feather name="trash-2" size={20} color="#EF4444" />
              </TouchableOpacity>
            </View>
          </View>
        ))}

        {/* Botón Añadir */}
        {contacts.length < 5 && (
          <TouchableOpacity style={styles.addButton} onPress={() => setModalVisible(true)}>
            <Feather name="plus" size={20} color="#FFFFFF" />
            <Text style={styles.addButtonText}>Añadir nuevo contacto</Text>
          </TouchableOpacity>
        )}

      </ScrollView>

      {/* --- PESTAÑA / MODAL PARA AGREGAR CONTACTO --- */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Nuevo Contacto SOS</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Feather name="x" size={24} color="#64748B" />
              </TouchableOpacity>
            </View>

            <Text style={styles.inputLabel}>Nombre o Parentesco</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Ej. Papá, María..."
              placeholderTextColor="#64748B"
              value={newName}
              onChangeText={setNewName}
            />

            <Text style={styles.inputLabel}>Teléfono Celular</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Ej. 300 000 0000"
              placeholderTextColor="#64748B"
              keyboardType="phone-pad"
              value={newPhone}
              onChangeText={setNewPhone}
            />

            <TouchableOpacity 
              style={[
                styles.saveButton, 
                (newName.trim() === '' || newPhone.trim() === '') && styles.saveButtonDisabled
              ]} 
              onPress={handleAddContact}
              disabled={newName.trim() === '' || newPhone.trim() === ''}
            >
              <Text style={styles.saveButtonText}>Guardar Contacto</Text>
            </TouchableOpacity>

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
  content: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 40,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 32,
    marginBottom: 16,
  },
  sectionTitle: {
    color: '#94A3B8',
    fontSize: 14,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 16,
  },
  counterText: {
    color: '#64748B',
    fontSize: 13,
    fontWeight: 'bold',
  },
  officialCard: {
    flexDirection: 'row',
    backgroundColor: '#1E1B24', 
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#3F2C2C',
  },
  trustCard: {
    flexDirection: 'row',
    backgroundColor: '#0F141C',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#1E293B',
    marginBottom: 12,
  },
  contactInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconWrapper: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarInitial: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#334155',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  contactName: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  contactPhone: {
    color: '#94A3B8',
    fontSize: 13,
    marginTop: 2,
  },
  actionBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  iconActionBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#1E2634',
    justifyContent: 'center',
    alignItems: 'center',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1E293B',
    borderRadius: 12,
    paddingVertical: 16,
    marginTop: 12,
    gap: 8,
    borderWidth: 1,
    borderColor: '#334155',
    borderStyle: 'dashed',
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContainer: {
    width: '100%',
    backgroundColor: '#0B0F17',
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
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
  inputLabel: {
    color: '#94A3B8',
    fontSize: 13,
    marginBottom: 8,
    fontWeight: '500',
  },
  modalInput: {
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
    marginTop: 8,
  },
  saveButtonDisabled: {
    backgroundColor: '#334155',
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
});
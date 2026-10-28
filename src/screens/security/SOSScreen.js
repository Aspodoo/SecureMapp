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

export default function SOSScreen({ onBack }) {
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
          <Text style={styles.counterText}>2 / 5</Text>
        </View>

        {/* Contacto 1 */}
        <View style={styles.trustCard}>
          <View style={styles.contactInfo}>
            <View style={styles.avatarInitial}>
              <Text style={styles.avatarText}>M</Text>
            </View>
            <View>
              <View style={styles.nameRow}>
                <Text style={styles.contactName}>Mamá</Text>
                <MaterialIcons name="star" size={16} color="#F59E0B" />
              </View>
              <Text style={styles.contactPhone}>300 123 4567</Text>
            </View>
          </View>
          
          <View style={styles.actionsRow}>
            <TouchableOpacity style={styles.iconActionBtn}>
              <MaterialIcons name="location-on" size={20} color="#0095FF" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconActionBtn}>
              <Feather name="phone" size={20} color="#22C55E" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Contacto 2 */}
        <View style={styles.trustCard}>
          <View style={styles.contactInfo}>
            <View style={styles.avatarInitial}>
              <Text style={styles.avatarText}>H</Text>
            </View>
            <View>
              <Text style={styles.contactName}>Hermano</Text>
              <Text style={styles.contactPhone}>312 987 6543</Text>
            </View>
          </View>
          
          <View style={styles.actionsRow}>
            <TouchableOpacity style={styles.iconActionBtn}>
              <MaterialIcons name="location-on" size={20} color="#0095FF" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconActionBtn}>
              <Feather name="phone" size={20} color="#22C55E" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Botón Añadir */}
        <TouchableOpacity style={styles.addButton}>
          <Feather name="plus" size={20} color="#FFFFFF" />
          <Text style={styles.addButtonText}>Añadir nuevo contacto</Text>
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
});
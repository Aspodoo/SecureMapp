import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  ScrollView,
  TextInput,
  Switch,
} from 'react-native';
import { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

const API_URL = 'http://localhost:8000';

const CATEGORIES = [
  { id: 'robo', label: 'Robo', icon: 'robber', color: '#EF4444', bgColor: 'rgba(239, 68, 68, 0.15)' },
  { id: 'accidente', label: 'Accidente', icon: 'car-brake-alert', color: '#F59E0B', bgColor: 'rgba(245, 158, 11, 0.15)' },
  { id: 'sospechoso', label: 'Sospechoso', icon: 'account-search', color: '#0095FF', bgColor: 'rgba(0, 149, 255, 0.15)' },
  { id: 'acoso', label: 'Acoso', icon: 'hand-back-right', color: '#8B5CF6', bgColor: 'rgba(139, 92, 246, 0.15)' },
  { id: 'vandalismo', label: 'Vandalismo', icon: 'spray', color: '#EAB308', bgColor: 'rgba(234, 179, 8, 0.15)' },
  { id: 'otro', label: 'Otro', icon: 'alert-circle', color: '#94A3B8', bgColor: 'rgba(148, 163, 184, 0.15)' },
];

export default function ReportScreen({ onNavigateTab, userId }) {
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [description, setDescription] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Coordenadas por defecto en Bogotá por si el navegador bloquea el GPS
  const [coords, setCoords] = useState({ latitude: 4.6533, longitude: -74.0836 });
  const [locationLabel, setLocationLabel] = useState('Bogotá, Colombia (GPS por defecto)');

  useEffect(() => {
    if (typeof navigator !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setCoords({ latitude, longitude });
          setLocationLabel(`${latitude.toFixed(4)}, ${longitude.toFixed(4)} (GPS actual)`);
        },
        () => {
          setLocationLabel('Bogotá, Colombia (Ubicación aproximada)');
        }
      );
    }
  }, []);

  const handlePublish = async () => {
    if (!selectedCategory) return;

    if (!userId) {
      alert('Debes iniciar sesión en tu perfil antes de publicar un reporte.');
      onNavigateTab('profile');
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/reports`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          usuario_id: userId,
          category: selectedCategory,
          description: description.trim(),
          latitude: coords.latitude,
          longitude: coords.longitude,
          isAnonymous,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.detail || 'No se pudo publicar el reporte.');
        return;
      }

      alert('¡Reporte publicado con éxito!');
      setSelectedCategory(null);
      setDescription('');
      onNavigateTab('map');
    } catch (error) {
      alert('Error de conexión con el servidor. Verifica que FastAPI esté encendido.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0B0F17" />

      {/* --- ENCABEZADO --- */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Reportar Incidente</Text>
        <TouchableOpacity style={styles.closeButton} onPress={() => onNavigateTab('map')}>
          <Feather name="x" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        
        {/* --- UBICACIÓN ACTUAL --- */}
        <View style={styles.locationCard}>
          <View style={styles.locationIconWrapper}>
            <Feather name="map-pin" size={20} color="#0095FF" />
          </View>
          <View style={styles.locationTextContainer}>
            <Text style={styles.locationTitle}>Ubicación del reporte</Text>
            <Text style={styles.locationSub}>{locationLabel}</Text>
          </View>
          <TouchableOpacity>
            <Text style={styles.editLocationText}>Editar</Text>
          </TouchableOpacity>
        </View>

        {/* --- SELECTOR DE CATEGORÍA --- */}
        <Text style={styles.sectionTitle}>¿Qué está sucediendo?</Text>
        <View style={styles.gridContainer}>
          {CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            return (
              <TouchableOpacity
                key={cat.id}
                style={[
                  styles.categoryCard,
                  isSelected && { borderColor: cat.color, backgroundColor: cat.bgColor }
                ]}
                onPress={() => setSelectedCategory(cat.id)}
                activeOpacity={0.7}
              >
                <MaterialCommunityIcons 
                  name={cat.icon} 
                  size={32} 
                  color={isSelected ? cat.color : '#64748B'} 
                  style={{ marginBottom: 8 }}
                />
                <Text style={[styles.categoryLabel, isSelected && { color: cat.color, fontWeight: 'bold' }]}>
                  {cat.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* --- DESCRIPCIÓN --- */}
        <Text style={styles.sectionTitle}>Detalles (Opcional)</Text>
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.textInput}
            placeholder="Añade información relevante para otros usuarios..."
            placeholderTextColor="#64748B"
            multiline
            numberOfLines={4}
            value={description}
            onChangeText={setDescription}
            textAlignVertical="top"
          />
        </View>

        {/* --- ADJUNTAR EVIDENCIA --- */}
        <TouchableOpacity style={styles.attachButton}>
          <Feather name="camera" size={20} color="#0095FF" />
          <Text style={styles.attachButtonText}>Añadir Foto o Video</Text>
        </TouchableOpacity>

        {/* --- MODO ANÓNIMO --- */}
        <View style={styles.anonymousRow}>
          <View style={styles.anonymousInfo}>
            <Feather name="eye-off" size={20} color={isAnonymous ? '#22C55E' : '#64748B'} />
            <Text style={styles.anonymousText}>Publicar como anónimo</Text>
          </View>
          <Switch
            value={isAnonymous}
            onValueChange={setIsAnonymous}
            trackColor={{ false: '#334155', true: '#22C55E' }}
            thumbColor="#FFFFFF"
          />
        </View>

        {/* --- BOTÓN PUBLICAR --- */}
        <TouchableOpacity 
          style={[styles.publishButton, (!selectedCategory || isLoading) && styles.publishButtonDisabled]}
          onPress={handlePublish}
          disabled={!selectedCategory || isLoading}
        >
          <Text style={styles.publishButtonText}>
            {isLoading ? 'Publicando...' : 'Publicar Alerta'}
          </Text>
        </TouchableOpacity>

      </ScrollView>

      {/* --- BARRA INFERIOR --- */}
      <View style={styles.bottomBarContainer}>
        <View style={styles.bottomBar}>
          <TouchableOpacity style={styles.tabButton} onPress={() => onNavigateTab('map')}>
            <Feather name="map" size={22} color="#FFFFFF" />
          </TouchableOpacity>

          <TouchableOpacity style={[styles.tabButton, styles.activeTabButton]}>
            <Feather name="alert-triangle" size={22} color="#0B0F17" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.tabButton} onPress={() => onNavigateTab('chat')}>
            <View style={styles.aiIconWrapper}>
              <Ionicons name="chatbubble-outline" size={24} color="#FFFFFF" />
              <Text style={[styles.aiInsideText, { color: '#FFFFFF' }]}>IA</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.tabButton} onPress={() => onNavigateTab('profile')}>
            <Feather name="user" size={22} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#070B11',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#0B0F17',
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  closeButton: {
    padding: 4,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 120,
  },
  locationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0F141C',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#1E293B',
    marginBottom: 28,
  },
  locationIconWrapper: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 149, 255, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  locationTextContainer: {
    flex: 1,
  },
  locationTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  locationSub: {
    color: '#94A3B8',
    fontSize: 13,
    marginTop: 2,
  },
  editLocationText: {
    color: '#0095FF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  sectionTitle: {
    color: '#94A3B8',
    fontSize: 13,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 16,
    marginLeft: 4,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 28,
  },
  categoryCard: {
    width: '31%',
    aspectRatio: 1,
    backgroundColor: '#0F141C',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#1E293B',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 8,
  },
  categoryLabel: {
    color: '#94A3B8',
    fontSize: 12,
    textAlign: 'center',
    fontWeight: '500',
  },
  inputContainer: {
    backgroundColor: '#0F141C',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 12,
    marginBottom: 20,
  },
  textInput: {
    color: '#FFFFFF',
    fontSize: 15,
    padding: 16,
    height: 100,
    outlineStyle: 'none',
  },
  attachButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 149, 255, 0.1)',
    borderRadius: 12,
    paddingVertical: 16,
    borderWidth: 1,
    borderColor: 'rgba(0, 149, 255, 0.3)',
    borderStyle: 'dashed',
    marginBottom: 28,
    gap: 8,
  },
  attachButtonText: {
    color: '#0095FF',
    fontSize: 15,
    fontWeight: '600',
  },
  anonymousRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#0F141C',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 28,
  },
  anonymousInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  anonymousText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '500',
  },
  publishButton: {
    backgroundColor: '#EF4444',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#EF4444',
    shadowOpacity: 0.4,
    shadowOffset: { width: 0, height: 4 },
  },
  publishButtonDisabled: {
    backgroundColor: '#334155',
    shadowOpacity: 0,
  },
  publishButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 0.5,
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
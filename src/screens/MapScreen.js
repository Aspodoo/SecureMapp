import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Platform,
} from 'react-native';
import { Ionicons, Feather, MaterialIcons } from '@expo/vector-icons';

let MapView, Marker, PROVIDER_DEFAULT;
if (Platform.OS !== 'web') {
  const Maps = require('react-native-maps');
  MapView = Maps.default;
  Marker = Maps.Marker;
  PROVIDER_DEFAULT = Maps.PROVIDER_DEFAULT;
}

const BOGOTA_CENTER = {
  latitude: 4.6486,
  longitude: -74.0889,
  latitudeDelta: 0.12,
  longitudeDelta: 0.12,
};

export default function MapScreen({ onNavigateTab }) {
  const [showFilters, setShowFilters] = useState(false);
  const [selectedFilters, setSelectedFilters] = useState(['CAI']); 

  // Función para agregar o quitar filtros del arreglo
  const toggleFilter = (filter) => {
    if (selectedFilters.includes(filter)) {
      setSelectedFilters(selectedFilters.filter((item) => item !== filter));
    } else {
      setSelectedFilters([...selectedFilters, filter]);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0F141C" />

      {/* --- MAPA --- */}
      {Platform.OS === 'web' ? (
        <View style={styles.webMapContainer}>
          <iframe
            title="Bogota Map"
            src="https://www.openstreetmap.org/export/embed.html?bbox=-74.1450%2C4.5900%2C-74.0300%2C4.7100&layer=mapnik"
            style={styles.iframeMap}
          />
          <View style={styles.darkOverlay} pointerEvents="none" />

          {/* Marcador de usuario centrado */}
          <View style={styles.userPulseWeb} pointerEvents="none">
            <View style={styles.userDotBorder}>
              <View style={styles.userDot} />
            </View>
          </View>
        </View>
      ) : (
        <MapView
          style={styles.map}
          provider={PROVIDER_DEFAULT}
          initialRegion={BOGOTA_CENTER}
          customMapStyle={darkMapStyle}
        >
          <Marker
            coordinate={{ latitude: 4.6486, longitude: -74.0889 }}
            anchor={{ x: 0.5, y: 0.5 }}
          >
            <View style={styles.userDotBorder}>
              <View style={styles.userDot} />
            </View>
          </Marker>
        </MapView>
      )}

      {/* --- ENCABEZADO SUPERIOR --- */}
      <SafeAreaView style={styles.headerSafeArea}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.headerButton} onPress={() => setShowFilters(!showFilters)}>
            <Feather name={showFilters ? "x" : "more-vertical"} size={26} color="#FFFFFF" />
          </TouchableOpacity>

          <View style={styles.logoContainer}>
            <MaterialIcons name="security" size={24} color="#0095FF" />
            <Text style={styles.logoText}>
              securem<Text style={styles.redDot}>a</Text>pp
            </Text>
          </View>

          <View style={styles.searchBar}>
            <Ionicons name="search" size={18} color="#94A3B8" />
            <TextInput
              placeholder="Buscar..."
              placeholderTextColor="#94A3B8"
              style={styles.searchInput}
            />
          </View>
        </View>

        {!showFilters && (
          <View style={styles.safeBadge}>
            <Ionicons name="shield-checkmark" size={16} color="#FFFFFF" />
            <Text style={styles.safeBadgeText}>Zona Segura</Text>
          </View>
        )}
      </SafeAreaView>

      {/* --- MENÚ DESPLEGABLE DE LEYENDA Y FILTROS --- */}
      {showFilters && (
        <TouchableOpacity 
          style={styles.filtersOverlay} 
          activeOpacity={1} 
          onPress={() => setShowFilters(false)}
        >
          <View style={styles.filtersContainer} onStartShouldSetResponder={() => true}>
            
            {/* Caja 1: Nivel de Riesgo */}
            <View style={styles.filterBox}>
              <Text style={styles.filterTitle}>Nivel de Riesgo</Text>
              
              <View style={styles.filterRow}>
                <View style={[styles.colorDot, { backgroundColor: '#DC2626' }]} />
                <Text style={styles.filterText}>Alto Riesgo</Text>
              </View>
              <View style={styles.filterRow}>
                <View style={[styles.colorDot, { backgroundColor: '#EA580C' }]} />
                <Text style={styles.filterText}>Zona de Alerta</Text>
              </View>
              <View style={styles.filterRow}>
                <View style={[styles.colorDot, { backgroundColor: '#CA8A04' }]} />
                <Text style={styles.filterText}>Zona de Precaución</Text>
              </View>
              <View style={styles.filterRow}>
                <View style={[styles.colorDot, { backgroundColor: '#4ADE80' }]} />
                <Text style={styles.filterText}>Zona Segura</Text>
              </View>
            </View>

            {/* Caja 2: Filtros interactivos */}
            <View style={[styles.filterBox, { marginTop: 12, minHeight: 220 }]}>
              <Text style={styles.filterTitle}>Filtros Activos</Text>

              {['CAI', 'Hospitales', 'Bomberos', 'Defensa Civil', 'Zonas Seguras'].map((item) => {
                const isSelected = selectedFilters.includes(item);
                return (
                  <TouchableOpacity 
                    key={item} 
                    style={styles.radioRow}
                    onPress={() => toggleFilter(item)}
                    activeOpacity={0.7}
                  >
                    <View style={[styles.radioOuter, isSelected && styles.radioOuterActive]}>
                      {isSelected && <View style={styles.radioInner} />}
                    </View>
                    <Text style={[styles.filterText, isSelected && styles.filterTextActive]}>
                      {item}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
            
          </View>
        </TouchableOpacity>
      )}

      {/* --- BARRA INFERIOR --- */}
      <View style={styles.bottomBarContainer}>
        <View style={styles.bottomBar}>
          <TouchableOpacity
            style={[styles.tabButton, styles.activeTabButton]}
            onPress={() => onNavigateTab && onNavigateTab('map')}
          >
            <Feather name="map" size={22} color="#0B0F17" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.tabButton}
            onPress={() => onNavigateTab && onNavigateTab('alerts')}
          >
            <Feather name="alert-triangle" size={22} color="#FFFFFF" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.tabButton}
            onPress={() => onNavigateTab && onNavigateTab('chat')}
          >
            <View style={{ alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="chatbubble-outline" size={24} color="#FFFFFF" />
              <Text style={{ position: 'absolute', fontSize: 9, fontWeight: 'bold', color: '#FFFFFF', top: 5 }}>
                IA
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.tabButton}
            onPress={() => onNavigateTab && onNavigateTab('profile')}
          >
            <Feather name="user" size={22} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const darkMapStyle = [
  { elementType: 'geometry', stylers: [{ color: '#161B22' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#161B22' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#8B949E' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#262C36' }] },
];

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0B0F17',
    position: 'relative',
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  webMapContainer: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
    backgroundColor: '#0F141C',
  },
  iframeMap: {
    width: '100%',
    height: '100%',
    border: 'none',
    filter: 'invert(90%) hue-rotate(180deg) brightness(85%) contrast(110%)',
  },
  darkOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(11, 15, 23, 0.50)',
  },
  userPulseWeb: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -30 }, { translateY: -30 }],
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(0, 149, 255, 0.28)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  userDotBorder: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
  },
  userDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#0095FF',
  },
  headerSafeArea: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0F141C',
    paddingHorizontal: 12,
    paddingVertical: 12,
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
  },
  headerButton: {
    padding: 4,
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  logoText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  redDot: {
    color: '#FF2E56',
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E2634',
    borderRadius: 20,
    paddingHorizontal: 12,
    height: 40,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 14,
    outlineStyle: 'none',
  },
  safeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#059669',
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 20,
    marginTop: 12,
    marginLeft: 16,
    gap: 6,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
  },
  safeBadgeText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 13,
  },
  filtersOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 5,
    top: 70,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  filtersContainer: {
    position: 'absolute',
    top: 16,
    left: 16,
    width: 230,
  },
  filterBox: {
    backgroundColor: '#0F141C',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: '#1E293B',
    elevation: 10,
    shadowColor: '#000',
    shadowOpacity: 0.5,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 10,
  },
  filterTitle: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 16,
  },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  colorDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 12,
  },
  filterText: {
    color: '#CBD5E1',
    fontSize: 14,
    fontWeight: '500',
  },
  filterTextActive: {
    color: '#FFFFFF',
  },
  radioRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 6,
    backgroundColor: '#1E2634',
    borderWidth: 1,
    borderColor: '#334155',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  radioOuterActive: {
    borderColor: '#0095FF',
    backgroundColor: 'rgba(0, 149, 255, 0.1)',
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 3,
    backgroundColor: '#0095FF',
  },
  bottomBarContainer: {
    position: 'absolute',
    bottom: 24,
    left: 20,
    right: 20,
    alignItems: 'center',
    zIndex: 10,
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
});
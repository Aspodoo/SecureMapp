import React, { useState, useEffect, useMemo, useRef } from 'react';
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

const API_URL = 'http://localhost:8000';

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
  latitudeDelta: 0.05,
  longitudeDelta: 0.05,
};

const TYPE_COLORS = {
  CAI: '#0095FF',
  Hospitales: '#22C55E',
  Bomberos: '#F97316',
  'Defensa Civil': '#EAB308',
  'Zonas Seguras': '#10B981',
};

export default function MapScreen({ onNavigateTab }) {
  const mapRef = useRef(null);
  const [showFilters, setShowFilters] = useState(false);
  const [selectedFilters, setSelectedFilters] = useState(['CAI', 'Hospitales']);
  const [searchQuery, setSearchQuery] = useState('');

  // Ubicación real del usuario (arranca en Bogotá mientras responde el GPS)
  const [userLocation, setUserLocation] = useState({
    latitude: BOGOTA_CENTER.latitude,
    longitude: BOGOTA_CENTER.longitude,
  });
  const [hasGps, setHasGps] = useState(false);
  const [recenterTrigger, setRecenterTrigger] = useState(0);

  // Datos reales desde MySQL
  const [reports, setReports] = useState([]);
  const [safetyPoints, setSafetyPoints] = useState([]);

  // Función para pedir y enfocar tu ubicación actual
  const locateUser = () => {
    if (typeof navigator !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setUserLocation({ latitude, longitude });
          setHasGps(true);
          setRecenterTrigger((prev) => prev + 1);

          if (Platform.OS !== 'web' && mapRef.current) {
            mapRef.current.animateToRegion(
              {
                latitude,
                longitude,
                latitudeDelta: 0.015,
                longitudeDelta: 0.015,
              },
              800
            );
          }
        },
        (error) => {
          console.log('No se pudo obtener el GPS:', error.message);
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 5000 }
      );
    }
  };

  useEffect(() => {
    locateUser();

    const fetchMapData = async () => {
      try {
        const [reportsRes, pointsRes] = await Promise.all([
          fetch(`${API_URL}/api/reports`),
          fetch(`${API_URL}/api/safety-points`),
        ]);

        if (reportsRes.ok) {
          const reportsData = await reportsRes.json();
          setReports(reportsData);
        }
        if (pointsRes.ok) {
          const pointsData = await pointsRes.json();
          setSafetyPoints(pointsData);
        }
      } catch (error) {
        console.log('Error cargando datos del mapa:', error);
      }
    };

    fetchMapData();
  }, []);

  const toggleFilter = (filter) => {
    if (selectedFilters.includes(filter)) {
      setSelectedFilters(selectedFilters.filter((item) => item !== filter));
    } else {
      setSelectedFilters([...selectedFilters, filter]);
    }
  };

  // Filtrado por checkboxes y barra de búsqueda
  const filteredPoints = useMemo(() => {
    return safetyPoints.filter((p) => {
      const matchesFilter = selectedFilters.includes(p.type);
      const matchesSearch =
        !searchQuery.trim() ||
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.type.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesFilter && matchesSearch;
    });
  }, [safetyPoints, selectedFilters, searchQuery]);

  const filteredReports = useMemo(() => {
    return reports.filter((r) => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        r.category.toLowerCase().includes(q) ||
        (r.description && r.description.toLowerCase().includes(q))
      );
    });
  }, [reports, searchQuery]);

  // HTML dinámico con Leaflet + OpenStreetMap en modo oscuro enfocado en tu ubicación
  const leafletHtml = useMemo(() => {
    const reportsJson = JSON.stringify(filteredReports);
    const pointsJson = JSON.stringify(filteredPoints);
    const colorsJson = JSON.stringify(TYPE_COLORS);
    const zoomLevel = hasGps ? 15 : 12;

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
        <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
        <style>
          html, body, #map { margin: 0; padding: 0; width: 100%; height: 100%; background: #0B0F17; }
          .leaflet-tile-pane { filter: invert(92%) hue-rotate(180deg) brightness(85%) contrast(105%); }
          .leaflet-popup-content-wrapper { background: #0F141C; color: #FFFFFF; border: 1px solid #1E293B; border-radius: 10px; }
          .leaflet-popup-tip { background: #0F141C; }
        </style>
      </head>
      <body>
        <div id="map"></div>
        <script>
          const userLat = ${userLocation.latitude};
          const userLng = ${userLocation.longitude};
          const map = L.map('map', { zoomControl: false }).setView([userLat, userLng], ${zoomLevel});
          L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19,
            attribution: '&copy; OpenStreetMap'
          }).addTo(map);

          // Halo de ubicación del usuario
          L.circle([userLat, userLng], {
            radius: 120,
            fillColor: '#0095FF',
            color: '#0095FF',
            weight: 1,
            opacity: 0.4,
            fillOpacity: 0.15
          }).addTo(map);

          // Marcador de usuario en su GPS real
          L.circleMarker([userLat, userLng], {
            radius: 9,
            fillColor: '#0095FF',
            color: '#FFFFFF',
            weight: 3,
            opacity: 1,
            fillOpacity: 1
          }).addTo(map).bindPopup('<b>Tu ubicación actual</b>');

          const reports = ${reportsJson};
          const points = ${pointsJson};
          const typeColors = ${colorsJson};

          // Pintar reportes reales (pines rojos)
          reports.forEach(r => {
            L.circleMarker([r.latitude, r.longitude], {
              radius: 10,
              fillColor: '#EF4444',
              color: '#FCA5A5',
              weight: 2,
              opacity: 1,
              fillOpacity: 0.85
            }).addTo(map).bindPopup(
              '<div style="font-family:sans-serif;min-width:150px;">' +
                '<b style="color:#EF4444;text-transform:uppercase;">⚠ ' + r.category + '</b><br/>' +
                '<span style="font-size:13px;">' + (r.description || 'Sin detalles') + '</span><br/>' +
                '<small style="color:#94A3B8;">Por: ' + r.author + '</small>' +
              '</div>'
            );
          });

          // Pintar puntos de seguridad filtrados
          points.forEach(p => {
            const color = typeColors[p.type] || '#22C55E';
            L.circleMarker([p.latitude, p.longitude], {
              radius: 8,
              fillColor: color,
              color: '#FFFFFF',
              weight: 2,
              opacity: 1,
              fillOpacity: 0.9
            }).addTo(map).bindPopup(
              '<div style="font-family:sans-serif;">' +
                '<b style="color:' + color + ';">🛡 ' + p.type + '</b><br/>' +
                '<span style="font-size:13px;">' + p.name + '</span>' +
              '</div>'
            );
          });
        </script>
      </body>
      </html>
    `;
  }, [filteredReports, filteredPoints, userLocation, hasGps, recenterTrigger]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0F141C" />

      {/* --- MAPA --- */}
      {Platform.OS === 'web' ? (
        <View style={styles.webMapContainer}>
          <iframe
            title="Bogota Map"
            srcDoc={leafletHtml}
            style={styles.iframeMap}
          />
        </View>
      ) : (
        <MapView
          ref={mapRef}
          style={styles.map}
          provider={PROVIDER_DEFAULT}
          initialRegion={BOGOTA_CENTER}
          customMapStyle={darkMapStyle}
        >
          {/* Ubicación real del usuario */}
          <Marker
            coordinate={userLocation}
            anchor={{ x: 0.5, y: 0.5 }}
            title="Tu ubicación actual"
          >
            <View style={styles.userDotBorder}>
              <View style={styles.userDot} />
            </View>
          </Marker>

          {/* Reportes reales */}
          {filteredReports.map((r) => (
            <Marker
              key={`rep-${r.id}`}
              coordinate={{ latitude: r.latitude, longitude: r.longitude }}
              title={r.category.toUpperCase()}
              description={`${r.description || 'Sin detalles'} (${r.author})`}
              pinColor="#EF4444"
            />
          ))}

          {/* Puntos de seguridad filtrados */}
          {filteredPoints.map((p) => (
            <Marker
              key={`pt-${p.id}`}
              coordinate={{ latitude: p.latitude, longitude: p.longitude }}
              title={p.name}
              description={p.type}
              pinColor={TYPE_COLORS[p.type] || '#22C55E'}
            />
          ))}
        </MapView>
      )}

      {/* --- ENCABEZADO SUPERIOR --- */}
      <SafeAreaView style={styles.headerSafeArea}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.headerButton} onPress={() => setShowFilters(!showFilters)}>
            <Feather name={showFilters ? 'x' : 'more-vertical'} size={26} color="#FFFFFF" />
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
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
        </View>

        {!showFilters && (
          <View style={styles.safeBadge}>
            <Ionicons name="shield-checkmark" size={16} color="#FFFFFF" />
            <Text style={styles.safeBadgeText}>
              {filteredReports.length} alertas · {filteredPoints.length} puntos
            </Text>
          </View>
        )}
      </SafeAreaView>

      {/* --- BOTÓN FLOTANTE: ENFOCAR MI UBICACIÓN --- */}
      <TouchableOpacity style={styles.locateButton} onPress={locateUser} activeOpacity={0.8}>
        <MaterialIcons name="my-location" size={24} color="#0095FF" />
      </TouchableOpacity>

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
  locateButton: {
    position: 'absolute',
    bottom: 104,
    right: 20,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#0F141C',
    borderWidth: 1,
    borderColor: '#1E293B',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
    elevation: 6,
    shadowColor: '#000',
    shadowOpacity: 0.4,
    shadowOffset: { width: 0, height: 3 },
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
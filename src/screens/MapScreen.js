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

let MapView, Marker, Circle, Polyline, PROVIDER_DEFAULT;
if (Platform.OS !== 'web') {
  const Maps = require('react-native-maps');
  MapView = Maps.default;
  Marker = Maps.Marker;
  Circle = Maps.Circle;
  Polyline = Maps.Polyline;
  PROVIDER_DEFAULT = Maps.PROVIDER_DEFAULT;
}

const BOGOTA_CENTER = {
  latitude: 4.6486,
  longitude: -74.0889,
  latitudeDelta: 0.06,
  longitudeDelta: 0.06,
};

const TYPE_COLORS = {
  CAI: '#0095FF',
  Hospitales: '#22C55E',
  Bomberos: '#F97316',
  'Defensa Civil': '#EAB308',
  'Zonas Seguras': '#10B981',
};

function getDistanceMeters(lat1, lon1, lat2, lon2) {
  const R = 6371000;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export default function MapScreen({ onNavigateTab, activeRoute, onClearRoute }) {
  const mapRef = useRef(null);
  const [showFilters, setShowFilters] = useState(false);
  const [selectedFilters, setSelectedFilters] = useState([
    'CAI',
    'Hospitales',
    'Bomberos',
    'Defensa Civil',
    'Zonas Seguras',
  ]);
  const [searchQuery, setSearchQuery] = useState('');

  const [userLocation, setUserLocation] = useState({
    latitude: BOGOTA_CENTER.latitude,
    longitude: BOGOTA_CENTER.longitude,
  });
  const [hasGps, setHasGps] = useState(false);
  const [recenterTrigger, setRecenterTrigger] = useState(0);

  const [reports, setReports] = useState([]);
  const [safetyPoints, setSafetyPoints] = useState([]);
  const [bogotaPolygons, setBogotaPolygons] = useState([]);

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

    const fetchReportsOnly = async () => {
      try {
        const reportsRes = await fetch(`${API_URL}/api/reports`);
        if (reportsRes && reportsRes.ok) {
          const reportsData = await reportsRes.json();
          setReports(reportsData);
        }
      } catch (error) {
        console.log('Error actualizando reportes:', error);
      }
    };

    const fetchMapData = async () => {
      try {
        const [reportsRes, pointsRes, zonesRes] = await Promise.all([
          fetch(`${API_URL}/api/reports`),
          fetch(`${API_URL}/api/safety-points`),
          fetch(`${API_URL}/api/zones`).catch(() => null),
        ]);

        if (reportsRes && reportsRes.ok) {
          const reportsData = await reportsRes.json();
          setReports(reportsData);
        }
        if (pointsRes && pointsRes.ok) {
          const pointsData = await pointsRes.json();
          setSafetyPoints(pointsData);
        }
        if (zonesRes && zonesRes.ok) {
          const zonesData = await zonesRes.json();
          if (zonesData?.zones?.features) {
            setBogotaPolygons(zonesData.zones.features);
          }
        }
      } catch (error) {
        console.log('Error cargando datos del mapa:', error);
      }
    };

    fetchMapData();
    const interval = setInterval(fetchReportsOnly, 60000);
    return () => clearInterval(interval);
  }, []);

  const toggleFilter = (filter) => {
    if (selectedFilters.includes(filter)) {
      setSelectedFilters(selectedFilters.filter((item) => item !== filter));
    } else {
      setSelectedFilters([...selectedFilters, filter]);
    }
  };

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

  // Nodos térmicos ponderados (0.0 = Verde Seguro | 0.5 = Amarillo Precaución | 1.0 = Rojo Peligroso | Sin datos = Gris)
  const thermalNodes = useMemo(() => {
    const nodes = [];

    // 1. Reportes ciudadanos vigentes (< 1 hora) desde MySQL -> Focos rojos críticos (1.0)
    filteredReports.forEach((r) => {
      nodes.push({
        lat: r.latitude,
        lng: r.longitude,
        risk: 1.0,
        radiusDeg: 0.0085,
        weight: 3.4,
      });
    });

    // 2. Zonas de riesgo y corredores con información conocida en Bogotá
    bogotaPolygons.forEach((feat) => {
      const riskLevel = feat.properties?.risk || 'yellow';
      const ring = feat.geometry?.coordinates?.[0] || [];
      if (!ring.length) return;

      const lats = ring.map((c) => c[1]);
      const lngs = ring.map((c) => c[0]);
      const minLat = Math.min(...lats);
      const maxLat = Math.max(...lats);
      const minLng = Math.min(...lngs);
      const maxLng = Math.max(...lngs);

      const riskVal = riskLevel === 'red' ? 0.96 : riskLevel === 'yellow' ? 0.52 : 0.14;
      const weightVal = riskLevel === 'red' ? 2.6 : riskLevel === 'yellow' ? 1.8 : 1.6;
      const steps = 3;

      for (let i = 1; i <= steps; i++) {
        for (let j = 1; j <= steps; j++) {
          nodes.push({
            lat: minLat + ((maxLat - minLat) * i) / (steps + 1),
            lng: minLng + ((maxLng - minLng) * j) / (steps + 1),
            risk: riskVal,
            radiusDeg: 0.0105,
            weight: weightVal,
          });
        }
      }
    });

    // 3. Puntos de seguridad de MySQL -> Cobertura verde (0.08 - 0.18)
    filteredPoints.forEach((pt) => {
      const nearDanger = filteredReports.some(
        (rep) => getDistanceMeters(pt.latitude, pt.longitude, rep.latitude, rep.longitude) <= 320
      );
      if (!nearDanger) {
        const isHighSecurity = pt.type === 'CAI' || pt.type === 'Zonas Seguras';
        nodes.push({
          lat: pt.latitude,
          lng: pt.longitude,
          risk: isHighSecurity ? 0.08 : 0.18,
          radiusDeg: isHighSecurity ? 0.008 : 0.0068,
          weight: isHighSecurity ? 1.8 : 1.3,
        });
      }
    });

    return nodes;
  }, [filteredReports, filteredPoints, bogotaPolygons]);

  const routeCoordsLatLng = useMemo(() => {
    const coords = activeRoute?.recommended?.coordinates || [];
    return coords.map(([lat, lng]) => ({ latitude: lat, longitude: lng }));
  }, [activeRoute]);

  const leafletHtml = useMemo(() => {
    const reportsJson = JSON.stringify(filteredReports);
    const pointsJson = JSON.stringify(filteredPoints);
    const thermalJson = JSON.stringify(thermalNodes);
    const routeJson = JSON.stringify(activeRoute?.recommended || null);
    const altRouteJson = JSON.stringify(activeRoute?.alternative_direct || null);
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
          .leaflet-tile-pane { filter: invert(92%) hue-rotate(180deg) brightness(86%) contrast(110%); }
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

          const thermalNodes = ${thermalJson};
          const reports = ${reportsJson};
          const points = ${pointsJson};
          const recRoute = ${routeJson};
          const altRoute = ${altRouteJson};
          const typeColors = ${colorsJson};

          // Polígono envolvente urbano de Bogotá
          const bogotaUrbanHull = [
            [4.815, -74.030], [4.770, -74.115], [4.715, -74.155],
            [4.675, -74.170], [4.615, -74.215], [4.565, -74.180],
            [4.505, -74.130], [4.510, -74.080], [4.575, -74.065],
            [4.645, -74.045], [4.725, -74.022]
          ];

          function isInsideBogota(lat, lng) {
            let inside = false;
            for (let i = 0, j = bogotaUrbanHull.length - 1; i < bogotaUrbanHull.length; j = i++) {
              const yi = bogotaUrbanHull[i][0], xi = bogotaUrbanHull[i][1];
              const yj = bogotaUrbanHull[j][0], xj = bogotaUrbanHull[j][1];
              const intersect = ((yi > lat) !== (yj > lat)) &&
                (lng < (xj - xi) * (lat - yi) / ((yj - yi) || 1e-12) + xi);
              if (intersect) inside = !inside;
            }
            return inside;
          }

          // Paleta térmica continua:
          // Sin información -> Gris (#64748B)
          // Con datos -> Verde (seguro) -> Amarillo (precaución) -> Naranja -> Rojo (peligroso)
          function riskToRGBA(val, sumW) {
            const grayR = 100, grayG = 116, grayB = 139, grayA = 88;

            if (sumW <= 0.04) {
              return [grayR, grayG, grayB, grayA];
            }

            const v = Math.max(0, Math.min(1, val));
            let r, g, b;
            if (v < 0.35) {
              const t = v / 0.35;
              r = Math.round(22 + t * (74 - 22));
              g = Math.round(163 + t * (222 - 163));
              b = Math.round(74 + t * (128 - 74));
            } else if (v < 0.58) {
              const t = (v - 0.35) / 0.23;
              r = Math.round(74 + t * (250 - 74));
              g = Math.round(222 + t * (204 - 222));
              b = Math.round(128 + t * (21 - 128));
            } else if (v < 0.78) {
              const t = (v - 0.58) / 0.20;
              r = Math.round(250 + t * (249 - 250));
              g = Math.round(204 + t * (115 - 204));
              b = Math.round(21 + t * (22 - 21));
            } else {
              const t = (v - 0.78) / 0.22;
              r = Math.round(249 + t * (239 - 249));
              g = Math.round(115 + t * (38 - 115));
              b = Math.round(22 + t * (38 - 22));
            }

            const coverage = Math.min(1, (sumW - 0.04) / 0.32);
            const finalR = Math.round(grayR + coverage * (r - grayR));
            const finalG = Math.round(grayG + coverage * (g - grayG));
            const finalB = Math.round(grayB + coverage * (b - grayB));
            const finalA = Math.round(grayA + coverage * (118 - grayA));
            return [finalR, finalG, finalB, finalA];
          }

          // Capa personalizada de Mapa de Calor Térmico continuo
          const ThermalHeatmapLayer = L.Layer.extend({
            onAdd: function(map) {
              this._map = map;
              this._canvas = L.DomUtil.create('canvas', 'leaflet-thermal-layer');
              this._canvas.style.position = 'absolute';
              this._canvas.style.pointerEvents = 'none';
              map.getPanes().overlayPane.appendChild(this._canvas);
              map.on('moveend zoomend resize', this._reset, this);
              this._reset();
            },
            onRemove: function(map) {
              L.DomUtil.remove(this._canvas);
              map.off('moveend zoomend resize', this._reset, this);
            },
            _reset: function() {
              const size = this._map.getSize();
              const topLeft = this._map.containerPointToLayerPoint([0, 0]);
              L.DomUtil.setPosition(this._canvas, topLeft);
              this._canvas.width = size.x;
              this._canvas.height = size.y;
              this._draw(size.x, size.y);
            },
            _draw: function(width, height) {
              if (width <= 0 || height <= 0) return;
              const gw = 135;
              const gh = Math.max(40, Math.round(gw * (height / width)));
              const offCanvas = document.createElement('canvas');
              offCanvas.width = gw;
              offCanvas.height = gh;
              const offCtx = offCanvas.getContext('2d');
              const imgData = offCtx.createImageData(gw, gh);
              const data = imgData.data;

              const bounds = this._map.getBounds().pad(0.25);
              const visibleNodes = thermalNodes.filter(n =>
                n.lat >= bounds.getSouth() && n.lat <= bounds.getNorth() &&
                n.lng >= bounds.getWest() && n.lng <= bounds.getEast()
              );

              for (let gy = 0; gy < gh; gy++) {
                const py = ((gy + 0.5) / gh) * height;
                for (let gx = 0; gx < gw; gx++) {
                  const px = ((gx + 0.5) / gw) * width;
                  const latlng = this._map.containerPointToLatLng([px, py]);
                  const lat = latlng.lat;
                  const lng = latlng.lng;
                  const idx = (gy * gw + gx) * 4;

                  if (!isInsideBogota(lat, lng)) {
                    data[idx + 3] = 0;
                    continue;
                  }

                  let sumW = 0;
                  let sumRisk = 0;

                  for (let k = 0; k < visibleNodes.length; k++) {
                    const node = visibleNodes[k];
                    const dLat = lat - node.lat;
                    const dLng = lng - node.lng;
                    const distSq = dLat * dLat + dLng * dLng;
                    const rSq = node.radiusDeg * node.radiusDeg;
                    if (distSq < rSq * 4.5) {
                      const influence = node.weight * Math.exp(-distSq / rSq);
                      sumW += influence;
                      sumRisk += influence * node.risk;
                    }
                  }

                  const finalRisk = sumW > 0 ? (sumRisk / sumW) : 0.5;
                  const rgba = riskToRGBA(finalRisk, sumW);
                  data[idx] = rgba[0];
                  data[idx + 1] = rgba[1];
                  data[idx + 2] = rgba[2];
                  data[idx + 3] = rgba[3];
                }
              }

              offCtx.putImageData(imgData, 0, 0);
              const ctx = this._canvas.getContext('2d');
              ctx.clearRect(0, 0, width, height);
              ctx.imageSmoothingEnabled = true;
              ctx.imageSmoothingQuality = 'high';
              ctx.drawImage(offCanvas, 0, 0, width, height);
            }
          });

          new ThermalHeatmapLayer().addTo(map);

          // Ruta directa alternativa (punteada roja tenue si pasa por zona roja)
          if (altRoute && altRoute.coordinates && altRoute.coordinates.length > 1) {
            L.polyline(altRoute.coordinates, {
              color: '#EF4444',
              weight: 3.5,
              opacity: 0.75,
              dashArray: '6, 8'
            }).addTo(map);
          }

          // Ruta segura recomendada por IA-AEGIS siguiendo calles reales
          if (recRoute && recRoute.coordinates && recRoute.coordinates.length > 1) {
            L.polyline(recRoute.coordinates, {
              color: '#0B0F17',
              weight: 9,
              opacity: 0.65
            }).addTo(map);

            const polyline = L.polyline(recRoute.coordinates, {
              color: '#38BDF8',
              weight: 5,
              opacity: 1
            }).addTo(map);

            const start = recRoute.coordinates[0];
            const end = recRoute.coordinates[recRoute.coordinates.length - 1];
            L.circleMarker(start, { radius: 8, fillColor: '#22C55E', color: '#FFFFFF', weight: 2.5, fillOpacity: 1 })
              .addTo(map).bindPopup('<b>Origen:</b> ' + (recRoute.node_names?.[0] || 'Inicio'));
            L.circleMarker(end, { radius: 8, fillColor: '#38BDF8', color: '#FFFFFF', weight: 2.5, fillOpacity: 1 })
              .addTo(map).bindPopup('<b>Destino:</b> ' + (recRoute.node_names?.[recRoute.node_names.length - 1] || 'Fin'));

            map.fitBounds(polyline.getBounds(), { padding: [60, 60] });
          }

          // Ubicación actual del usuario
          L.circleMarker([userLat, userLng], {
            radius: 9,
            fillColor: '#0095FF',
            color: '#FFFFFF',
            weight: 3,
            opacity: 1,
            fillOpacity: 1
          }).addTo(map).bindPopup('<b>Tu ubicación actual</b>');

          // Reportes ciudadanos reales (vigencia de 1 hora)
          reports.forEach(r => {
            const createdMs = r.createdAt ? new Date(r.createdAt.replace(' ', 'T')).getTime() : Date.now();
            const elapsedMins = isNaN(createdMs) ? 0 : Math.floor((Date.now() - createdMs) / 60000);
            const minsLeft = Math.max(1, Math.min(60, 60 - elapsedMins));

            L.circleMarker([r.latitude, r.longitude], {
              radius: 8,
              fillColor: '#EF4444',
              color: '#FFFFFF',
              weight: 2,
              opacity: 1,
              fillOpacity: 1
            }).addTo(map).bindPopup(
              '<div style="font-family:sans-serif;min-width:165px;">' +
                '<b style="color:#EF4444;text-transform:uppercase;">⚠ ' + r.category + '</b><br/>' +
                '<span style="font-size:13px;">' + (r.description || 'Sin detalles') + '</span><br/>' +
                '<small style="color:#94A3B8;">Por: ' + r.author + ' · Expira en ' + minsLeft + ' min</small>' +
              '</div>'
            );
          });

          // Puntos de seguridad filtrados
          points.forEach(p => {
            const color = typeColors[p.type] || '#22C55E';
            L.circleMarker([p.latitude, p.longitude], {
              radius: 5.5,
              fillColor: color,
              color: '#0B0F17',
              weight: 1.5,
              opacity: 1,
              fillOpacity: 0.95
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
  }, [filteredReports, filteredPoints, thermalNodes, activeRoute, userLocation, hasGps, recenterTrigger]);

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
          {thermalNodes.slice(0, 120).map((n, idx) => {
            const fill =
              n.risk >= 0.78
                ? 'rgba(239, 68, 68, 0.28)'
                : n.risk >= 0.42
                ? 'rgba(250, 204, 21, 0.22)'
                : 'rgba(34, 197, 94, 0.20)';
            return (
              <Circle
                key={`tn-${idx}`}
                center={{ latitude: n.lat, longitude: n.lng }}
                radius={n.risk >= 0.78 ? 480 : 380}
                strokeWidth={0}
                fillColor={fill}
              />
            );
          })}

          {routeCoordsLatLng.length > 1 && (
            <Polyline
              coordinates={routeCoordsLatLng}
              strokeColor="#38BDF8"
              strokeWidth={5}
            />
          )}

          <Marker
            coordinate={userLocation}
            anchor={{ x: 0.5, y: 0.5 }}
            title="Tu ubicación actual"
          >
            <View style={styles.userDotBorder}>
              <View style={styles.userDot} />
            </View>
          </Marker>

          {filteredReports.map((r) => (
            <Marker
              key={`rep-${r.id}`}
              coordinate={{ latitude: r.latitude, longitude: r.longitude }}
              title={r.category.toUpperCase()}
              description={`${r.description || 'Sin detalles'} (${r.author})`}
              pinColor="#EF4444"
            />
          ))}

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

        {!showFilters && activeRoute && activeRoute.recommended && (
          <View style={styles.activeRouteBanner}>
            <View style={{ flex: 1 }}>
              <Text style={styles.activeRouteTitle}>
                Ruta Segura IA: {activeRoute.origin_name} → {activeRoute.destination_name}
              </Text>
              <Text style={styles.activeRouteSub}>
                Puntaje {activeRoute.recommended.safety_score}/100 · {activeRoute.recommended.distance_km} km · {activeRoute.recommended.estimated_walk_min} min
              </Text>
            </View>
            <TouchableOpacity onPress={onClearRoute} style={styles.clearRouteBtn}>
              <Feather name="x" size={18} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        )}
      </SafeAreaView>

      <TouchableOpacity style={styles.locateButton} onPress={locateUser} activeOpacity={0.8}>
        <MaterialIcons name="my-location" size={24} color="#0095FF" />
      </TouchableOpacity>

      {showFilters && (
        <TouchableOpacity
          style={styles.filtersOverlay}
          activeOpacity={1}
          onPress={() => setShowFilters(false)}
        >
          <View style={styles.filtersContainer} onStartShouldSetResponder={() => true}>
            <View style={styles.filterBox}>
              <Text style={styles.filterTitle}>Mapa Térmico</Text>

              <View style={styles.filterRow}>
                <View style={[styles.colorDot, { backgroundColor: '#EF4444' }]} />
                <Text style={styles.filterText}>Peligroso (Evitar)</Text>
              </View>
              <View style={styles.filterRow}>
                <View style={[styles.colorDot, { backgroundColor: '#F97316' }]} />
                <Text style={styles.filterText}>Zona de Alerta</Text>
              </View>
              <View style={styles.filterRow}>
                <View style={[styles.colorDot, { backgroundColor: '#FACC15' }]} />
                <Text style={styles.filterText}>Tener Cuidado</Text>
              </View>
              <View style={styles.filterRow}>
                <View style={[styles.colorDot, { backgroundColor: '#22C55E' }]} />
                <Text style={styles.filterText}>Zona Segura</Text>
              </View>
              <View style={[styles.filterRow, { marginBottom: 0 }]}>
                <View style={[styles.colorDot, { backgroundColor: '#64748B' }]} />
                <Text style={styles.filterText}>Sin información</Text>
              </View>
            </View>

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
  activeRouteBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#38BDF8',
    borderRadius: 14,
    marginHorizontal: 16,
    marginTop: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 10,
  },
  activeRouteTitle: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 13,
  },
  activeRouteSub: {
    color: '#38BDF8',
    fontSize: 12,
    marginTop: 2,
  },
  clearRouteBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#1E293B',
    justifyContent: 'center',
    alignItems: 'center',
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
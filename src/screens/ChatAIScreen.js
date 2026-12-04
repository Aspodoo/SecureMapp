import React, { useState, useRef } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  TextInput,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { Feather, Ionicons, MaterialIcons } from '@expo/vector-icons';

const API_URL = 'http://localhost:8000';

const QUICK_PROMPTS = [
  'Ruta segura de Plaza de Bolívar a Parque de la 93',
  'Ruta segura de Corferias a Usaquén',
  '¿Qué zonas rojas debo evitar en el centro?',
];

export default function ChatAIScreen({ onNavigateTab, onSelectRoute }) {
  const [messages, setMessages] = useState([
    {
      id: '1',
      text: 'Hola, soy Aegis 🛡️. Pídeme una ruta segura entre dos puntos de Bogotá (ej. "Ruta segura de Plaza de Bolívar a Parque de la 93") o consúltame por el estado de seguridad de cualquier sector.',
      sender: 'ai',
      routeResult: null,
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const flatListRef = useRef(null);

  const sendMessage = async (customText) => {
    const textToSend = (customText !== undefined ? customText : inputText).trim();
    if (!textToSend || isLoading) return;

    const newUserMsg = {
      id: Date.now().toString(),
      text: textToSend,
      sender: 'user',
      routeResult: null,
    };

    const updatedMessages = [...messages, newUserMsg];
    setMessages(updatedMessages);
    if (customText === undefined) setInputText('');
    setIsLoading(true);

    try {
      const historyPayload = updatedMessages.slice(-8).map((m) => ({
        role: m.sender === 'user' ? 'user' : 'assistant',
        content: m.text,
      }));

      const response = await fetch(`${API_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend,
          history: historyPayload,
        }),
      });

      if (!response.ok) {
        throw new Error(`Error ${response.status}`);
      }

      const data = await response.json();

      const aiResponse = {
        id: (Date.now() + 1).toString(),
        text: data.reply || 'No recibí respuesta del motor de IA.',
        sender: 'ai',
        routeResult: data.route_result || null,
      };
      setMessages((prev) => [...prev, aiResponse]);
    } catch (error) {
      const errorMsg = {
        id: (Date.now() + 1).toString(),
        text: 'No pude conectar con el servidor de Aegis en el puerto 8000. Verifica que uvicorn esté corriendo.',
        sender: 'ai',
        routeResult: null,
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const renderMessage = ({ item }) => {
    const isUser = item.sender === 'user';
    const route = item.routeResult;

    return (
      <View style={[styles.messageWrapper, isUser ? styles.messageWrapperUser : styles.messageWrapperAI]}>
        {!isUser && (
          <View style={styles.aiAvatar}>
            <MaterialIcons name="security" size={16} color="#0095FF" />
          </View>
        )}
        <View style={{ maxWidth: '80%' }}>
          <View style={[styles.messageBubble, isUser ? styles.userBubble : styles.aiBubble]}>
            <Text style={[styles.messageText, isUser && styles.userMessageText]}>{item.text}</Text>
          </View>

          {route && route.recommended && (
            <View style={styles.routeCard}>
              <View style={styles.routeCardHeader}>
                <Ionicons name="shield-checkmark" size={18} color="#4ADE80" />
                <Text style={styles.routeCardTitle}>
                  {route.origin_name} → {route.destination_name}
                </Text>
              </View>

              <View style={styles.routeMetricsRow}>
                <View style={styles.metricBadge}>
                  <Text style={styles.metricValue}>{route.recommended.safety_score}/100</Text>
                  <Text style={styles.metricLabel}>Seguridad</Text>
                </View>
                <View style={styles.metricBadge}>
                  <Text style={styles.metricValue}>{route.recommended.distance_km} km</Text>
                  <Text style={styles.metricLabel}>Distancia</Text>
                </View>
                <View style={styles.metricBadge}>
                  <Text style={styles.metricValue}>{route.recommended.estimated_walk_min} min</Text>
                  <Text style={styles.metricLabel}>A pie</Text>
                </View>
              </View>

              {route.recommended.avoided_red_zones && route.recommended.avoided_red_zones.length > 0 && (
                <Text style={styles.avoidedText}>
                  Evita zonas rojas: {route.recommended.avoided_red_zones.join(', ')}
                </Text>
              )}

              <TouchableOpacity
                style={styles.viewMapButton}
                onPress={() => onSelectRoute && onSelectRoute(route)}
                activeOpacity={0.85}
              >
                <Feather name="map-pin" size={16} color="#0B0F17" />
                <Text style={styles.viewMapButtonText}>Ver ruta segura en el mapa</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0B0F17" />

      {/* --- ENCABEZADO CHAT --- */}
      <View style={styles.header}>
        <View style={styles.headerInfo}>
          <View style={styles.headerAvatar}>
            <MaterialIcons name="security" size={22} color="#FFFFFF" />
          </View>
          <View>
            <Text style={styles.headerTitle}>Aegis AI</Text>
            <View style={styles.statusRow}>
              <View style={styles.onlineDot} />
              <Text style={styles.statusText}>Conectado · Bogotá</Text>
            </View>
          </View>
        </View>
        <TouchableOpacity style={styles.headerAction} onPress={() => onNavigateTab('map')}>
          <Feather name="map" size={22} color="#CBD5E1" />
        </TouchableOpacity>
      </View>

      {/* --- ZONA DE MENSAJES --- */}
      <KeyboardAvoidingView
        style={styles.chatArea}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={renderMessage}
          contentContainerStyle={styles.messageList}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
        />

        {isLoading && (
          <View style={styles.typingRow}>
            <ActivityIndicator size="small" color="#0095FF" />
            <Text style={styles.typingText}>Aegis está analizando rutas y reportes...</Text>
          </View>
        )}

        {/* --- SUGERENCIAS RÁPIDAS --- */}
        <View style={styles.quickPromptsWrapper}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.quickPromptsContent}>
            {QUICK_PROMPTS.map((prompt, idx) => (
              <TouchableOpacity
                key={idx}
                style={styles.quickChip}
                onPress={() => sendMessage(prompt)}
                disabled={isLoading}
              >
                <Text style={styles.quickChipText}>{prompt}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* --- CAMPO DE TEXTO --- */}
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.textInput}
            placeholder="Ej: Ruta segura de Chapinero a Usaquén..."
            placeholderTextColor="#64748B"
            value={inputText}
            onChangeText={setInputText}
            multiline
          />
          <TouchableOpacity
            style={[styles.sendButton, (inputText.trim() === '' || isLoading) && styles.sendButtonDisabled]}
            onPress={() => sendMessage()}
            disabled={inputText.trim() === '' || isLoading}
          >
            <Feather name="send" size={18} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>

      {/* --- BARRA INFERIOR DE NAVEGACIÓN --- */}
      <View style={styles.bottomBarContainer}>
        <View style={styles.bottomBar}>
          <TouchableOpacity style={styles.tabButton} onPress={() => onNavigateTab('map')}>
            <Feather name="map" size={22} color="#FFFFFF" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.tabButton} onPress={() => onNavigateTab('alerts')}>
            <Feather name="alert-triangle" size={22} color="#FFFFFF" />
          </TouchableOpacity>

          <TouchableOpacity style={[styles.tabButton, styles.activeTabButton]}>
            <View style={styles.aiIconWrapper}>
              <Ionicons name="chatbubble-outline" size={24} color="#0B0F17" />
              <Text style={[styles.aiInsideText, { color: '#0B0F17' }]}>IA</Text>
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
  headerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#0095FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
  },
  onlineDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#22C55E',
  },
  statusText: {
    color: '#94A3B8',
    fontSize: 13,
  },
  headerAction: {
    padding: 8,
  },
  chatArea: {
    flex: 1,
    paddingBottom: 92,
  },
  messageList: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
  },
  messageWrapper: {
    flexDirection: 'row',
    marginBottom: 18,
    alignItems: 'flex-end',
  },
  messageWrapperUser: {
    justifyContent: 'flex-end',
  },
  messageWrapperAI: {
    justifyContent: 'flex-start',
  },
  aiAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(0, 149, 255, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  messageBubble: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 20,
  },
  aiBubble: {
    backgroundColor: '#1E293B',
    borderBottomLeftRadius: 4,
  },
  userBubble: {
    backgroundColor: '#0095FF',
    borderBottomRightRadius: 4,
  },
  messageText: {
    color: '#E2E8F0',
    fontSize: 15,
    lineHeight: 22,
  },
  userMessageText: {
    color: '#FFFFFF',
  },
  routeCard: {
    marginTop: 10,
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 16,
    padding: 14,
    gap: 10,
  },
  routeCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  routeCardTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
    flex: 1,
  },
  routeMetricsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  metricBadge: {
    flex: 1,
    backgroundColor: '#1E293B',
    borderRadius: 10,
    paddingVertical: 8,
    alignItems: 'center',
  },
  metricValue: {
    color: '#38BDF8',
    fontSize: 14,
    fontWeight: 'bold',
  },
  metricLabel: {
    color: '#94A3B8',
    fontSize: 11,
    marginTop: 2,
  },
  avoidedText: {
    color: '#4ADE80',
    fontSize: 12,
  },
  viewMapButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#38BDF8',
    paddingVertical: 10,
    borderRadius: 12,
    gap: 8,
  },
  viewMapButtonText: {
    color: '#0B0F17',
    fontWeight: 'bold',
    fontSize: 13,
  },
  typingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 22,
    paddingBottom: 8,
    gap: 8,
  },
  typingText: {
    color: '#94A3B8',
    fontSize: 12,
  },
  quickPromptsWrapper: {
    paddingVertical: 6,
  },
  quickPromptsContent: {
    paddingHorizontal: 20,
    gap: 8,
  },
  quickChip: {
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: '#334155',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 16,
  },
  quickChipText: {
    color: '#CBD5E1',
    fontSize: 12,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#0B0F17',
    borderTopWidth: 1,
    borderTopColor: '#1E293B',
  },
  textInput: {
    flex: 1,
    backgroundColor: '#0F141C',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 12,
    color: '#FFFFFF',
    fontSize: 15,
    maxHeight: 100,
    outlineStyle: 'none',
  },
  sendButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#0095FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
  },
  sendButtonDisabled: {
    backgroundColor: '#334155',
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
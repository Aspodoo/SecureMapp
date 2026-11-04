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
} from 'react-native';
import { Feather, Ionicons, MaterialIcons } from '@expo/vector-icons';

export default function ChatAIScreen({ onNavigateTab }) {
  // Estado de mensajes (inicia con el saludo de Aegis)
  const [messages, setMessages] = useState([
    { 
      id: '1', 
      text: 'Hola, soy Aegis 🛡️. Tu asistente inteligente de seguridad en Bogotá. ¿En qué te puedo ayudar hoy?', 
      sender: 'ai' 
    }
  ]);
  const [inputText, setInputText] = useState('');
  const flatListRef = useRef(null);

  // Función para enviar mensajes
  const handleSend = () => {
    if (inputText.trim() === '') return;

    // 1. Agregamos el mensaje del usuario
    const newUserMsg = { id: Date.now().toString(), text: inputText, sender: 'user' };
    setMessages((prev) => [...prev, newUserMsg]);
    setInputText('');

    // 2. Simulamos la respuesta de la IA (1 segundo de retraso)
    setTimeout(() => {
      const aiResponse = { 
        id: (Date.now() + 1).toString(), 
        text: 'Aún estoy en entrenamiento en tu entorno de pruebas. Pronto me conectarán a tu backend con Gemini para darte reportes reales.', 
        sender: 'ai' 
      };
      setMessages((prev) => [...prev, aiResponse]);
    }, 1000);
  };

  // Diseño individual de cada burbuja de chat
  const renderMessage = ({ item }) => {
    const isUser = item.sender === 'user';
    return (
      <View style={[styles.messageWrapper, isUser ? styles.messageWrapperUser : styles.messageWrapperAI]}>
        {!isUser && (
          <View style={styles.aiAvatar}>
            <MaterialIcons name="security" size={16} color="#0095FF" />
          </View>
        )}
        <View style={[styles.messageBubble, isUser ? styles.userBubble : styles.aiBubble]}>
          <Text style={[styles.messageText, isUser && styles.userMessageText]}>{item.text}</Text>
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
              <Text style={styles.statusText}>En línea</Text>
            </View>
          </View>
        </View>
        <TouchableOpacity style={styles.headerAction}>
          <Feather name="more-vertical" size={24} color="#CBD5E1" />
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

        {/* --- CAMPO DE TEXTO --- */}
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.textInput}
            placeholder="Pregúntale a Aegis..."
            placeholderTextColor="#64748B"
            value={inputText}
            onChangeText={setInputText}
            multiline
          />
          <TouchableOpacity 
            style={[styles.sendButton, inputText.trim() === '' && styles.sendButtonDisabled]} 
            onPress={handleSend}
            disabled={inputText.trim() === ''}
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

          {/* Tab Activa (Chat) */}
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
    paddingBottom: 90, // Espacio para no chocar con la barra inferior
  },
  messageList: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 24,
  },
  messageWrapper: {
    flexDirection: 'row',
    marginBottom: 20,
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
    maxWidth: '75%',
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
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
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
  /* --- ESTILOS BARRA INFERIOR --- */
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
// src/screens/security/help/FaqItem.js
import React, { useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { Feather } from '@expo/vector-icons';

export default function FaqItem({ item, isLast }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <View>
      <TouchableOpacity 
        style={styles.faqRow} 
        onPress={() => setExpanded(!expanded)} 
        activeOpacity={0.7}
      >
        <View style={styles.faqIconText}>
          <View style={[styles.iconBox, { backgroundColor: item.bgColor }]}>
            <Feather name={item.icon} size={18} color={item.iconColor} />
          </View>
          <Text style={styles.faqText}>{item.question}</Text>
        </View>
        <Feather name={expanded ? "chevron-up" : "chevron-down"} size={20} color="#64748B" />
      </TouchableOpacity>

      {/* Si está expandido, mostramos la respuesta */}
      {expanded && (
        <View style={styles.answerContainer}>
          <Text style={styles.answerText}>{item.answer}</Text>
        </View>
      )}

      {/* Línea divisoria, a menos que sea el último elemento */}
      {!isLast && <View style={styles.divider} />}
    </View>
  );
}

const styles = StyleSheet.create({
  faqRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  faqIconText: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    paddingRight: 16,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  faqText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '500',
    flexShrink: 1,
  },
  answerContainer: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    paddingLeft: 60, // Para que el texto quede alineado saltando el icono
  },
  answerText: {
    color: '#94A3B8',
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'justify',
  },
  divider: {
    height: 1,
    backgroundColor: '#1E293B',
    marginLeft: 60,
  },
});
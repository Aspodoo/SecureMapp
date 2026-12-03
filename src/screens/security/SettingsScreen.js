import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  ScrollView,
  Switch,
  Modal,
} from 'react-native';
import { Feather, Ionicons } from '@expo/vector-icons';

const API_URL = 'http://localhost:8000';

export default function SettingsScreen({ onBack, onNavigate, onDeleteAccount, userId }) {
  const [pushNotifications, setPushNotifications] = useState(true);
  const [overrideSilence, setOverrideSilence] = useState(false);
  const [backgroundLocation, setBackgroundLocation] = useState(true);
  const [biometrics, setBiometrics] = useState(false);

  // Control del modal de doble confirmación: 0 = cerrado, 1 = aviso, 2 = confirmación final
  const [deleteStep, setDeleteStep] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleConfirmDelete = async () => {
    if (!userId) {
      alert('No se encontró una sesión activa.');
      setDeleteStep(0);
      return;
    }

    setIsDeleting(true);
    try {
      const response = await fetch(`${API_URL}/api/users/${userId}`, {
        method: 'DELETE',
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.detail || 'No se pudo eliminar la cuenta.');
        return;
      }

      setDeleteStep(0);
      if (onDeleteAccount) {
        onDeleteAccount();
      }
    } catch (error) {
      alert('Error de conexión con el servidor. Verifica que FastAPI esté encendido.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0B0F17" />

      <SafeAreaView style={styles.headerSafeArea}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={onBack}>
            <Feather name="arrow-left" size={26} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Ajustes</Text>
          <View style={{ width: 26 }} />
        </View>
      </SafeAreaView>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        
        <Text style={styles.sectionTitle}>Cuenta y Seguridad</Text>
        <View style={styles.card}>
          <TouchableOpacity style={styles.row} onPress={() => onNavigate('change_password')}>
            <View style={styles.rowIconText}>
              <Feather name="lock" size={20} color="#94A3B8" />
              <Text style={styles.rowText}>Cambiar contraseña</Text>
            </View>
            <Feather name="chevron-right" size={20} color="#64748B" />
          </TouchableOpacity>
          <View style={styles.divider} />
          <View style={styles.row}>
            <View style={styles.rowIconText}>
              <Ionicons name="finger-print" size={20} color="#94A3B8" />
              <Text style={styles.rowText}>Acceso biométrico</Text>
            </View>
            <Switch
              value={biometrics}
              onValueChange={setBiometrics}
              trackColor={{ false: '#334155', true: '#0095FF' }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        <Text style={styles.sectionTitle}>Notificaciones de Peligro</Text>
        <View style={styles.card}>
          <View style={styles.row}>
            <View style={styles.rowIconText}>
              <Feather name="bell" size={20} color="#94A3B8" />
              <View>
                <Text style={styles.rowText}>Alertas push</Text>
                <Text style={styles.rowSubText}>Incidentes cercanos (3km)</Text>
              </View>
            </View>
            <Switch
              value={pushNotifications}
              onValueChange={setPushNotifications}
              trackColor={{ false: '#334155', true: '#0095FF' }}
              thumbColor="#FFFFFF"
            />
          </View>
          <View style={styles.divider} />
          <View style={styles.row}>
            <View style={styles.rowIconText}>
              <Feather name="volume-2" size={20} color="#94A3B8" />
              <View>
                <Text style={styles.rowText}>Ignorar modo silencio</Text>
                <Text style={styles.rowSubText}>Solo para alertas críticas</Text>
              </View>
            </View>
            <Switch
              value={overrideSilence}
              onValueChange={setOverrideSilence}
              trackColor={{ false: '#334155', true: '#EF4444' }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        <Text style={styles.sectionTitle}>Privacidad</Text>
        <View style={styles.card}>
          <View style={styles.row}>
            <View style={styles.rowIconText}>
              <Feather name="map-pin" size={20} color="#94A3B8" />
              <View>
                <Text style={styles.rowText}>Ubicación en segundo plano</Text>
                <Text style={styles.rowSubText}>Necesario para avisos automáticos</Text>
              </View>
            </View>
            <Switch
              value={backgroundLocation}
              onValueChange={setBackgroundLocation}
              trackColor={{ false: '#334155', true: '#0095FF' }}
              thumbColor="#FFFFFF"
            />
          </View>
          <View style={styles.divider} />
          <TouchableOpacity style={styles.row}>
            <View style={styles.rowIconText}>
              <Feather name="download" size={20} color="#94A3B8" />
              <Text style={styles.rowText}>Descargar mis datos</Text>
            </View>
            <Feather name="chevron-right" size={20} color="#64748B" />
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Soporte</Text>
        <View style={styles.card}>
          <TouchableOpacity style={styles.row} onPress={() => onNavigate('help_center')}>
            <View style={styles.rowIconText}>
              <Feather name="help-circle" size={20} color="#94A3B8" />
              <Text style={styles.rowText}>Centro de ayuda</Text>
            </View>
            <Feather name="chevron-right" size={20} color="#64748B" />
          </TouchableOpacity>
          <View style={styles.divider} />
          <TouchableOpacity style={styles.row} onPress={() => onNavigate('terms_conditions')}>
            <View style={styles.rowIconText}>
              <Feather name="file-text" size={20} color="#94A3B8" />
              <Text style={styles.rowText}>Términos y condiciones</Text>
            </View>
            <Feather name="chevron-right" size={20} color="#64748B" />
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => setDeleteStep(1)}
          activeOpacity={0.7}
        >
          <Feather name="trash-2" size={18} color="#EF4444" />
          <Text style={styles.deleteButtonText}>Eliminar cuenta definitivamente</Text>
        </TouchableOpacity>

      </ScrollView>

      {/* --- MODAL DE DOBLE CONFIRMACIÓN --- */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={deleteStep > 0}
        onRequestClose={() => !isDeleting && setDeleteStep(0)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, deleteStep === 2 && styles.modalCardDanger]}>
            
            {deleteStep === 1 ? (
              <>
                <View style={styles.warningIconCircle}>
                  <Feather name="alert-triangle" size={32} color="#F59E0B" />
                </View>
                <Text style={styles.modalTitle}>¿Eliminar tu cuenta?</Text>
                <Text style={styles.modalDesc}>
                  Se borrarán todos tus reportes, tu ficha médica y tu historial en SecureMapp.
                </Text>

                <View style={styles.modalActions}>
                  <TouchableOpacity
                    style={styles.cancelBtn}
                    onPress={() => setDeleteStep(0)}
                  >
                    <Text style={styles.cancelBtnText}>Cancelar</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.continueBtn}
                    onPress={() => setDeleteStep(2)}
                  >
                    <Text style={styles.continueBtnText}>Continuar</Text>
                  </TouchableOpacity>
                </View>
              </>
            ) : (
              <>
                <View style={styles.dangerIconCircle}>
                  <Feather name="alert-octagon" size={32} color="#EF4444" />
                </View>
                <Text style={styles.modalTitle}>¿Seguro que estás seguro?</Text>
                <Text style={styles.modalDesc}>
                  Esta acción es permanente e irreversible. No podrás recuperar tu cuenta ni tus datos después de confirmar.
                </Text>

                <View style={styles.modalActions}>
                  <TouchableOpacity
                    style={styles.cancelBtn}
                    onPress={() => setDeleteStep(0)}
                    disabled={isDeleting}
                  >
                    <Text style={styles.cancelBtnText}>Mejor no</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.confirmDeleteBtn, isDeleting && { opacity: 0.6 }]}
                    onPress={handleConfirmDelete}
                    disabled={isDeleting}
                  >
                    <Text style={styles.confirmDeleteText}>
                      {isDeleting ? 'Eliminando...' : 'Sí, eliminar'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </>
            )}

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
  sectionTitle: {
    color: '#94A3B8',
    fontSize: 13,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 12,
    marginLeft: 4,
  },
  card: {
    backgroundColor: '#0F141C',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#1E293B',
    marginBottom: 24,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  rowIconText: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    paddingRight: 16,
  },
  rowText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '500',
  },
  rowSubText: {
    color: '#64748B',
    fontSize: 12,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: '#1E293B',
    marginLeft: 48,
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderRadius: 12,
    paddingVertical: 16,
    marginTop: 12,
    gap: 8,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
  },
  deleteButtonText: {
    color: '#EF4444',
    fontSize: 15,
    fontWeight: 'bold',
  },
  /* --- ESTILOS DEL MODAL --- */
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.78)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  modalCard: {
    width: '100%',
    backgroundColor: '#0B0F17',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  modalCardDanger: {
    borderColor: 'rgba(239, 68, 68, 0.5)',
  },
  warningIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  dangerIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
  },
  modalDesc: {
    color: '#94A3B8',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
  modalActions: {
    flexDirection: 'row',
    width: '100%',
    gap: 12,
  },
  cancelBtn: {
    flex: 1,
    backgroundColor: '#1E293B',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  continueBtn: {
    flex: 1,
    backgroundColor: '#F59E0B',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  continueBtnText: {
    color: '#0B0F17',
    fontSize: 14,
    fontWeight: 'bold',
  },
  confirmDeleteBtn: {
    flex: 1,
    backgroundColor: '#EF4444',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  confirmDeleteText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
});
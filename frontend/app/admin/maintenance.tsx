import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  Switch,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAdmin } from '../../contexts/AdminContext';
import { getAppSettings, updateAppSettings } from '../../services/api';

export default function MaintenanceMode() {
  const router = useRouter();
  const { adminToken } = useAdmin();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const data = await getAppSettings();
      setMaintenanceMode(data.maintenance_mode);
      setMessage(data.maintenance_message);
    } catch (error) {
      Alert.alert('Error', 'Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (maintenanceMode && !message.trim()) {
      Alert.alert('Error', 'Please enter a maintenance message');
      return;
    }

    setSaving(true);
    try {
      await updateAppSettings(adminToken!, {
        maintenance_mode: maintenanceMode,
        maintenance_message: message,
      });
      Alert.alert('Success', 'Maintenance settings updated', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (error) {
      Alert.alert('Error', 'Failed to update settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FFD700" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Maintenance Mode</Text>
          <View style={{ width: 44 }} />
        </View>

        <ScrollView style={styles.scrollView}>
          {/* Status Card */}
          <View style={styles.statusCard}>
            <LinearGradient
              colors={maintenanceMode ? ['#FF9800', '#F57C00'] : ['#4CAF50', '#388E3C']}
              style={styles.statusGradient}
            >
              <Ionicons
                name={maintenanceMode ? 'warning' : 'checkmark-circle'}
                size={60}
                color="#fff"
              />
              <Text style={styles.statusTitle}>
                {maintenanceMode ? 'Maintenance Active' : 'App Online'}
              </Text>
              <Text style={styles.statusSubtitle}>
                {maintenanceMode
                  ? 'Users cannot access configs'
                  : 'All features are accessible'}
              </Text>
            </LinearGradient>
          </View>

          {/* Toggle Switch */}
          <View style={styles.section}>
            <View style={styles.switchContainer}>
              <View style={styles.switchLabel}>
                <Ionicons name="construct" size={24} color="#FFD700" />
                <View style={styles.switchText}>
                  <Text style={styles.switchTitle}>Enable Maintenance Mode</Text>
                  <Text style={styles.switchSubtitle}>
                    Block user access to configs
                  </Text>
                </View>
              </View>
              <Switch
                value={maintenanceMode}
                onValueChange={setMaintenanceMode}
                trackColor={{ false: '#333', true: '#FFD700' }}
                thumbColor={maintenanceMode ? '#000' : '#666'}
                ios_backgroundColor="#333"
              />
            </View>
          </View>

          {/* Message Input */}
          <View style={styles.section}>
            <Text style={styles.label}>Maintenance Message</Text>
            <Text style={styles.hint}>
              This message will be shown to users when maintenance mode is active
            </Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="e.g., We are updating the app. Please wait..."
              placeholderTextColor="#666"
              value={message}
              onChangeText={setMessage}
              multiline
              numberOfLines={4}
              maxLength={200}
            />
            <Text style={styles.charCount}>{message.length}/200</Text>
          </View>

          {/* Warning Box */}
          {maintenanceMode && (
            <View style={styles.warningBox}>
              <Ionicons name="alert-circle" size={24} color="#FF9800" />
              <View style={styles.warningContent}>
                <Text style={styles.warningTitle}>Important</Text>
                <Text style={styles.warningText}>
                  When enabled, users can open the app but cannot access any configs.
                  The maintenance message will be displayed and cannot be bypassed.
                </Text>
              </View>
            </View>
          )}
        </ScrollView>

        {/* Save Button */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={styles.saveButton}
            onPress={handleSave}
            disabled={saving}
          >
            <LinearGradient
              colors={['#FFD700', '#FFA500']}
              style={styles.saveButtonGradient}
            >
              {saving ? (
                <ActivityIndicator color="#000" />
              ) : (
                <>
                  <Ionicons name="save" size={20} color="#000" />
                  <Text style={styles.saveButtonText}>Save Changes</Text>
                </>
              )}
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  keyboardView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0a0a0a',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#1a1a1a',
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#1a1a1a',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#2a2a2a',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  scrollView: {
    flex: 1,
    padding: 16,
  },
  statusCard: {
    marginBottom: 24,
    borderRadius: 12,
    overflow: 'hidden',
  },
  statusGradient: {
    padding: 32,
    alignItems: 'center',
    gap: 12,
  },
  statusTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  statusSubtitle: {
    fontSize: 14,
    color: '#fff',
    opacity: 0.9,
  },
  section: {
    marginBottom: 24,
  },
  switchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#2a2a2a',
    padding: 16,
  },
  switchLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  switchText: {
    flex: 1,
  },
  switchTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 4,
  },
  switchSubtitle: {
    fontSize: 13,
    color: '#888',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFD700',
    marginBottom: 8,
  },
  hint: {
    fontSize: 13,
    color: '#666',
    marginBottom: 12,
  },
  input: {
    backgroundColor: '#1a1a1a',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#2a2a2a',
    padding: 12,
    color: '#fff',
    fontSize: 16,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  charCount: {
    fontSize: 12,
    color: '#666',
    textAlign: 'right',
    marginTop: 4,
  },
  warningBox: {
    flexDirection: 'row',
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FF9800',
    padding: 16,
    gap: 12,
  },
  warningContent: {
    flex: 1,
  },
  warningTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FF9800',
    marginBottom: 4,
  },
  warningText: {
    fontSize: 13,
    color: '#aaa',
    lineHeight: 18,
  },
  buttonContainer: {
    padding: 16,
    paddingBottom: 24,
  },
  saveButton: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  saveButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 56,
  },
  saveButtonText: {
    color: '#000',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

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
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAdmin } from '../../contexts/AdminContext';
import { getAppSettings, updateAppSettings } from '../../services/api';

export default function AppLinksManagement() {
  const router = useRouter();
  const { adminToken } = useAdmin();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [telegramLink, setTelegramLink] = useState('');
  const [youtubeLink, setYoutubeLink] = useState('');

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const data = await getAppSettings();
      setTelegramLink(data.telegram_link);
      setYoutubeLink(data.youtube_link);
    } catch (error) {
      Alert.alert('Error', 'Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateAppSettings(adminToken!, {
        telegram_link: telegramLink,
        youtube_link: youtubeLink,
      });
      Alert.alert('Success', 'Links updated successfully', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (error) {
      Alert.alert('Error', 'Failed to update links');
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
          <Text style={styles.headerTitle}>App Links</Text>
          <View style={{ width: 44 }} />
        </View>

        <ScrollView style={styles.scrollView}>
          {/* Info Card */}
          <View style={styles.infoCard}>
            <LinearGradient
              colors={['#9C27B0', '#7B1FA2']}
              style={styles.infoGradient}
            >
              <Ionicons name="link" size={48} color="#fff" />
              <Text style={styles.infoText}>
                These links will be shown in the Settings screen for all users.
                Leave blank to hide the link.
              </Text>
            </LinearGradient>
          </View>

          {/* Telegram Link */}
          <View style={styles.section}>
            <View style={styles.labelRow}>
              <Ionicons name="paper-plane" size={24} color="#0088cc" />
              <Text style={styles.label}>Telegram Support Link</Text>
            </View>
            <Text style={styles.hint}>
              Your Telegram group or channel link
            </Text>
            <TextInput
              style={styles.input}
              placeholder="https://t.me/your_channel"
              placeholderTextColor="#666"
              value={telegramLink}
              onChangeText={setTelegramLink}
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          {/* YouTube Link */}
          <View style={styles.section}>
            <View style={styles.labelRow}>
              <Ionicons name="logo-youtube" size={24} color="#FF0000" />
              <Text style={styles.label}>YouTube Channel Link</Text>
            </View>
            <Text style={styles.hint}>
              Your YouTube channel or video link
            </Text>
            <TextInput
              style={styles.input}
              placeholder="https://youtube.com/@your_channel"
              placeholderTextColor="#666"
              value={youtubeLink}
              onChangeText={setYoutubeLink}
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          {/* Preview */}
          {(telegramLink || youtubeLink) && (
            <View style={styles.previewSection}>
              <Text style={styles.previewLabel}>Preview</Text>
              <Text style={styles.previewHint}>
                How links will appear to users
              </Text>

              {telegramLink && (
                <View style={styles.previewCard}>
                  <View style={styles.previewIconContainer}>
                    <Ionicons name="paper-plane" size={20} color="#0088cc" />
                  </View>
                  <View style={styles.previewContent}>
                    <Text style={styles.previewTitle}>Telegram Support</Text>
                    <Text style={styles.previewLink} numberOfLines={1}>
                      {telegramLink}
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color="#666" />
                </View>
              )}

              {youtubeLink && (
                <View style={styles.previewCard}>
                  <View style={styles.previewIconContainer}>
                    <Ionicons name="logo-youtube" size={20} color="#FF0000" />
                  </View>
                  <View style={styles.previewContent}>
                    <Text style={styles.previewTitle}>YouTube Channel</Text>
                    <Text style={styles.previewLink} numberOfLines={1}>
                      {youtubeLink}
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color="#666" />
                </View>
              )}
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
                  <Text style={styles.saveButtonText}>Save Links</Text>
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
  infoCard: {
    marginBottom: 24,
    borderRadius: 12,
    overflow: 'hidden',
  },
  infoGradient: {
    padding: 20,
    alignItems: 'center',
    gap: 12,
  },
  infoText: {
    fontSize: 14,
    color: '#fff',
    textAlign: 'center',
    lineHeight: 20,
  },
  section: {
    marginBottom: 24,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFD700',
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
  previewSection: {
    marginBottom: 24,
  },
  previewLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFD700',
    marginBottom: 4,
  },
  previewHint: {
    fontSize: 13,
    color: '#666',
    marginBottom: 12,
  },
  previewCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#2a2a2a',
    padding: 14,
    gap: 12,
    marginBottom: 12,
  },
  previewIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#0f0f0f',
    borderWidth: 1,
    borderColor: '#2a2a2a',
    justifyContent: 'center',
    alignItems: 'center',
  },
  previewContent: {
    flex: 1,
  },
  previewTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 4,
  },
  previewLink: {
    fontSize: 12,
    color: '#666',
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

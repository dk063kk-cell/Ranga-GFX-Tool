import React, { useState } from 'react';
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
import { sendPushNotification } from '../../services/api';

export default function SendNotification() {
  const router = useRouter();
  const { adminToken } = useAdmin();
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  const handleSend = async () => {
    if (!title || !message) {
      Alert.alert('Error', 'Please enter both title and message');
      return;
    }

    Alert.alert(
      'Send Notification',
      'Send this notification to all users?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Send',
          onPress: async () => {
            setSending(true);
            try {
              const result = await sendPushNotification(adminToken!, title, message);
              Alert.alert(
                'Notification Sent',
                `Notification queued for ${result.sent_count} device(s)`,
                [
                  {
                    text: 'OK',
                    onPress: () => {
                      setTitle('');
                      setMessage('');
                      router.back();
                    },
                  },
                ]
              );
            } catch (error) {
              Alert.alert('Error', 'Failed to send notification');
            } finally {
              setSending(false);
            }
          },
        },
      ]
    );
  };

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
          <Text style={styles.headerTitle}>Send Notification</Text>
          <View style={{ width: 44 }} />
        </View>

        <ScrollView style={styles.scrollView}>
          {/* Info Card */}
          <View style={styles.infoCard}>
            <LinearGradient
              colors={['#2196F3', '#1976D2']}
              style={styles.infoGradient}
            >
              <Ionicons name="information-circle" size={48} color="#fff" />
              <Text style={styles.infoText}>
                This notification will be sent to all users who have the app installed.
              </Text>
            </LinearGradient>
          </View>

          {/* Form */}
          <View style={styles.form}>
            <Text style={styles.label}>Notification Title</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g., New Config Available!"
              placeholderTextColor="#666"
              value={title}
              onChangeText={setTitle}
              maxLength={50}
            />
            <Text style={styles.charCount}>{title.length}/50</Text>

            <Text style={styles.label}>Message</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Write your message here..."
              placeholderTextColor="#666"
              value={message}
              onChangeText={setMessage}
              multiline
              numberOfLines={6}
              maxLength={200}
            />
            <Text style={styles.charCount}>{message.length}/200</Text>
          </View>

          {/* Preview */}
          {(title || message) && (
            <View style={styles.previewSection}>
              <Text style={styles.previewLabel}>Preview</Text>
              <View style={styles.previewCard}>
                <View style={styles.previewHeader}>
                  <View style={styles.previewIcon}>
                    <View style={styles.miniShield}>
                      <Text style={styles.miniLogoText}>RAS</Text>
                    </View>
                  </View>
                  <View style={styles.previewContent}>
                    <Text style={styles.previewTitle}>{title || 'Notification Title'}</Text>
                    <Text style={styles.previewMessage}>{message || 'Your message will appear here...'}</Text>
                  </View>
                </View>
              </View>
            </View>
          )}
        </ScrollView>

        {/* Send Button */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={styles.sendButton}
            onPress={handleSend}
            disabled={sending || !title || !message}
          >
            <LinearGradient
              colors={!title || !message ? ['#444', '#333'] : ['#2196F3', '#1976D2']}
              style={styles.sendButtonGradient}
            >
              {sending ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Ionicons name="send" size={20} color="#fff" />
                  <Text style={styles.sendButtonText}>Send to All Users</Text>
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
  form: {
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFD700',
    marginBottom: 8,
    marginTop: 12,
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
    height: 120,
    textAlignVertical: 'top',
  },
  charCount: {
    fontSize: 12,
    color: '#666',
    textAlign: 'right',
    marginTop: 4,
  },
  previewSection: {
    marginBottom: 24,
  },
  previewLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFD700',
    marginBottom: 12,
  },
  previewCard: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#2a2a2a',
    padding: 16,
  },
  previewHeader: {
    flexDirection: 'row',
    gap: 12,
  },
  previewIcon: {
    width: 40,
    height: 40,
  },
  miniShield: {
    width: 40,
    height: 45,
    backgroundColor: '#000',
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#FFD700',
    justifyContent: 'center',
    alignItems: 'center',
  },
  miniLogoText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#fff',
    letterSpacing: 1,
  },
  previewContent: {
    flex: 1,
  },
  previewTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  previewMessage: {
    fontSize: 14,
    color: '#aaa',
    lineHeight: 20,
  },
  buttonContainer: {
    padding: 16,
    paddingBottom: 24,
  },
  sendButton: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  sendButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 56,
  },
  sendButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

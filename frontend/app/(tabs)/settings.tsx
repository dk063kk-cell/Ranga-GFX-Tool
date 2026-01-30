import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import Constants from 'expo-constants';
import { getAppSettings, AppSettings } from '../../services/api';
import { useAdmin } from '../../contexts/AdminContext';

export default function SettingsScreen() {
  const router = useRouter();
  const { isAdmin } = useAdmin();
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [tapCount, setTapCount] = useState(0);
  const appVersion = Constants.expoConfig?.version || '1.0.0';

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const data = await getAppSettings();
      setSettings(data);
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

  const openLink = async (url: string, linkName: string) => {
    if (!url) {
      Alert.alert('Link Not Available', `${linkName} link is not set yet.`);
      return;
    }
    try {
      const canOpen = await Linking.canOpenURL(url);
      if (canOpen) {
        await Linking.openURL(url);
      }
    } catch (error) {
      console.error('Error opening link:', error);
      Alert.alert('Error', 'Could not open link');
    }
  };

  const handleVersionTap = () => {
    const newCount = tapCount + 1;
    setTapCount(newCount);

    if (newCount >= 5) {
      setTapCount(0);
      if (isAdmin) {
        router.push('/admin/dashboard');
      } else {
        router.push('/admin/login');
      }
    }

    // Reset counter after 2 seconds
    setTimeout(() => setTapCount(0), 2000);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView style={styles.scrollView}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <View style={styles.miniShield}>
              <Text style={styles.miniLogoText}>RAS</Text>
            </View>
            <View>
              <Text style={styles.headerTitle}>Settings</Text>
              <Text style={styles.headerSubtitle}>App configuration & links</Text>
            </View>
          </View>
        </View>

        {/* Social Links Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Community</Text>
          
          <TouchableOpacity
            style={styles.linkCard}
            onPress={() => openLink(settings?.telegram_link || '', 'Telegram')}
          >
            <LinearGradient
              colors={['#1a1a1a', '#0f0f0f']}
              style={styles.cardGradient}
            >
              <View style={styles.linkContent}>
                <View style={styles.iconContainer}>
                  <Ionicons name="paper-plane" size={24} color="#0088cc" />
                </View>
                <View style={styles.linkText}>
                  <Text style={styles.linkTitle}>Telegram Support</Text>
                  <Text style={styles.linkSubtitle}>Get help and updates</Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#666" />
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.linkCard}
            onPress={() => openLink(settings?.youtube_link || '', 'YouTube')}
          >
            <LinearGradient
              colors={['#1a1a1a', '#0f0f0f']}
              style={styles.cardGradient}
            >
              <View style={styles.linkContent}>
                <View style={styles.iconContainer}>
                  <Ionicons name="logo-youtube" size={24} color="#FF0000" />
                </View>
                <View style={styles.linkText}>
                  <Text style={styles.linkTitle}>YouTube Channel</Text>
                  <Text style={styles.linkSubtitle}>Watch tutorials</Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#666" />
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* App Info Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>App Information</Text>
          
          <TouchableOpacity
            style={styles.linkCard}
            onPress={handleVersionTap}
            activeOpacity={0.7}
          >
            <LinearGradient
              colors={['#1a1a1a', '#0f0f0f']}
              style={styles.cardGradient}
            >
              <View style={styles.linkContent}>
                <View style={styles.iconContainer}>
                  <Ionicons name="information-circle" size={24} color="#FFD700" />
                </View>
                <View style={styles.linkText}>
                  <Text style={styles.linkTitle}>App Version</Text>
                  <Text style={styles.linkSubtitle}>v{appVersion}</Text>
                </View>
              </View>
              {tapCount > 0 && tapCount < 5 && (
                <View style={styles.tapCounter}>
                  <Text style={styles.tapCountText}>{tapCount}/5</Text>
                </View>
              )}
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>RANGA GFX TOOL</Text>
          <Text style={styles.footerSubtext}>Your BGMI Config Store</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    padding: 20,
    paddingTop: 10,
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  miniShield: {
    width: 50,
    height: 55,
    backgroundColor: '#000',
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#FFD700',
    justifyContent: 'center',
    alignItems: 'center',
  },
  miniLogoText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    letterSpacing: 1,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
    letterSpacing: 1,
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#888',
    marginTop: 2,
  },
  section: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFD700',
    marginBottom: 12,
    letterSpacing: 1,
  },
  linkCard: {
    marginBottom: 12,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#2a2a2a',
  },
  cardGradient: {
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  linkContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 16,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#1a1a1a',
    borderWidth: 1,
    borderColor: '#333',
    justifyContent: 'center',
    alignItems: 'center',
  },
  linkText: {
    flex: 1,
  },
  linkTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 4,
  },
  linkSubtitle: {
    fontSize: 13,
    color: '#888',
  },
  tapCounter: {
    backgroundColor: '#FFD700',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  tapCountText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#000',
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 32,
    paddingBottom: 48,
  },
  footerText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#666',
    letterSpacing: 1,
  },
  footerSubtext: {
    fontSize: 12,
    color: '#444',
    marginTop: 4,
  },
});

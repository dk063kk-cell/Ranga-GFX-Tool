import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAdmin } from '../../contexts/AdminContext';
import { getAllConfigsAdmin, createConfig, updateConfig, deleteConfig, Config } from '../../services/api';

export default function ManageConfigs() {
  const router = useRouter();
  const { adminToken } = useAdmin();
  const [configs, setConfigs] = useState<Config[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingConfig, setEditingConfig] = useState<Config | null>(null);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    tutorial_link: '',
    download_link: '',
    is_active: true,
  });

  useEffect(() => {
    loadConfigs();
  }, []);

  const loadConfigs = async () => {
    try {
      const data = await getAllConfigsAdmin(adminToken!);
      setConfigs(data);
    } catch (error) {
      Alert.alert('Error', 'Failed to load configs');
    } finally {
      setLoading(false);
    }
  };

  const openAddModal = () => {
    setEditingConfig(null);
    setFormData({
      name: '',
      description: '',
      tutorial_link: '',
      download_link: '',
      is_active: true,
    });
    setModalVisible(true);
  };

  const openEditModal = (config: Config) => {
    setEditingConfig(config);
    setFormData({
      name: config.name,
      description: config.description,
      tutorial_link: config.tutorial_link,
      download_link: config.download_link,
      is_active: config.is_active,
    });
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!formData.name || !formData.description || !formData.tutorial_link || !formData.download_link) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }

    setSaving(true);
    try {
      if (editingConfig) {
        await updateConfig(adminToken!, editingConfig.id, formData);
      } else {
        await createConfig(adminToken!, formData);
      }
      setModalVisible(false);
      loadConfigs();
      Alert.alert('Success', `Config ${editingConfig ? 'updated' : 'created'} successfully`);
    } catch (error) {
      Alert.alert('Error', 'Failed to save config');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (config: Config) => {
    Alert.alert(
      'Delete Config',
      `Are you sure you want to delete "${config.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteConfig(adminToken!, config.id);
              loadConfigs();
              Alert.alert('Success', 'Config deleted successfully');
            } catch (error) {
              Alert.alert('Error', 'Failed to delete config');
            }
          },
        },
      ]
    );
  };

  const toggleActive = async (config: Config) => {
    try {
      await updateConfig(adminToken!, config.id, { is_active: !config.is_active });
      loadConfigs();
    } catch (error) {
      Alert.alert('Error', 'Failed to update config');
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
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Manage Configs</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={openAddModal}
        >
          <Ionicons name="add" size={24} color="#000" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView}>
        {configs.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="file-tray-outline" size={80} color="#333" />
            <Text style={styles.emptyText}>No configs yet</Text>
            <Text style={styles.emptySubtext}>Tap + to add first config</Text>
          </View>
        ) : (
          configs.map((config) => (
            <View key={config.id} style={styles.configCard}>
              <LinearGradient
                colors={['#1a1a1a', '#0f0f0f']}
                style={styles.cardGradient}
              >
                <View style={styles.cardHeader}>
                  <Text style={styles.configName}>{config.name}</Text>
                  <View style={styles.statusBadge}>
                    <View style={[styles.statusDot, { backgroundColor: config.is_active ? '#4CAF50' : '#666' }]} />
                    <Text style={styles.statusText}>{config.is_active ? 'Active' : 'Inactive'}</Text>
                  </View>
                </View>
                <Text style={styles.configDescription} numberOfLines={2}>{config.description}</Text>
                
                <View style={styles.buttonRow}>
                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => toggleActive(config)}
                  >
                    <Ionicons name={config.is_active ? 'eye-off' : 'eye'} size={18} color="#fff" />
                    <Text style={styles.actionButtonText}>
                      {config.is_active ? 'Hide' : 'Show'}
                    </Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => openEditModal(config)}
                  >
                    <Ionicons name="pencil" size={18} color="#fff" />
                    <Text style={styles.actionButtonText}>Edit</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity
                    style={[styles.actionButton, styles.deleteButton]}
                    onPress={() => handleDelete(config)}
                  >
                    <Ionicons name="trash" size={18} color="#FF4444" />
                    <Text style={[styles.actionButtonText, { color: '#FF4444' }]}>Delete</Text>
                  </TouchableOpacity>
                </View>
              </LinearGradient>
            </View>
          ))
        )}
      </ScrollView>

      {/* Add/Edit Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalContainer}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingConfig ? 'Edit Config' : 'Add New Config'}
              </Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={28} color="#fff" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalForm}>
              <Text style={styles.label}>Config Name</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter config name"
                placeholderTextColor="#666"
                value={formData.name}
                onChangeText={(text) => setFormData({ ...formData, name: text })}
              />

              <Text style={styles.label}>Description</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Enter description"
                placeholderTextColor="#666"
                value={formData.description}
                onChangeText={(text) => setFormData({ ...formData, description: text })}
                multiline
                numberOfLines={3}
              />

              <Text style={styles.label}>Tutorial Link (YouTube)</Text>
              <TextInput
                style={styles.input}
                placeholder="https://youtube.com/..."
                placeholderTextColor="#666"
                value={formData.tutorial_link}
                onChangeText={(text) => setFormData({ ...formData, tutorial_link: text })}
                autoCapitalize="none"
              />

              <Text style={styles.label}>Download Link</Text>
              <TextInput
                style={styles.input}
                placeholder="https://drive.google.com/..."
                placeholderTextColor="#666"
                value={formData.download_link}
                onChangeText={(text) => setFormData({ ...formData, download_link: text })}
                autoCapitalize="none"
              />

              <TouchableOpacity
                style={styles.checkbox}
                onPress={() => setFormData({ ...formData, is_active: !formData.is_active })}
              >
                <View style={[styles.checkboxBox, formData.is_active && styles.checkboxChecked]}>
                  {formData.is_active && <Ionicons name="checkmark" size={16} color="#000" />}
                </View>
                <Text style={styles.checkboxLabel}>Active (visible to users)</Text>
              </TouchableOpacity>
            </ScrollView>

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
                    <Text style={styles.saveButtonText}>Save Config</Text>
                  </>
                )}
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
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
    flex: 1,
    marginLeft: 16,
  },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFD700',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
    padding: 16,
  },
  configCard: {
    marginBottom: 16,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#2a2a2a',
  },
  cardGradient: {
    padding: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  configName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    flex: 1,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: '#1a1a1a',
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontSize: 12,
    color: '#aaa',
    fontWeight: '600',
  },
  configDescription: {
    fontSize: 14,
    color: '#aaa',
    marginBottom: 12,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2a2a2a',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    gap: 6,
  },
  deleteButton: {
    backgroundColor: '#1a1a1a',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
  },
  emptyText: {
    fontSize: 18,
    color: '#666',
    marginTop: 16,
    fontWeight: '600',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#444',
    marginTop: 8,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#0a0a0a',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#1a1a1a',
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
  },
  modalForm: {
    padding: 20,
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
    height: 80,
    textAlignVertical: 'top',
  },
  checkbox: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    gap: 12,
  },
  checkboxBox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#666',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#FFD700',
    borderColor: '#FFD700',
  },
  checkboxLabel: {
    fontSize: 16,
    color: '#fff',
  },
  saveButton: {
    margin: 20,
    marginTop: 0,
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

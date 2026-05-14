import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
  Platform,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { API_BASE } from '../constants/Api';

interface CreatePostModalProps {
  visible: boolean;
  onClose: () => void;
  onPostCreated: () => void;
}

export const CreatePostModal: React.FC<CreatePostModalProps> = ({ visible, onClose, onPostCreated }) => {
  const [content, setContent] = useState('');
  const [media, setMedia] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [uploading, setUploading] = useState(false);

  const pickMedia = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images', 'videos'],
      allowsEditing: true,
      quality: 1,
    });

    if (!result.canceled) {
      setMedia(result.assets[0]);
    }
  };

  const handleUpload = async () => {
    if (!media) {
      Alert.alert('Error', 'Please select an image or video first');
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      
      // Handle file attachment for FormData
      const uri = media.uri;
      const name = uri.split('/').pop() || 'upload.jpg';
      const type = media.type === 'video' ? 'video/mp4' : 'image/jpeg';

      formData.append('file', {
        uri: Platform.OS === 'android' ? uri : uri.replace('file://', ''),
        name,
        type,
      } as any);

      formData.append('username', 'Me (You)');
      formData.append('content', content);

      const response = await fetch(`${API_BASE}/api/upload`, {
        method: 'POST',
        body: formData,
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (response.ok) {
        Alert.alert('Success', 'Post created!');
        setContent('');
        setMedia(null);
        onPostCreated();
        onClose();
      } else {
        throw new Error('Upload failed');
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Failed to upload post. Make sure your server is running.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={false}>
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose}>
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
          <Text style={styles.title}>New Post</Text>
          <TouchableOpacity onPress={handleUpload} disabled={uploading}>
            {uploading ? (
              <ActivityIndicator color="#007AFF" />
            ) : (
              <Text style={styles.postText}>Post</Text>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Write a caption..."
            multiline
            value={content}
            onChangeText={setContent}
          />
        </View>

        <TouchableOpacity style={styles.mediaButton} onPress={pickMedia}>
          {media ? (
            <View>
              <Image source={{ uri: media.uri }} style={styles.preview} />
              <Text style={styles.changeText}>Change Media</Text>
            </View>
          ) : (
            <View style={styles.placeholder}>
              <Text style={styles.placeholderText}>+ Select Image/Video</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingTop: 50,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    alignItems: 'center',
  },
  cancelText: {
    color: '#FF3B30',
    fontSize: 16,
  },
  title: {
    fontWeight: 'bold',
    fontSize: 18,
  },
  postText: {
    color: '#007AFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  inputContainer: {
    padding: 15,
  },
  input: {
    fontSize: 16,
    height: 100,
    textAlignVertical: 'top',
  },
  mediaButton: {
    alignItems: 'center',
    marginTop: 20,
  },
  preview: {
    width: 300,
    height: 300,
    borderRadius: 10,
    backgroundColor: '#f0f0f0',
  },
  placeholder: {
    width: 300,
    height: 300,
    borderRadius: 10,
    backgroundColor: '#f8f8f8',
    borderWidth: 1,
    borderColor: '#ddd',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    color: '#999',
    fontSize: 16,
  },
  changeText: {
    color: '#007AFF',
    marginTop: 10,
    textAlign: 'center',
  },
});

import React, { useState } from 'react';
import { View, FlatList, ActivityIndicator, StyleSheet, Text, RefreshControl, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFeedData } from '../../hooks/useFeedData';
import { FeedItem } from '../../components/FeedItem';
import { Post } from '../../db/IndexedDBHelper';
import { CreatePostModal } from '../../components/CreatePostModal';

export default function FeedScreen() {
  const { posts, loading, refresh, isOffline } = useFeedData();
  const [modalVisible, setModalVisible] = useState(false);

  const renderItem = ({ item }: { item: Post }) => (
    <FeedItem post={item} />
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Sportzia Feed</Text>
        <View style={styles.headerRight}>
          <TouchableOpacity 
            style={styles.uploadButton}
            onPress={() => setModalVisible(true)}
          >
            <Text style={styles.uploadButtonText}>➕ Upload</Text>
          </TouchableOpacity>
          {isOffline && (
            <View style={styles.offlineBadge}>
              <Text style={styles.offlineText}>Offline Mode</Text>
            </View>
          )}
        </View>
      </View>

      <CreatePostModal 
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onPostCreated={refresh}
      />
      
      {loading && posts.length === 0 ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#0000ff" />
        </View>
      ) : (
        <FlatList
          data={posts}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          refreshControl={
            <RefreshControl refreshing={loading} onRefresh={refresh} />
          }
          ListEmptyComponent={
            <View style={styles.center}>
              <Text>No posts found. Connect to internet to fetch posts.</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f8f8',
  },
  header: {
    padding: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  uploadButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginRight: 10,
  },
  uploadButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  offlineBadge: {
    backgroundColor: '#ff3b30',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  offlineText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
});

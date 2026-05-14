import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Post } from '../db/IndexedDBHelper';
import { CachedImage } from './CachedImage';
import { CachedVideo } from './CachedVideo';

interface FeedItemProps {
  post: Post;
}

export const FeedItem: React.FC<FeedItemProps> = ({ post }) => {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <CachedImage uri={post.userAvatar} style={styles.avatar} />
        <View style={styles.headerText}>
          <Text style={styles.username}>{post.username}</Text>
          <Text style={styles.time}>{new Date(post.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>
        </View>
      </View>
      
      <Text style={styles.content}>{post.content}</Text>
      
      {post.videoUrl ? (
        <CachedVideo uri={post.videoUrl} style={styles.media} />
      ) : post.imageUrl ? (
        <CachedImage uri={post.imageUrl} style={styles.media} resizeMode="cover" />
      ) : null}
      
      <View style={styles.footer}>
        <TouchableOpacity style={styles.actionButton}>
          <Text style={styles.actionText}>❤️ {post.likes}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton}>
          <Text style={styles.actionText}>💬 {post.comments}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    marginBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    paddingBottom: 15,
  },
  header: {
    flexDirection: 'row',
    padding: 15,
    alignItems: 'center',
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 10,
  },
  headerText: {
    flex: 1,
  },
  username: {
    fontWeight: 'bold',
    fontSize: 16,
  },
  time: {
    color: '#888',
    fontSize: 12,
    marginTop: 2,
  },
  content: {
    paddingHorizontal: 15,
    marginBottom: 10,
    fontSize: 14,
    lineHeight: 20,
  },
  media: {
    width: '100%',
    height: 300,
    backgroundColor: '#f0f0f0',
  },
  footer: {
    flexDirection: 'row',
    paddingHorizontal: 15,
    marginTop: 10,
  },
  actionButton: {
    marginRight: 20,
  },
  actionText: {
    fontSize: 14,
    color: '#555',
  },
});

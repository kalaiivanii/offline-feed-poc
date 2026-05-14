import { useState, useEffect, useCallback } from 'react';
import { Platform } from 'react-native';
import { Post, savePostsToIDB, getPostsFromIDB } from '../db/IndexedDBHelper';
import { useSQLiteDB } from './useSQLiteDB';
import * as Network from 'expo-network';
import { API_BASE } from '../constants/Api';

// Real Network API
const fetchPostsFromNetwork = async (): Promise<Post[]> => {
  try {
    const response = await fetch(`${API_BASE}/api/posts`);
    if (!response.ok) throw new Error('Failed to fetch from API');
    const data = await response.json();
    
    // Prepend API_BASE to any relative URLs from the server
    // AND map MongoDB _id to id for local database compatibility
    return data.map((post: any) => ({
      ...post,
      id: post.id || post._id, // Support both formats
      imageUrl: post.imageUrl?.startsWith('/') ? `${API_BASE}${post.imageUrl}` : post.imageUrl,
      videoUrl: post.videoUrl?.startsWith('/') ? `${API_BASE}${post.videoUrl}` : post.videoUrl,
      userAvatar: post.userAvatar?.startsWith('/') ? `${API_BASE}${post.userAvatar}` : post.userAvatar,
    }));
  } catch (error) {
    console.warn('API fetch failed, falling back to mock data', error);
    // Fallback to mock data if server is down
    return [
      {
        id: 'mock-1',
        userId: 'user1',
        username: 'John Doe (Offline Cache)',
        userAvatar: 'https://i.pravatar.cc/150?u=user1',
        content: 'Server is currently unreachable, showing cached mocks! #offline',
        imageUrl: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=500&q=80',
        likes: 120,
        comments: 45,
        createdAt: new Date().toISOString(),
      }
    ];
  }
};

export const useFeedData = () => {
  const isWeb = Platform.OS === 'web';
  
  // State for Web and Mobile
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [isOffline, setIsOffline] = useState(false);

  // SQLite hook for Mobile
  const db = isWeb ? null : useSQLiteDB();

  useEffect(() => {
    let interval: NodeJS.Timeout;

    const checkNetwork = async () => {
      if (isWeb && typeof navigator !== 'undefined') {
        setIsOffline(!navigator.onLine);
      } else {
        try {
          const networkState = await Network.getNetworkStateAsync();
          setIsOffline(!networkState.isConnected);
        } catch (e) {
          setIsOffline(false);
        }
      }
    };

    checkNetwork();

    // Check network status periodically (every 5 seconds) to auto-recover when back online
    interval = setInterval(checkNetwork, 5000);

    return () => {
      clearInterval(interval);
    };
  }, [isWeb]);

  const loadData = useCallback(async () => {
    setLoading(true);
    
    if (isWeb) {
      // 1. Try to load from IndexedDB first for fast initial render
      console.log('[SQLite/IDB] Loading posts from IndexedDB (Web)...');
      const cached = await getPostsFromIDB();
      if (cached.length > 0) {
        setPosts(cached);
      }
      
      // 2. Fetch fresh data from network if online
      if (navigator.onLine) {
        try {
          const freshData = await fetchPostsFromNetwork();
          await savePostsToIDB(freshData);
          setPosts(freshData);
        } catch (error) {
          console.error("Network fetch failed, using cache", error);
        }
      }
    } else {
      // Mobile logic with SQLite
      if (db) {
        // Load from sqlite first
        try {
          console.log('[SQLite/IDB] Loading posts from SQLite (Mobile)...');
          const cachedPosts = await db.getAllAsync<Post>('SELECT * FROM posts ORDER BY createdAt DESC');
          if (cachedPosts.length > 0) {
            setPosts(cachedPosts);
          }
        } catch (e) {
          console.error("Failed to read from sqlite", e);
        }

        // Fetch fresh data if online
        if (!isOffline) {
          try {
            const freshData = await fetchPostsFromNetwork();
            
            // Insert or replace into SQLite
            const statement = await db.prepareAsync(
              'INSERT OR REPLACE INTO posts (id, userId, username, userAvatar, content, imageUrl, videoUrl, likes, comments, createdAt) VALUES ($id, $userId, $username, $userAvatar, $content, $imageUrl, $videoUrl, $likes, $comments, $createdAt)'
            );

            try {
              for (const post of freshData) {
                await statement.executeAsync({
                  $id: post.id,
                  $userId: post.userId,
                  $username: post.username,
                  $userAvatar: post.userAvatar,
                  $content: post.content,
                  $imageUrl: post.imageUrl || null,
                  $videoUrl: post.videoUrl || null,
                  $likes: post.likes,
                  $comments: post.comments,
                  $createdAt: post.createdAt,
                });
              }
            } finally {
              await statement.finalizeAsync();
            }

            // Update UI with fresh data
            setPosts(freshData);
          } catch (error) {
            console.error("Network fetch failed, using sqlite cache", error);
          }
        }
      }
    }
    
    setLoading(false);
  }, [isWeb, isOffline, db]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Refetch automatically when connection is restored
  const [wasOffline, setWasOffline] = useState(isOffline);
  useEffect(() => {
    if (wasOffline && !isOffline) {
      // Reconnected!
      loadData();
    }
    setWasOffline(isOffline);
  }, [isOffline, loadData, wasOffline]);

  return { posts, loading, refresh: loadData, isOffline };
};

import { openDB, DBSchema, IDBPDatabase } from 'idb';

export interface Post {
  id: string;
  userId: string;
  username: string;
  userAvatar: string;
  content: string;
  imageUrl?: string;
  videoUrl?: string;
  likes: number;
  comments: number;
  createdAt: string;
}

interface SportziaDB extends DBSchema {
  posts: {
    key: string;
    value: Post;
    indexes: { 'by-date': string };
  };
}

let dbPromise: Promise<IDBPDatabase<SportziaDB>> | null = null;

export const initIndexedDB = () => {
  if (!dbPromise && typeof window !== 'undefined') {
    dbPromise = openDB<SportziaDB>('SportziaFeedDB', 1, {
      upgrade(db) {
        const store = db.createObjectStore('posts', {
          keyPath: 'id',
        });
        store.createIndex('by-date', 'createdAt');
      },
    });
  }
  return dbPromise;
};

export const savePostsToIDB = async (posts: Post[]) => {
  const db = await initIndexedDB();
  if (!db) return;
  const tx = db.transaction('posts', 'readwrite');
  await Promise.all(posts.map((post) => tx.store.put(post)));
  await tx.done;
};

export const getPostsFromIDB = async (): Promise<Post[]> => {
  const db = await initIndexedDB();
  if (!db) return [];
  const posts = await db.getAllFromIndex('posts', 'by-date');
  // Return in descending order (newest first)
  return posts.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
};

export const clearIDB = async () => {
  const db = await initIndexedDB();
  if (!db) return;
  await db.clear('posts');
};

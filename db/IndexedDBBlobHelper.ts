import { openDB } from 'idb';

const DB_NAME = 'SportziaBlobDB';
const STORE_NAME = 'blobs';

export const initBlobDB = async () => {
  if (typeof window === 'undefined') return null;
  return openDB(DB_NAME, 1, {
    upgrade(db) {
      db.createObjectStore(STORE_NAME);
    },
  });
};

export const saveBlobToIDB = async (key: string, blob: Blob) => {
  const db = await initBlobDB();
  if (!db) return;
  await db.put(STORE_NAME, blob, key);
};

export const getBlobFromIDB = async (key: string): Promise<Blob | undefined> => {
  const db = await initBlobDB();
  if (!db) return undefined;
  return db.get(STORE_NAME, key);
};

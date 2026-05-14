import { SQLiteDatabase } from 'expo-sqlite';

export const setupSQLiteDB = async (db: SQLiteDatabase) => {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS posts (
      id TEXT PRIMARY KEY NOT NULL,
      userId TEXT NOT NULL,
      username TEXT NOT NULL,
      userAvatar TEXT NOT NULL,
      content TEXT NOT NULL,
      imageUrl TEXT,
      videoUrl TEXT,
      likes INTEGER NOT NULL,
      comments INTEGER NOT NULL,
      createdAt TEXT NOT NULL
    );
  `);
};

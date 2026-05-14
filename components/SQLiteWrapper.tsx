import React from 'react';
import { SQLiteProvider } from 'expo-sqlite';
import { setupSQLiteDB } from '../db/SQLiteSchema';

export const SQLiteWrapper: React.FC<{children: React.ReactNode}> = ({ children }) => {
  return (
    <SQLiteProvider databaseName="sportzia.db" onInit={setupSQLiteDB}>
      {children}
    </SQLiteProvider>
  );
};

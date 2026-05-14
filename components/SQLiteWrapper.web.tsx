import React from 'react';

// Web doesn't support expo-sqlite (natively without a web bundler that ignores it properly)
// So we just return the children.
export const SQLiteWrapper: React.FC<{children: React.ReactNode}> = ({ children }) => {
  return <>{children}</>;
};

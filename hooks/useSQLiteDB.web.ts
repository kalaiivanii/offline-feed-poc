// Web doesn't use SQLite, so we return null to bypass it entirely
export const useSQLiteDB = () => {
  return null;
};

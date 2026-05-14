import Constants from 'expo-constants';
import { Platform } from 'react-native';

const getBaseUrl = () => {
  // If we are on web, use localhost
  if (Platform.OS === 'web') {
    return 'http://localhost:3000';
  }

  // If we are on Android Emulator, use 10.0.2.2
  // However, detecting emulator is tricky, so we prioritize the Expo Host IP
  
  const debuggerHost = Constants.expoConfig?.hostUri;
  const localhost = debuggerHost?.split(':').shift();

  if (localhost) {
    return `http://${localhost}:3000`;
  }

  // Fallback for Android Emulator
  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:3000';
  }

  return 'http://localhost:3000';
};

export const API_BASE = getBaseUrl();
console.log('[API] Using Base URL:', API_BASE);

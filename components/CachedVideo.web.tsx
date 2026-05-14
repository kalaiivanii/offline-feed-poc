import React, { useState, useEffect, useRef } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { saveBlobToIDB, getBlobFromIDB } from '../db/IndexedDBBlobHelper';

interface CachedVideoProps {
  uri: string;
  style?: any;
}

export const CachedVideo: React.FC<CachedVideoProps> = ({ uri, style }) => {
  const [cachedSource, setCachedSource] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    let isMounted = true;
    let objectUrl: string | null = null;

    const cacheVideo = async () => {
      try {
        const cachedBlob = await getBlobFromIDB(uri);
        
        if (cachedBlob) {
          objectUrl = URL.createObjectURL(cachedBlob);
          if (isMounted) setCachedSource(objectUrl);
        } else {
          const response = await fetch(uri);
          const blob = await response.blob();
          await saveBlobToIDB(uri, blob);
          
          objectUrl = URL.createObjectURL(blob);
          if (isMounted) setCachedSource(objectUrl);
        }
      } catch (e) {
        console.error('Error caching web video', e);
        if (isMounted) setCachedSource(uri);
      }
    };

    cacheVideo();

    return () => {
      isMounted = false;
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [uri]);

  if (!cachedSource) {
    return (
      <View style={[style, styles.placeholder]}>
        <ActivityIndicator color="#999" />
      </View>
    );
  }

  // Use native HTML5 video for web
  return (
    <video
      ref={videoRef}
      src={cachedSource}
      style={{
        ...StyleSheet.flatten(style),
        objectFit: 'cover'
      }}
      autoPlay
      loop
      muted
      playsInline
    />
  );
};

const styles = StyleSheet.create({
  placeholder: {
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

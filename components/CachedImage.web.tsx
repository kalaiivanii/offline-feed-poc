import React, { useState, useEffect } from 'react';
import { Image, ImageProps, View, ActivityIndicator, StyleSheet } from 'react-native';
import { saveBlobToIDB, getBlobFromIDB } from '../db/IndexedDBBlobHelper';

interface CachedImageProps extends Omit<ImageProps, 'source'> {
  uri: string;
}

export const CachedImage: React.FC<CachedImageProps> = ({ uri, style, ...props }) => {
  const [cachedSource, setCachedSource] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    let objectUrl: string | null = null;

    const cacheImage = async () => {
      try {
        const cachedBlob = await getBlobFromIDB(uri);
        
        if (cachedBlob) {
          objectUrl = URL.createObjectURL(cachedBlob);
          if (isMounted) setCachedSource(objectUrl);
        } else {
          // If not cached, fetch it
          const response = await fetch(uri);
          const blob = await response.blob();
          await saveBlobToIDB(uri, blob);
          
          objectUrl = URL.createObjectURL(blob);
          if (isMounted) setCachedSource(objectUrl);
        }
      } catch (e) {
        console.error('Error caching web image', e);
        if (isMounted) setCachedSource(uri);
      }
    };

    cacheImage();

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

  return <Image source={{ uri: cachedSource }} style={style} {...props} />;
};

const styles = StyleSheet.create({
  placeholder: {
    backgroundColor: '#eee',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

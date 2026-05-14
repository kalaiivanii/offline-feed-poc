import React, { useState, useEffect } from 'react';
import { Image, ImageProps, View, ActivityIndicator, StyleSheet } from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';
import * as Crypto from 'expo-crypto';

interface CachedImageProps extends Omit<ImageProps, 'source'> {
  uri: string;
}

export const CachedImage: React.FC<CachedImageProps> = ({ uri, style, ...props }) => {
  const [cachedSource, setCachedSource] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const cacheImage = async () => {
      try {
        const hashedUrl = await Crypto.digestStringAsync(
          Crypto.CryptoDigestAlgorithm.SHA256,
          uri
        );
        let fileExtension = uri.split('.').pop()?.split('?')[0] || 'jpg';
        if (fileExtension.includes('/') || fileExtension.length > 5) {
          fileExtension = 'jpg';
        }
        const fileUri = `${FileSystem.documentDirectory}${hashedUrl}.${fileExtension}`;

        const fileInfo = await FileSystem.getInfoAsync(fileUri);

        if (fileInfo.exists) {
          console.log(`[Cache] Serving IMAGE from local storage: ${fileUri}`);
          if (isMounted) setCachedSource(fileUri);
        } else {
          console.log(`[Cache] Downloading IMAGE to local storage: ${uri}`);
          const downloadResult = await FileSystem.downloadAsync(uri, fileUri);
          if (isMounted && downloadResult.status === 200) {
            setCachedSource(downloadResult.uri);
          }
        }
      } catch (e) {
        console.error('[Cache] Error caching image', e);
        // Fallback to original URI if error
        if (isMounted) setCachedSource(uri);
      }
    };

    cacheImage();

    return () => {
      isMounted = false;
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

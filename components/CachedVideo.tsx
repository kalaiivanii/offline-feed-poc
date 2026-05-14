import React, { useState, useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';
import * as Crypto from 'expo-crypto';
import { useVideoPlayer, VideoView } from 'expo-video';

interface CachedVideoProps {
  uri: string;
  style?: any;
}

export const CachedVideo: React.FC<CachedVideoProps> = ({ uri, style }) => {
  const [cachedSource, setCachedSource] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const cacheVideo = async () => {
      try {
        const hashedUrl = await Crypto.digestStringAsync(
          Crypto.CryptoDigestAlgorithm.SHA256,
          uri
        );
        let fileExtension = uri.split('.').pop()?.split('?')[0] || 'mp4';
        if (fileExtension.includes('/') || fileExtension.length > 5) {
          fileExtension = 'mp4';
        }
        const fileUri = `${FileSystem.documentDirectory}${hashedUrl}.${fileExtension}`;

        const fileInfo = await FileSystem.getInfoAsync(fileUri);

        if (fileInfo.exists) {
          console.log(`[Cache] Serving VIDEO from local storage: ${fileUri}`);
          if (isMounted) setCachedSource(fileUri);
        } else {
          console.log(`[Cache] Downloading VIDEO to local storage: ${uri}`);
          const downloadResult = await FileSystem.downloadAsync(uri, fileUri);
          if (isMounted && downloadResult.status === 200) {
            setCachedSource(downloadResult.uri);
          }
        }
      } catch (e) {
        console.error('Error caching video', e);
        if (isMounted) setCachedSource(uri);
      }
    };

    cacheVideo();

    return () => {
      isMounted = false;
    };
  }, [uri]);

  const player = useVideoPlayer(cachedSource || uri, player => {
    player.loop = true;
    player.play();
  });

  if (!cachedSource) {
    return (
      <View style={[style, styles.placeholder]}>
        <ActivityIndicator color="#999" />
      </View>
    );
  }

  return (
    <VideoView
      key={cachedSource || uri}
      style={style}
      player={player}
      allowsPictureInPicture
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

import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { Animated, Easing } from 'react-native';

export function useScreenEntranceAnimation() {
  const [progress] = useState(() => new Animated.Value(1));

  useFocusEffect(
    useCallback(() => {
      progress.stopAnimation();
      progress.setValue(0);
      const animation = Animated.timing(progress, {
        toValue: 1,
        duration: 260,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      });

      animation.start();
      return () => animation.stop();
    }, [progress]),
  );

  return {
    opacity: progress,
    transform: [
      {
        translateY: progress.interpolate({
          inputRange: [0, 1],
          outputRange: [10, 0],
        }),
      },
    ],
  };
}

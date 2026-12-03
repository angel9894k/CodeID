import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { Animated, StyleSheet, View } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import AppTabs from '@/components/app-tabs';
import { AppThemeProvider, useAppTheme } from '@/contexts/app-theme-context';
import { DataProvider } from '@/contexts/data-context';
import { UserProfileProvider } from '@/contexts/user-profile-context';

SplashScreen.preventAutoHideAsync();

export default function TabLayout() {
  return (
    <AppThemeProvider>
      <UserProfileProvider>
        <DataProvider>
          <ThemedTabLayout />
        </DataProvider>
      </UserProfileProvider>
    </AppThemeProvider>
  );
}

function ThemedTabLayout() {
  const { colorScheme, isTransitioning, transitionColor, transitionOpacity } = useAppTheme();

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <View style={styles.root}>
        <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
        <AnimatedSplashOverlay />
        <AppTabs />
        <Animated.View
          accessibilityElementsHidden
          importantForAccessibility="no"
          pointerEvents={isTransitioning ? 'auto' : 'none'}
          style={[
            styles.transitionCover,
            { backgroundColor: transitionColor, opacity: transitionOpacity },
          ]}
        />
      </View>
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  transitionCover: {
    ...StyleSheet.absoluteFill,
  },
});

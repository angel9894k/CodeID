import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type PropsWithChildren,
} from 'react';
import { Animated, Appearance, Easing } from 'react-native';

import type { AppColorScheme } from '@/constants/theme';

type AppThemeContextValue = {
  colorScheme: AppColorScheme;
  isTransitioning: boolean;
  preferenceError: string | null;
  transitionColor: string;
  transitionOpacity: Animated.Value;
  setColorScheme: (colorScheme: AppColorScheme) => Promise<void>;
};

const preferenceKey = 'coreid.color-scheme';
const AppThemeContext = createContext<AppThemeContextValue | null>(null);

function isAppColorScheme(value: string | null): value is AppColorScheme {
  return value === 'light' || value === 'dark';
}

export function AppThemeProvider({ children }: PropsWithChildren) {
  const [colorScheme, setColorSchemeState] = useState<AppColorScheme>(
    Appearance.getColorScheme() === 'dark' ? 'dark' : 'light',
  );
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [preferenceError, setPreferenceError] = useState<string | null>(null);
  const [transitionColor, setTransitionColor] = useState('#000000');
  const [transitionOpacity] = useState(() => new Animated.Value(0));
  const transitionInProgress = useRef(false);
  const hasManualSelection = useRef(false);

  useEffect(() => {
    let active = true;

    AsyncStorage.getItem(preferenceKey)
      .then((savedScheme) => {
        if (!active || hasManualSelection.current || !isAppColorScheme(savedScheme)) return;

        setColorSchemeState(savedScheme);
        Appearance.setColorScheme(savedScheme);
      })
      .catch((error: unknown) => {
        console.error('No se pudo cargar la preferencia de apariencia.', error);
        if (active) setPreferenceError('No se pudo cargar la preferencia de apariencia.');
      });

    return () => {
      active = false;
    };
  }, []);

  const setColorScheme = useCallback(
    async (nextScheme: AppColorScheme) => {
      if (nextScheme === colorScheme || transitionInProgress.current) return;

      const previousScheme = colorScheme;
      transitionInProgress.current = true;
      hasManualSelection.current = true;
      setTransitionColor(nextScheme === 'dark' ? '#000000' : '#FFFFFF');
      setPreferenceError(null);
      setIsTransitioning(true);
      transitionOpacity.setValue(0);

      const covered = await animateTransition(transitionOpacity, 1, 200);
      if (!covered) {
        transitionOpacity.setValue(0);
        setIsTransitioning(false);
        transitionInProgress.current = false;
        return;
      }

      setColorSchemeState(nextScheme);
      Appearance.setColorScheme(nextScheme);
      try {
        await AsyncStorage.setItem(preferenceKey, nextScheme);
      } catch (error) {
        console.error('No se pudo guardar la preferencia de apariencia.', error);
        setColorSchemeState(previousScheme);
        Appearance.setColorScheme(previousScheme);
        setPreferenceError('No se pudo guardar la preferencia de apariencia.');
      }

      await animateTransition(transitionOpacity, 0, 260);
      setIsTransitioning(false);
      transitionInProgress.current = false;
    },
    [colorScheme, transitionOpacity],
  );

  return (
    <AppThemeContext.Provider
      value={{
        colorScheme,
        isTransitioning,
        preferenceError,
        transitionColor,
        transitionOpacity,
        setColorScheme,
      }}>
      {children}
    </AppThemeContext.Provider>
  );
}

function animateTransition(value: Animated.Value, toValue: number, duration: number) {
  return new Promise<boolean>((resolve) => {
    Animated.timing(value, {
      toValue,
      duration,
      easing: Easing.inOut(Easing.ease),
      useNativeDriver: true,
    }).start(({ finished }) => resolve(finished));
  });
}

export function useAppTheme() {
  const context = useContext(AppThemeContext);
  if (!context) throw new Error('useAppTheme debe usarse dentro de AppThemeProvider.');
  return context;
}

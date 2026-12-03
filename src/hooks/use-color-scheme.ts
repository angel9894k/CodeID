import { useAppTheme } from '@/contexts/app-theme-context';

export function useColorScheme() {
  return useAppTheme().colorScheme;
}

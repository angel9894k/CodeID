import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useRef, useState, type PropsWithChildren } from 'react';

type UserProfileContextValue = {
  userName: string;
  nameError: string | null;
  saveUserName: (name: string) => Promise<boolean>;
};

const userNameKey = 'coreid.user-name';
const UserProfileContext = createContext<UserProfileContextValue | null>(null);

export function UserProfileProvider({ children }: PropsWithChildren) {
  const [userName, setUserName] = useState('Usuario');
  const [nameError, setNameError] = useState<string | null>(null);
  const hasManualSave = useRef(false);

  useEffect(() => {
    let active = true;

    AsyncStorage.getItem(userNameKey)
      .then((savedName) => {
        const cleanName = savedName?.trim();
        if (active && !hasManualSave.current && cleanName) setUserName(cleanName);
      })
      .catch((error: unknown) => {
        console.error('No se pudo cargar el nombre del usuario.', error);
        if (active) setNameError('No se pudo cargar el nombre guardado.');
      });

    return () => {
      active = false;
    };
  }, []);

  async function saveUserName(name: string) {
    const cleanName = name.trim();
    setNameError(null);

    if (!cleanName) {
      setNameError('Escribe tu nombre antes de guardar.');
      return false;
    }

    hasManualSave.current = true;
    try {
      await AsyncStorage.setItem(userNameKey, cleanName);
      setUserName(cleanName);
      return true;
    } catch (error) {
      console.error('No se pudo guardar el nombre del usuario.', error);
      setNameError('No se pudo guardar el nombre. Intenta de nuevo.');
      return false;
    }
  }

  return (
    <UserProfileContext.Provider value={{ userName, nameError, saveUserName }}>
      {children}
    </UserProfileContext.Provider>
  );
}

export function useUserProfile() {
  const context = useContext(UserProfileContext);
  if (!context) throw new Error('useUserProfile debe usarse dentro de UserProfileProvider.');
  return context;
}

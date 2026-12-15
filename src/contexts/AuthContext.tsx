import React, { createContext, useEffect, useState } from 'react';
import { authService } from '../services/auth';
import { storage } from '../services/storage';
import { AuthUser, ThemeMode } from '../types';

const THEME_STORAGE_KEY = 'berean_theme_mode_v1';

export interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  signIn: (email: string, name?: string) => void;
  signOut: () => void;
  theme: ThemeMode;
  toggleTheme: () => void;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(() => authService.getSession());
  const [theme, setTheme] = useState<ThemeMode>(() =>
    storage.get<ThemeMode>(THEME_STORAGE_KEY, 'light')
  );

  useEffect(() => {
    storage.set(THEME_STORAGE_KEY, theme);
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  const signIn = (email: string, name?: string) => {
    const loggedIn = authService.login(email, name);
    setUser(loggedIn);
  };

  const signOut = () => {
    authService.logout();
    setUser(null);
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        signIn,
        signOut,
        theme,
        toggleTheme,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

import { AuthUser } from '../types';
import { storage } from './storage';

const AUTH_STORAGE_KEY = 'berean_auth_user_v1';

export const authService = {
  getSession(): AuthUser | null {
    return storage.get<AuthUser | null>(AUTH_STORAGE_KEY, null);
  },

  login(email: string, name?: string): AuthUser {
    const cleanEmail = email.trim().toLowerCase();
    const derivedName =
      name?.trim() ||
      cleanEmail
        .split('@')[0]
        .replace(/[._-]+/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase()) ||
      'Student';

    const user: AuthUser = {
      email: cleanEmail,
      name: derivedName,
      signedInAt: new Date().toISOString(),
    };
    storage.set(AUTH_STORAGE_KEY, user);
    return user;
  },

  logout(): void {
    storage.remove(AUTH_STORAGE_KEY);
  },
};

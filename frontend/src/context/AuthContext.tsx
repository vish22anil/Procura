import React, { createContext, useContext, useEffect, useState } from 'react';
import { apiFetch, getToken, setToken } from '../services/api';

export interface Officer {
  name: string;
  email: string;
  company: string;
}

interface AuthContextType {
  officer: Officer | null;
  checking: boolean;
  signIn: (path: 'login' | 'setup', body: Record<string, string>) => Promise<void>;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [officer, setOfficer] = useState<Officer | null>(null);
  const [checking, setChecking] = useState(Boolean(getToken()));

  useEffect(() => {
    if (!getToken()) return;
    apiFetch<Officer>('/auth/me')
      .then(setOfficer)
      .catch(() => setOfficer(null))
      .finally(() => setChecking(false));
  }, []);

  const signIn = async (path: 'login' | 'setup', body: Record<string, string>) => {
    const session = await apiFetch<{ token: string; user: Officer }>(`/auth/${path}`, {
      method: 'POST',
      body: JSON.stringify(body),
    });
    setToken(session.token);
    setOfficer(session.user);
  };

  const signOut = () => {
    setToken(null);
    setOfficer(null);
  };

  return (
    <AuthContext.Provider value={{ officer, checking, signIn, signOut }}>{children}</AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};

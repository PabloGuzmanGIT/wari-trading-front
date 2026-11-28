'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { API_BASE_URL } from '@/lib/config';

export type Role = 'admin' | 'colaborador' | 'almacen' | 'socio' | 'comprador';
export type BuyerType = 'volumen' | 'final';

export interface UserProfile {
  email: string;
  name: string;
  name_en: string;
  role: Role;
  buyer_type?: BuyerType | null;
  status?: string | null;
  company?: string | null;
}

export interface SessionPayload {
  access_token: string;
  user: UserProfile;
}

interface AuthContextType {
  user: UserProfile | null;
  token: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  /** Guarda una sesión ya emitida por el backend (registro, invitación). */
  setSession: (data: SessionPayload) => void;
  logout: () => void;
  isLoading: boolean;
  isAdmin: boolean;
  isInternal: boolean;
  isSocio: boolean;
  isComprador: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const clearSession = () => {
    setToken(null);
    setUser(null);
    try {
      localStorage.removeItem('wari_token');
      localStorage.removeItem('wari_user');
    } catch {}
  };

  const setSession = (data: SessionPayload) => {
    setToken(data.access_token);
    setUser(data.user);
    try {
      localStorage.setItem('wari_token', data.access_token);
      localStorage.setItem('wari_user', JSON.stringify(data.user));
    } catch {}
  };

  useEffect(() => {
    // Cargar credenciales desde localStorage y refrescar el perfil: si el admin
    // cambió el rol o suspendió la cuenta, se refleja al abrir la app.
    let cancelled = false;
    const hydrateFromStorage = async () => {
      let storedToken: string | null = null;
      try {
        storedToken = localStorage.getItem('wari_token');
        const storedUser = localStorage.getItem('wari_user');
        if (storedToken && storedUser) {
          setToken(storedToken);
          setUser(JSON.parse(storedUser));
        }
      } catch {
        storedToken = null;
      }
      setIsLoading(false);

      if (!storedToken) return;
      try {
        const res = await fetch(`${API_BASE_URL}/api/auth/me`, {
          headers: { Authorization: `Bearer ${storedToken}` },
        });
        if (cancelled) return;
        if (res.status === 401 || res.status === 403) {
          clearSession();
        } else if (res.ok) {
          const fresh: UserProfile = await res.json();
          setUser(fresh);
          try { localStorage.setItem('wari_user', JSON.stringify(fresh)); } catch {}
        }
      } catch {
        // Sin red: seguimos con el perfil guardado.
      }
    };
    hydrateFromStorage();
    return () => { cancelled = true; };
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        return false;
      }

      setSession(await response.json());
      return true;
    } catch (error) {
      console.error('Error durante el inicio de sesión:', error);
      return false;
    }
  };

  const logout = clearSession;

  const isAdmin = user?.role === 'admin';
  const isInternal = user?.role === 'admin' || user?.role === 'colaborador' || user?.role === 'almacen';
  const isSocio = user?.role === 'socio';
  const isComprador = user?.role === 'comprador';

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        setSession,
        logout,
        isLoading,
        isAdmin,
        isInternal,
        isSocio,
        isComprador,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth debe ser utilizado dentro de un AuthProvider');
  }
  return context;
};

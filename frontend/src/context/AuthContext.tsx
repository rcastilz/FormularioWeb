'use client';

import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import api from '../lib/api';

export type Rol = 'Administrador' | 'Editor' | 'Visualizador';
export type Division = 'DCH' | 'DSAL' | 'DRT' | 'DET' | 'DAND' | 'DMH' | 'DVE' | 'DGM' | 'CM';

export interface User {
  id: string;
  nombre: string;
  rol: Rol;
  division: Division;
  email: string;
  primerIngreso?: boolean;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, pass: string) => Promise<boolean>;
  logout: () => void;
  updateUser: (updatedUser: User) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Restaurar usuario desde localStorage
    const savedUser = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    if (savedUser && token) {
      try {
        const parsed = JSON.parse(savedUser);
        setUser(parsed);
      } catch (e) {}
    }
    setLoading(false);
  }, []);

  const login = async (email: string, pass: string) => {
    try {
      const response = await api.post('/auth/login', { email, password: pass });
      if (response.data && response.data.access_token) {
        const loggedUser = response.data.user;
        setUser(loggedUser);
        localStorage.setItem('user', JSON.stringify(loggedUser));
        localStorage.setItem('token', response.data.access_token);
        return true;
      }
    } catch (error) {
      console.error('Error en login:', error);
    }
    return false;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
    localStorage.removeItem('token');
  };

  const updateUser = (updatedUser: User) => {
    setUser(updatedUser);
    localStorage.setItem('user', JSON.stringify(updatedUser));
  };

  if (loading) {
    return <div className="h-screen w-screen bg-slate-50 flex items-center justify-center">Cargando...</div>;
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

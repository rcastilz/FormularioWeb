'use client';

import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';

export type Rol = 'Administrador' | 'Editor' | 'Visualizador';
export type Division = 'DCH' | 'DSAL' | 'DRT' | 'DET' | 'DAND' | 'DMH' | 'DVE' | 'DGM' | 'CM';

export interface User {
  id: string;
  nombre: string;
  rol: Rol;
  division: Division;
}

const mockUsers: User[] = [
  { id: '1', nombre: 'Admin General', rol: 'Administrador', division: 'CM' },
  { id: '2', nombre: 'Editor Chuqui', rol: 'Editor', division: 'DCH' },
  { id: '3', nombre: 'Editor Salva', rol: 'Editor', division: 'DSAL' },
  { id: '4', nombre: 'Visualizador Andina', rol: 'Visualizador', division: 'DAND' },
];

interface AuthContextType {
  user: User;
  switchUser: (id: string) => void;
  mockUsers: User[];
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User>(mockUsers[0]);

  useEffect(() => {
    // Restaurar usuario desde localStorage si existe
    const savedUser = localStorage.getItem('mockUser');
    if (savedUser) {
      try {
        const parsed = JSON.parse(savedUser);
        const found = mockUsers.find(u => u.id === parsed.id);
        if (found) setUser(found);
      } catch (e) {}
    }
  }, []);

  const switchUser = (id: string) => {
    const newUser = mockUsers.find(u => u.id === id);
    if (newUser) {
      setUser(newUser);
      localStorage.setItem('mockUser', JSON.stringify(newUser));
      window.location.reload(); // Recargar para aplicar cambios en vistas
    }
  };

  return (
    <AuthContext.Provider value={{ user, switchUser, mockUsers }}>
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

'use client';

import { useState } from 'react';
import { useAuth } from '../src/context/AuthContext';

export default function Navbar({ title }: { title: string }) {
  const { user, switchUser, mockUsers } = useAuth();
  const [showDropdown, setShowDropdown] = useState(false);

  return (
    <nav className="h-20 bg-white border-b border-slate-200 px-8 flex items-center justify-between sticky top-0 z-10 w-full">
      <div className="flex items-center gap-4">
        <div className="flex items-center text-sm font-medium text-slate-500">
          <i className="ri-menu-line text-xl mr-4 cursor-pointer hover:text-slate-700"></i>
          <span>Inicio</span>
          <i className="ri-arrow-right-s-line mx-2"></i>
          <span className="text-slate-900">{title}</span>
        </div>
      </div>
      <div className="flex items-center gap-6 relative">
        <button className="w-10 h-10 rounded-full border border-slate-200 text-slate-400 hover:text-slate-600 transition-colors relative flex items-center justify-center">
          <i className="ri-notification-3-line text-xl"></i>
          <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full"></span>
        </button>
        <div 
          className="flex items-center gap-3 cursor-pointer select-none"
          onClick={() => setShowDropdown(!showDropdown)}
        >
          <div className="w-10 h-10 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-sm">
            {user.nombre.substring(0, 2).toUpperCase()}
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-bold text-slate-900">{user.nombre}</span>
            <div className="flex items-center text-xs font-medium text-orange-500">
              <span>Rol: {user.rol} ({user.division})</span>
              <i className="ri-arrow-down-s-line ml-1"></i>
            </div>
          </div>
        </div>

        {showDropdown && (
          <div className="absolute top-14 right-0 bg-white border border-slate-200 rounded-lg shadow-lg w-56 z-50 py-2">
            <div className="px-4 py-2 border-b border-slate-100 text-xs font-semibold text-slate-500">
              Cambiar Usuario de Prueba
            </div>
            {mockUsers.map((u) => (
              <div 
                key={u.id}
                onClick={() => {
                  switchUser(u.id);
                  setShowDropdown(false);
                }}
                className={`px-4 py-2 text-sm cursor-pointer hover:bg-slate-50 ${user.id === u.id ? 'bg-slate-50 text-orange-500 font-medium' : 'text-slate-700'}`}
              >
                {u.nombre} - {u.rol} ({u.division})
              </div>
            ))}
          </div>
        )}
      </div>
    </nav>
  );
}

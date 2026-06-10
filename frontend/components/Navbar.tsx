'use client';

import { useAuth } from '../src/context/AuthContext';

export default function Navbar({ title }: { title: string }) {
  const { user } = useAuth();

  // Si no hay usuario, retornamos null o algo simple para evitar errores
  if (!user) return null;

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
        <div className="flex items-center gap-3 select-none">
          <div className="w-10 h-10 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-sm">
            {user.nombre?.substring(0, 2).toUpperCase()}
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-bold text-slate-900">{user.nombre}</span>
            <div className="flex items-center text-xs font-medium text-orange-500">
              <span>Rol: {user.rol} ({user.division})</span>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}

'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '../src/context/AuthContext';

export default function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const menuItems = [
    { name: 'Accesos Directos', icon: 'ri-home-4-line', path: '/' },
    { name: 'Flujo Caudal', icon: 'ri-water-flash-line', path: '/flujo-caudal' },
    { name: 'Pozos', icon: 'ri-drop-line', path: '/pozos' },
    { name: 'Riesgo Corporativo', icon: 'ri-shield-cross-line', path: '/riesgo-corporativo' },
  ];

  return (
    <aside className="w-64 bg-slate-900 text-white h-screen flex flex-col fixed left-0 top-0">
      <div className="p-6 flex items-center justify-center">
        <img 
          src="/codelco-logo.png" 
          alt="Codelco Logo" 
          className="h-24 w-auto"
        />
      </div>
      <nav className="flex-1 px-4 py-6 flex flex-col gap-2">
        <div className="text-xs font-semibold text-slate-400 mb-2 px-2">MENÚ PRINCIPAL</div>
        {menuItems.map((item) => {
          const isActive = pathname === item.path;
          return (
            <Link key={item.path} href={item.path}>
              <div className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${isActive ? 'bg-orange-500 text-white' : 'text-slate-300 hover:bg-slate-800'}`}>
                <i className={`${item.icon} text-lg`}></i>
                <span className="font-medium">{item.name}</span>
              </div>
            </Link>
          );
        })}
        
        {user.rol === 'Administrador' && (
          <>
            <div className="text-xs font-semibold text-slate-400 mb-2 px-2 mt-8">SISTEMA</div>
            <Link href="/configuracion">
              <div className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${pathname === '/configuracion' ? 'bg-orange-500 text-white' : 'text-slate-300 hover:bg-slate-800'}`}>
                <i className="ri-settings-4-line text-lg"></i>
                <span className="font-medium">Configuración</span>
              </div>
            </Link>
          </>
        )}
        
        <div className="mt-auto pt-8">
          <button 
            onClick={logout}
            className="w-full flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-all text-left"
          >
            <i className="ri-logout-circle-line text-lg"></i>
            <span className="font-medium">Cerrar Sesión</span>
          </button>
        </div>
      </nav>
    </aside>
  );
}

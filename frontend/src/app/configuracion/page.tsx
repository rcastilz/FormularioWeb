'use client';

import { useState, useEffect } from 'react';
import Navbar from '../../../components/Navbar';
import api from '../../lib/api';
import { useAuth } from '../../context/AuthContext';

interface Fase { id: number; nombre: string; division: string; }
interface Sector { id: number; nombre: string; division: string; }
interface UsuarioDB { id: number; nombre: string; rol: string; division: string; email: string; }

export default function Configuracion() {
  const { user } = useAuth();
  
  const [fases, setFases] = useState<Fase[]>([]);
  const [newFase, setNewFase] = useState({ nombre: '', division: 'DCH' });
  
  const [sectores, setSectores] = useState<Sector[]>([]);
  const [newSector, setNewSector] = useState({ nombre: '', division: 'DCH' });

  const [usuarios, setUsuarios] = useState<UsuarioDB[]>([]);
  const [newUser, setNewUser] = useState({ nombre: '', rol: 'Visualizador', division: 'DCH', email: '' });

  useEffect(() => {
    if (user.rol === 'Administrador') {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    try {
      const [fasesRes, sectoresRes, usuariosRes] = await Promise.all([
        api.get('/fases'),
        api.get('/sectores'),
        api.get('/usuarios')
      ]);
      setFases(fasesRes.data);
      setSectores(sectoresRes.data);
      setUsuarios(usuariosRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  const handleCreateFase = async () => {
    if (!newFase.nombre.trim()) return;
    await api.post('/fases', newFase);
    setNewFase({ nombre: '', division: 'DCH' });
    fetchData();
  };

  const handleCreateSector = async () => {
    if (!newSector.nombre.trim()) return;
    await api.post('/sectores', newSector);
    setNewSector({ nombre: '', division: 'DCH' });
    fetchData();
  };

  const handleCreateUsuario = async () => {
    if (!newUser.nombre.trim() || !newUser.email.trim()) return;
    await api.post('/usuarios', newUser);
    setNewUser({ nombre: '', rol: 'Visualizador', division: 'DCH', email: '' });
    fetchData();
  };

  const groupDataByDivision = (data: any[]) => {
    return data.reduce((acc, item) => {
      const div = item.division || 'Sin División';
      if (!acc[div]) acc[div] = [];
      acc[div].push(item);
      return acc;
    }, {} as Record<string, any[]>);
  };

  if (user.rol !== 'Administrador') {
    return (
      <>
        <Navbar title="Configuración de Sistema" />
        <main className="p-8 w-full flex-1">
          <div className="bg-red-50 text-red-500 p-4 rounded-lg font-medium border border-red-200">
            Acceso Denegado. Esta sección es exclusiva para Administradores.
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <Navbar title="Configuración de Sistema" />
      <main className="p-8 w-full flex-1">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 mb-1">Configuración de Sistema</h1>
          <p className="text-slate-500">Gestión de usuarios, fases y sectores (Solo Administradores).</p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          {/* Fases Panel */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 mb-6">Añadir Fase</h2>
            <div className="flex flex-col gap-4 mb-6">
              <input 
                type="text" 
                placeholder="Nombre de la nueva Fase" 
                value={newFase.nombre}
                onChange={e => setNewFase({...newFase, nombre: e.target.value})}
                className="w-full px-4 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-orange-500"
              />
              <select 
                value={newFase.division}
                onChange={e => setNewFase({...newFase, division: e.target.value})}
                className="w-full px-4 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-orange-500 bg-white"
              >
                <option value="DCH">Chuquicamata (DCH)</option>
                <option value="DSAL">Salvador (DSAL)</option>
                <option value="DRT">Radomiro Tomic (DRT)</option>
                <option value="DET">El Teniente (DET)</option>
                <option value="DAND">Andina (DAND)</option>
                <option value="DMH">Ministro Hales (DMH)</option>
                <option value="DVE">Ventanas (DVE)</option>
                <option value="DGM">Gabriela Mistral (DGM)</option>
                <option value="CM">Casa Matriz (CM)</option>
              </select>
              <button 
                onClick={handleCreateFase}
                className="px-4 py-2 bg-white border border-slate-200 text-slate-700 text-sm font-semibold rounded-lg hover:bg-slate-50 self-start shadow-sm"
              >
                Crear Fase
              </button>
            </div>
            <div className="space-y-4">
              {Object.entries(groupDataByDivision(fases)).map(([div, items]) => (
                <div key={div}>
                  <h3 className="text-xs font-bold text-slate-700 uppercase mb-2">{div}</h3>
                  <ul className="list-disc pl-5 text-sm text-slate-500 space-y-1">
                    {items.map(fase => (
                      <li key={fase.id}>{fase.nombre}</li>
                    ))}
                  </ul>
                </div>
              ))}
              {fases.length === 0 && <p className="text-sm text-slate-500 italic">No hay fases creadas.</p>}
            </div>
          </div>

          {/* Sectores Panel */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 mb-6">Añadir Sector</h2>
            <div className="flex flex-col gap-4 mb-6">
              <input 
                type="text" 
                placeholder="Nombre del nuevo Sector" 
                value={newSector.nombre}
                onChange={e => setNewSector({...newSector, nombre: e.target.value})}
                className="w-full px-4 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-orange-500"
              />
              <select 
                value={newSector.division}
                onChange={e => setNewSector({...newSector, division: e.target.value})}
                className="w-full px-4 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-orange-500 bg-white"
              >
                <option value="DCH">Chuquicamata (DCH)</option>
                <option value="DSAL">Salvador (DSAL)</option>
                <option value="DRT">Radomiro Tomic (DRT)</option>
                <option value="DET">El Teniente (DET)</option>
                <option value="DAND">Andina (DAND)</option>
                <option value="DMH">Ministro Hales (DMH)</option>
                <option value="DVE">Ventanas (DVE)</option>
                <option value="DGM">Gabriela Mistral (DGM)</option>
                <option value="CM">Casa Matriz (CM)</option>
              </select>
              <button 
                onClick={handleCreateSector}
                className="px-4 py-2 bg-white border border-slate-200 text-slate-700 text-sm font-semibold rounded-lg hover:bg-slate-50 self-start shadow-sm"
              >
                Crear Sector
              </button>
            </div>
            <div className="space-y-4">
              {Object.entries(groupDataByDivision(sectores)).map(([div, items]) => (
                <div key={div}>
                  <h3 className="text-xs font-bold text-slate-700 uppercase mb-2">{div}</h3>
                  <ul className="list-disc pl-5 text-sm text-slate-500 space-y-1">
                    {items.map(sector => (
                      <li key={sector.id}>{sector.nombre}</li>
                    ))}
                  </ul>
                </div>
              ))}
              {sectores.length === 0 && <p className="text-sm text-slate-500 italic">No hay sectores creados.</p>}
            </div>
          </div>
        </div>

        {/* Usuarios Panel */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900 mb-6">Gestión de Usuarios</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8 items-end">
            <div className="md:col-span-1">
              <label className="block text-xs font-semibold text-slate-700 mb-2">Nombre</label>
              <input 
                type="text" 
                value={newUser.nombre}
                onChange={e => setNewUser({...newUser, nombre: e.target.value})}
                className="w-full px-4 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-orange-500"
              />
            </div>
            <div className="md:col-span-1">
              <label className="block text-xs font-semibold text-slate-700 mb-2">Correo</label>
              <input 
                type="email" 
                value={newUser.email}
                onChange={e => setNewUser({...newUser, email: e.target.value})}
                className="w-full px-4 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-orange-500"
              />
            </div>
            <div className="md:col-span-1">
              <label className="block text-xs font-semibold text-slate-700 mb-2">Rol</label>
              <select 
                value={newUser.rol}
                onChange={e => setNewUser({...newUser, rol: e.target.value})}
                className="w-full px-4 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-orange-500 bg-white"
              >
                <option value="Visualizador">Visualizador</option>
                <option value="Editor">Editor</option>
                <option value="Administrador">Administrador</option>
              </select>
            </div>
            <div className="md:col-span-1">
              <label className="block text-xs font-semibold text-slate-700 mb-2">División</label>
              <select 
                value={newUser.division}
                onChange={e => setNewUser({...newUser, division: e.target.value})}
                className="w-full px-4 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-orange-500 bg-white"
              >
                <option value="DCH">Chuquicamata (DCH)</option>
                <option value="DSAL">Salvador (DSAL)</option>
                <option value="DRT">Radomiro Tomic (DRT)</option>
                <option value="DET">El Teniente (DET)</option>
                <option value="DAND">Andina (DAND)</option>
                <option value="DMH">Ministro Hales (DMH)</option>
                <option value="DVE">Ventanas (DVE)</option>
                <option value="DGM">Gabriela Mistral (DGM)</option>
                <option value="CM">Casa Matriz (CM)</option>
              </select>
            </div>
            <div className="md:col-span-1">
              <button 
                onClick={handleCreateUsuario}
                className="w-full px-4 py-2.5 bg-orange-500 text-white text-sm font-semibold rounded-lg hover:bg-orange-600 shadow-sm"
              >
                Crear Usuario
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500 uppercase tracking-wider">
                  <th className="pb-3 font-semibold">ID</th>
                  <th className="pb-3 font-semibold">Nombre</th>
                  <th className="pb-3 font-semibold">Correo</th>
                  <th className="pb-3 font-semibold">Rol</th>
                  <th className="pb-3 font-semibold">División</th>
                </tr>
              </thead>
              <tbody className="text-sm">
                {usuarios.map((u) => (
                  <tr key={u.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50 transition-colors">
                    <td className="py-4 text-slate-500">{u.id}</td>
                    <td className="py-4 font-medium text-slate-900">{u.nombre}</td>
                    <td className="py-4 text-slate-600">{u.email || '-'}</td>
                    <td className="py-4 text-slate-600">{u.rol}</td>
                    <td className="py-4 text-slate-600">División {u.division}</td>
                  </tr>
                ))}
                {usuarios.length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-4 text-center text-slate-500 italic">No hay usuarios registrados.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </>
  );
}

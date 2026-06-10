'use client';

import { useState, useEffect, useRef } from 'react';
import Navbar from '../../../components/Navbar';
import api from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import * as XLSX from 'xlsx';

interface Fase { id: number; nombre: string; division: string; }
interface Sector { id: number; nombre: string; division: string; fase?: string; }
interface UsuarioDB { id: number; nombre: string; rol: string; division: string; email: string; }

interface Division { id: number; nombre: string; codigo: string; }
interface PozoConfig { id: number; codigo_division: string; numero_pozo: string; norte: string; este: string; collar: string; ubicacion: string; profundidad: string; profundidad_pvc: string; }
interface CatalogoSonda { id: number; codigo_division: string; sonda: string; sondaje: string; profundidad_recomendada: string; profundidad_perforada: string; metros_habilitados: string; profundidad_cassing: string; }

type TipoItem = 'Fase' | 'Sector';
type TipoCatalogo = 'División';

interface ModalItem {
  id: number;
  tipo: TipoItem;
  nombre: string;
  division: string;
  fase?: string;
}

export default function Configuracion() {
  const { user } = useAuth();
  
  const [fases, setFases] = useState<Fase[]>([]);
  const [sectores, setSectores] = useState<Sector[]>([]);
  const [usuarios, setUsuarios] = useState<UsuarioDB[]>([]);
  
  const [divisionesDB, setDivisionesDB] = useState<Division[]>([]);
  const [pozosConfig, setPozosConfig] = useState<PozoConfig[]>([]);
  const [sondasConfig, setSondasConfig] = useState<CatalogoSonda[]>([]);
  
  const [newItem, setNewItem] = useState({ tipo: 'Fase' as TipoItem, nombre: '', division: '', fase: '' });
  const [newCat, setNewCat] = useState({ tipo: 'División' as TipoCatalogo, nombre: '', codigo: '', codigo_division: '' });
  const [newUser, setNewUser] = useState({ nombre: '', rol: 'Visualizador', division: '', email: '' });
  
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isUploadingPozos, setIsUploadingPozos] = useState(false);
  const fileInputPozosRef = useRef<HTMLInputElement>(null);

  const [isUploadingSondas, setIsUploadingSondas] = useState(false);
  const fileInputSondasRef = useRef<HTMLInputElement>(null);

  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editItem, setEditItem] = useState<ModalItem | null>(null);

  useEffect(() => {
    if (user.rol === 'Administrador') {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    try {
      const [fasesRes, sectoresRes, usuariosRes, divRes, pozosRes, sondasRes] = await Promise.all([
        api.get('/fases'),
        api.get('/sectores'),
        api.get('/usuarios'),
        api.get('/divisiones'),
        api.get('/catalogo-pozos'),
        api.get('/catalogo-sondas')
      ]);
      setFases(fasesRes.data);
      setSectores(sectoresRes.data);
      setUsuarios(usuariosRes.data);
      setDivisionesDB(divRes.data);
      setPozosConfig(pozosRes.data);
      setSondasConfig(sondasRes.data);

      if (divRes.data.length > 0) {
        if (!newItem.division) setNewItem(prev => ({...prev, division: divRes.data[0].codigo}));
        if (!newCat.codigo_division) setNewCat(prev => ({...prev, codigo_division: divRes.data[0].codigo}));
        if (!newUser.division) setNewUser(prev => ({...prev, division: divRes.data[0].codigo}));
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  const handleCreateCat = async () => {
    if (!newCat.nombre.trim()) return;
    try {
      if (newCat.tipo === 'División') {
        if (!newCat.codigo.trim()) return alert('Debe ingresar el código de división');
        await api.post('/divisiones', { nombre: newCat.nombre, codigo: newCat.codigo.toUpperCase() });
      }
      setNewCat({ ...newCat, nombre: '', codigo: '' });
      fetchData();
    } catch (e) {
      console.error(e);
      alert('Error al crear catálogo. Puede que el código ya exista.');
    }
  };

  const handleDeleteCat = async (id: number, tipo: TipoCatalogo | 'Pozo' | 'Sonda') => {
    if (!confirm(`¿Está seguro de que desea eliminar este/a ${tipo}?`)) return;
    let endpoint = '';
    if (tipo === 'División') endpoint = '/divisiones';
    else if (tipo === 'Pozo') endpoint = '/catalogo-pozos';
    else if (tipo === 'Sonda') endpoint = '/catalogo-sondas';
    
    await api.delete(`${endpoint}/${id}`);
    fetchData();
  };

  const handleCreateItem = async () => {
    if (!newItem.nombre.trim() || !newItem.division) return;
    if (newItem.tipo === 'Sector' && !newItem.fase) {
      alert("Debe seleccionar una fase para el sector.");
      return;
    }
    const endpoint = newItem.tipo === 'Fase' ? '/fases' : '/sectores';
    const payload = newItem.tipo === 'Fase' 
      ? { nombre: newItem.nombre, division: newItem.division }
      : { nombre: newItem.nombre, division: newItem.division, fase: newItem.fase };

    await api.post(endpoint, payload);
    setNewItem({ ...newItem, nombre: '' }); 
    fetchData();
  };

  const handleDeleteItem = async (id: number, tipo: TipoItem) => {
    if (!confirm(`¿Está seguro de que desea eliminar este/a ${tipo}?`)) return;
    const endpoint = tipo === 'Fase' ? `/fases/${id}` : `/sectores/${id}`;
    await api.delete(endpoint);
    fetchData();
  };

  const openEditModal = (item: ModalItem) => {
    setEditItem({...item, fase: item.fase || ''});
    setEditModalOpen(true);
  };

  const saveEditItem = async () => {
    if (!editItem || !editItem.nombre.trim() || !editItem.division) return;
    if (editItem.tipo === 'Sector' && !editItem.fase) {
      alert("Debe seleccionar una fase para el sector.");
      return;
    }
    const endpoint = editItem.tipo === 'Fase' ? `/fases/${editItem.id}` : `/sectores/${editItem.id}`;
    const payload = editItem.tipo === 'Fase'
      ? { nombre: editItem.nombre, division: editItem.division }
      : { nombre: editItem.nombre, division: editItem.division, fase: editItem.fase };

    await api.patch(endpoint, payload);
    setEditModalOpen(false);
    setEditItem(null);
    fetchData();
  };

  const handleCreateUsuario = async () => {
    if (!newUser.nombre.trim() || !newUser.email.trim() || !newUser.division) return;
    await api.post('/usuarios', newUser);
    setNewUser({ nombre: '', rol: 'Visualizador', division: divisionesDB[0]?.codigo || '', email: '' });
    fetchData();
  };

  // Render variables
  const rows: { rowId: string, division: string, fase: Fase | null, sector: Sector | null }[] = [];
  const sortedFases = [...fases].sort((a,b) => a.division.localeCompare(b.division) || a.nombre.localeCompare(b.nombre));
  
  sortedFases.forEach(f => {
    const sectoresDeFase = sectores.filter(s => s.fase === f.nombre && s.division === f.division);
    if (sectoresDeFase.length === 0) {
      rows.push({ rowId: `f-${f.id}`, division: f.division, fase: f, sector: null });
    } else {
      sectoresDeFase.sort((a,b) => a.nombre.localeCompare(b.nombre)).forEach(s => {
        rows.push({ rowId: `s-${s.id}`, division: f.division, fase: f, sector: s });
      });
    }
  });

  const orphanedSectores = sectores.filter(s => !s.fase || !fases.some(f => f.nombre === s.fase && f.division === s.division));
  orphanedSectores.forEach(s => {
     rows.push({ rowId: `orph-${s.id}`, division: s.division, fase: null, sector: s });
  });

  // Catálogos Combined
  const catRows: { id: number, tipo: TipoCatalogo, codigo_div: string, nombre: string }[] = [
    ...divisionesDB.map(d => ({ id: d.id, tipo: 'División' as TipoCatalogo, codigo_div: d.codigo, nombre: d.nombre }))
  ].sort((a, b) => a.tipo.localeCompare(b.tipo) || a.codigo_div.localeCompare(b.codigo_div));

  const handleDownloadTemplate = () => {
    const ws = XLSX.utils.json_to_sheet([
      { 'Código División': 'DCH', Fase: 'Fase 1', Sector: '' },
      { 'Código División': 'DCH', Fase: 'Fase 1', Sector: 'Sector Norte' }
    ]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Plantilla");
    XLSX.writeFile(wb, "plantilla_carga_masiva.xlsx");
  };

  const handleDownloadTable = () => {
    const dataToExport = rows.map(row => ({
      'Código División': row.division,
      Fase: row.fase ? row.fase.nombre : 'No asignada',
      Sector: row.sector ? row.sector.nombre : '-'
    }));
    const ws = XLSX.utils.json_to_sheet(dataToExport);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Organizacion");
    XLSX.writeFile(wb, "estructura_organizacional.xlsx");
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const ab = evt.target?.result as ArrayBuffer;
        const wb = XLSX.read(ab, { type: 'array' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json<any>(ws);

        const processedFases = new Set<string>();

        for (const row of data) {
          const division = (row['Código División'] || row['Codigo Division'] || row['Codigo División'] || row.División || row.Division || '').toString().trim().toUpperCase();
          const faseName = (row.Fase || '').toString().trim();
          const sectorName = (row.Sector || '').toString().trim();
          
          if (!division || !faseName) continue;
          
          const faseKey = `${division}-${faseName}`.toLowerCase();
          const faseExists = fases.find(f => f.division === division && f.nombre.toLowerCase() === faseName.toLowerCase());
          
          if (!faseExists && !processedFases.has(faseKey)) {
            try {
              await api.post('/fases', { nombre: faseName, division });
              processedFases.add(faseKey);
            } catch(e) { console.error(e); }
          }

          if (sectorName) {
            const sectorExists = sectores.find(s => s.division === division && s.fase?.toLowerCase() === faseName.toLowerCase() && s.nombre.toLowerCase() === sectorName.toLowerCase());
            if (!sectorExists) {
              try {
                await api.post('/sectores', { nombre: sectorName, division, fase: faseName });
              } catch(e) { console.error(e); }
            }
          }
        }

        fetchData();
        alert('Carga masiva completada exitosamente.');
      } catch (error) {
        console.error(error);
        alert('Ocurrió un error procesando el archivo.');
      } finally {
        setIsUploading(false);
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const handleDownloadTemplatePozos = () => {
    const ws = XLSX.utils.json_to_sheet([
      { 'Código División': 'DRT', 'N° POZO': 'RTAR12340', 'NORTE': 12355.75, 'ESTE': 3724.96, 'COLLAR': 2952.46, 'UBICACIÓN': 'CHANCADOR OXIDO', 'PROFUNDIDAD': 242.5, 'PROFUNDIDAD PVC': 242.5 }
    ]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Plantilla Pozos");
    XLSX.writeFile(wb, "plantilla_pozos.xlsx");
  };

  const handleDownloadTablePozos = () => {
    const dataToExport = pozosConfig.map(row => ({
      'Código División': row.codigo_division,
      'N° POZO': row.numero_pozo,
      'NORTE': row.norte,
      'ESTE': row.este,
      'COLLAR': row.collar,
      'UBICACIÓN': row.ubicacion,
      'PROFUNDIDAD': row.profundidad,
      'PROFUNDIDAD PVC': row.profundidad_pvc
    }));
    const ws = XLSX.utils.json_to_sheet(dataToExport);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Pozos");
    XLSX.writeFile(wb, "catalogo_pozos.xlsx");
  };

  const handleFileUploadPozos = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingPozos(true);
    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const ab = evt.target?.result as ArrayBuffer;
        const wb = XLSX.read(ab, { type: 'array' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json<any>(ws);

        const pozosData = data.map(row => ({
          codigo_division: (row['Código División'] || row['Codigo Division'] || row.División || '').toString().trim().toUpperCase(),
          numero_pozo: (row['N° POZO'] || row['N° Pozo'] || row['Numero Pozo'] || row['Pozo'] || '').toString().trim(),
          norte: (row['NORTE'] || row.Norte || '').toString(),
          este: (row['ESTE'] || row.Este || '').toString(),
          collar: (row['COLLAR'] || row.Collar || '').toString(),
          ubicacion: (row['UBICACIÓN'] || row['Ubicacion'] || row.Ubicación || '').toString(),
          profundidad: (row['PROFUNDIDAD'] || row.Profundidad || '').toString(),
          profundidad_pvc: (row['PROFUNDIDAD PVC'] || row['Profundidad PVC'] || '').toString()
        })).filter(p => p.codigo_division && p.numero_pozo);

        if (pozosData.length > 0) {
          await api.post('/catalogo-pozos/bulk', pozosData);
          fetchData();
          alert('Carga masiva de pozos completada exitosamente.');
        } else {
          alert('No se encontraron registros válidos en el Excel.');
        }
      } catch (error) {
        console.error(error);
        alert('Ocurrió un error procesando el archivo de pozos.');
      } finally {
        setIsUploadingPozos(true); // reset
        if (fileInputPozosRef.current) fileInputPozosRef.current.value = '';
        setIsUploadingPozos(false);
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const handleDownloadTemplateSondas = () => {
    const ws = XLSX.utils.json_to_sheet([
      { 'Código División': 'DCH', 'SONDA': 'SONDA DTH', 'SONDAJE': 'RTDTH-12499', 'Profundidad recomendada': 250, 'Profundidad perforada': 250, 'Metros habilitados': 250, 'Profundidad Cassing': '' }
    ]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Plantilla Sondas");
    XLSX.writeFile(wb, "plantilla_sondas.xlsx");
  };

  const handleDownloadTableSondas = () => {
    const dataToExport = sondasConfig.map(row => ({
      'Código División': row.codigo_division,
      'SONDA': row.sonda,
      'SONDAJE': row.sondaje,
      'Profundidad recomendada': row.profundidad_recomendada,
      'Profundidad perforada': row.profundidad_perforada,
      'Metros habilitados': row.metros_habilitados,
      'Profundidad Cassing': row.profundidad_cassing
    }));
    const ws = XLSX.utils.json_to_sheet(dataToExport);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Sondas");
    XLSX.writeFile(wb, "catalogo_sondas.xlsx");
  };

  const handleFileUploadSondas = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingSondas(true);
    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const ab = evt.target?.result as ArrayBuffer;
        const wb = XLSX.read(ab, { type: 'array' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json<any>(ws);

        const sondasData = data.map(row => ({
          codigo_division: (row['Código División'] || row['Codigo Division'] || row.División || '').toString().trim().toUpperCase(),
          sonda: (row['SONDA'] || row.Sonda || '').toString().trim(),
          sondaje: (row['SONDAJE'] || row.Sondaje || '').toString().trim(),
          profundidad_recomendada: (row['Profundidad recomendada'] || row['Prof. recomendada'] || '').toString(),
          profundidad_perforada: (row['Profundidad perforada'] || row['Prof. perforada'] || '').toString(),
          metros_habilitados: (row['Metros habilitados'] || '').toString(),
          profundidad_cassing: (row['Profundidad Cassing'] || row['Profundidad casing'] || '').toString()
        })).filter(s => s.codigo_division && s.sondaje);

        if (sondasData.length > 0) {
          await api.post('/catalogo-sondas/bulk', sondasData);
          fetchData();
          alert('Carga masiva de sondas completada exitosamente.');
        } else {
          alert('No se encontraron registros válidos en el Excel.');
        }
      } catch (error) {
        console.error(error);
        alert('Ocurrió un error procesando el archivo de sondas.');
      } finally {
        setIsUploadingSondas(true); // reset
        if (fileInputSondasRef.current) fileInputSondasRef.current.value = '';
        setIsUploadingSondas(false);
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const fasesDisponiblesParaNuevo = fases.filter(f => f.division === newItem.division);
  const fasesDisponiblesParaEdit = editItem ? fases.filter(f => f.division === editItem.division) : [];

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
          <p className="text-slate-500">Gestión de bases de datos maestras (Solo Administradores).</p>
        </header>

        {/* Estructura Organizacional */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm mb-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
            <h2 className="text-lg font-bold text-slate-900">Estructura Organizacional (Fases y Sectores)</h2>
            <div className="flex flex-wrap gap-2">
              <button onClick={handleDownloadTemplate} className="px-4 py-2 bg-slate-100 border border-slate-200 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-200 transition-colors flex items-center gap-2">
                <i className="ri-file-download-line"></i> Plantilla Excel
              </button>
              <button onClick={() => fileInputRef.current?.click()} disabled={isUploading} className="px-4 py-2 bg-slate-100 border border-slate-200 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-200 transition-colors flex items-center gap-2 disabled:opacity-50">
                <i className="ri-upload-2-line"></i> {isUploading ? 'Cargando...' : 'Carga Masiva'}
              </button>
              <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept=".xlsx, .xls" className="hidden" />
              <button onClick={handleDownloadTable} className="px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2 shadow-sm">
                <i className="ri-file-excel-2-line"></i> Descargar Tabla
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end mb-6 bg-slate-50 p-4 rounded-xl border border-slate-100">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">Tipo</label>
              <select value={newItem.tipo} onChange={e => setNewItem({...newItem, tipo: e.target.value as TipoItem})} className="w-full px-4 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-orange-500 bg-white">
                <option value="Fase">Fase</option>
                <option value="Sector">Sector</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">División</label>
              <select value={newItem.division} onChange={e => setNewItem({...newItem, division: e.target.value, fase: ''})} className="w-full px-4 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-orange-500 bg-white">
                {divisionesDB.map(d => <option key={d.id} value={d.codigo}>{d.codigo} - {d.nombre}</option>)}
              </select>
            </div>
            
            {newItem.tipo === 'Sector' && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-2">Fase</label>
                <select value={newItem.fase} onChange={e => setNewItem({...newItem, fase: e.target.value})} className="w-full px-4 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-orange-500 bg-white">
                  <option value="">Seleccione Fase...</option>
                  {fasesDisponiblesParaNuevo.map(f => (
                    <option key={f.id} value={f.nombre}>{f.nombre}</option>
                  ))}
                </select>
              </div>
            )}

            <div className={newItem.tipo === 'Sector' ? 'md:col-span-1' : 'md:col-span-2'}>
              <label className="block text-xs font-semibold text-slate-700 mb-2">Nombre</label>
              <input type="text" value={newItem.nombre} onChange={e => setNewItem({...newItem, nombre: e.target.value})} placeholder={`Nombre de la ${newItem.tipo.toLowerCase()}`} className="w-full px-4 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-orange-500" />
            </div>
            <div>
              <button onClick={handleCreateItem} disabled={isUploading || divisionesDB.length === 0} className="w-full px-4 py-2.5 bg-orange-500 text-white text-sm font-semibold rounded-lg hover:bg-orange-600 shadow-sm disabled:opacity-50">
                Añadir
              </button>
            </div>
          </div>

          <div className="overflow-x-auto border border-slate-200 rounded-xl">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-xs text-slate-500 uppercase tracking-wider">
                  <th className="p-4 font-semibold border-b border-slate-200 w-1/4">Código División</th>
                  <th className="p-4 font-semibold border-b border-slate-200 w-2/5">Fase</th>
                  <th className="p-4 font-semibold border-b border-slate-200 w-2/5">Sector</th>
                </tr>
              </thead>
              <tbody className="text-sm">
                {rows.length === 0 ? (
                  <tr><td colSpan={3} className="p-4 text-center text-slate-500">No hay registros.</td></tr>
                ) : (
                  rows.map(row => (
                    <tr key={row.rowId} className="border-b border-slate-100 last:border-0 hover:bg-slate-50 transition-colors">
                      <td className="p-4 text-slate-900 font-medium">{row.division}</td>
                      <td className="p-4 text-slate-600">
                        {row.fase ? (
                          <div className="flex items-center justify-between group">
                            <span>{row.fase.nombre}</span>
                            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button onClick={() => openEditModal({ ...row.fase!, tipo: 'Fase' })} className="p-1 text-slate-400 hover:text-orange-500" title="Editar Fase"><i className="ri-pencil-line"></i></button>
                              <button onClick={() => handleDeleteItem(row.fase!.id, 'Fase')} className="p-1 text-slate-400 hover:text-red-500" title="Eliminar Fase"><i className="ri-delete-bin-line"></i></button>
                            </div>
                          </div>
                        ) : (
                          <span className="text-red-400 italic">No asignada</span>
                        )}
                      </td>
                      <td className="p-4 text-slate-600">
                        {row.sector ? (
                          <div className="flex items-center justify-between group">
                            <span>{row.sector.nombre}</span>
                            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button onClick={() => openEditModal({ ...row.sector!, tipo: 'Sector' })} className="p-1 text-slate-400 hover:text-orange-500" title="Editar Sector"><i className="ri-pencil-line"></i></button>
                              <button onClick={() => handleDeleteItem(row.sector!.id, 'Sector')} className="p-1 text-slate-400 hover:text-red-500" title="Eliminar Sector"><i className="ri-delete-bin-line"></i></button>
                            </div>
                          </div>
                        ) : (
                          <span className="text-slate-400 italic">-</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Catálogo Maestro de Pozos */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm mb-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
            <h2 className="text-lg font-bold text-slate-900">Catálogo Maestro de Pozos</h2>
            <div className="flex flex-wrap gap-2">
              <button onClick={handleDownloadTemplatePozos} className="px-4 py-2 bg-slate-100 border border-slate-200 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-200 transition-colors flex items-center gap-2">
                <i className="ri-file-download-line"></i> Plantilla Excel
              </button>
              <button onClick={() => fileInputPozosRef.current?.click()} disabled={isUploadingPozos} className="px-4 py-2 bg-slate-100 border border-slate-200 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-200 transition-colors flex items-center gap-2 disabled:opacity-50">
                <i className="ri-upload-2-line"></i> {isUploadingPozos ? 'Cargando...' : 'Carga Masiva'}
              </button>
              <input type="file" ref={fileInputPozosRef} onChange={handleFileUploadPozos} accept=".xlsx, .xls" className="hidden" />
              <button onClick={handleDownloadTablePozos} className="px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2 shadow-sm">
                <i className="ri-file-excel-2-line"></i> Descargar Tabla
              </button>
            </div>
          </div>

          <div className="overflow-x-auto border border-slate-200 rounded-xl max-h-[500px] overflow-y-auto">
            <table className="w-full text-left border-collapse min-w-max text-xs">
              <thead className="sticky top-0 bg-slate-50 z-10">
                <tr className="text-slate-500 uppercase tracking-wider">
                  <th className="p-3 font-semibold border-b border-slate-200">División</th>
                  <th className="p-3 font-semibold border-b border-slate-200">N° Pozo</th>
                  <th className="p-3 font-semibold border-b border-slate-200">Norte</th>
                  <th className="p-3 font-semibold border-b border-slate-200">Este</th>
                  <th className="p-3 font-semibold border-b border-slate-200">Collar</th>
                  <th className="p-3 font-semibold border-b border-slate-200">Ubicación</th>
                  <th className="p-3 font-semibold border-b border-slate-200">Profundidad</th>
                  <th className="p-3 font-semibold border-b border-slate-200">Prof. PVC</th>
                  <th className="p-3 font-semibold border-b border-slate-200 text-center w-12">Acción</th>
                </tr>
              </thead>
              <tbody className="text-sm">
                {pozosConfig.length === 0 ? (
                  <tr><td colSpan={9} className="p-4 text-center text-slate-500">No hay pozos registrados.</td></tr>
                ) : (
                  pozosConfig.map(row => (
                    <tr key={row.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors text-slate-700">
                      <td className="p-3 font-bold">{row.codigo_division}</td>
                      <td className="p-3">{row.numero_pozo}</td>
                      <td className="p-3">{row.norte}</td>
                      <td className="p-3">{row.este}</td>
                      <td className="p-3">{row.collar}</td>
                      <td className="p-3 truncate max-w-[150px]" title={row.ubicacion}>{row.ubicacion}</td>
                      <td className="p-3">{row.profundidad}</td>
                      <td className="p-3">{row.profundidad_pvc}</td>
                      <td className="p-3 text-center">
                        <button onClick={() => handleDeleteCat(row.id, 'Pozo')} className="p-1 text-slate-400 hover:text-red-500"><i className="ri-delete-bin-line"></i></button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Catálogo Maestro de Sondas */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm mb-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
            <h2 className="text-lg font-bold text-slate-900">Catálogo Maestro de Sondas</h2>
            <div className="flex flex-wrap gap-2">
              <button onClick={handleDownloadTemplateSondas} className="px-4 py-2 bg-slate-100 border border-slate-200 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-200 transition-colors flex items-center gap-2">
                <i className="ri-file-download-line"></i> Plantilla Excel
              </button>
              <button onClick={() => fileInputSondasRef.current?.click()} disabled={isUploadingSondas} className="px-4 py-2 bg-slate-100 border border-slate-200 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-200 transition-colors flex items-center gap-2 disabled:opacity-50">
                <i className="ri-upload-2-line"></i> {isUploadingSondas ? 'Cargando...' : 'Carga Masiva'}
              </button>
              <input type="file" ref={fileInputSondasRef} onChange={handleFileUploadSondas} accept=".xlsx, .xls" className="hidden" />
              <button onClick={handleDownloadTableSondas} className="px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2 shadow-sm">
                <i className="ri-file-excel-2-line"></i> Descargar Tabla
              </button>
            </div>
          </div>

          <div className="overflow-x-auto border border-slate-200 rounded-xl max-h-[500px] overflow-y-auto">
            <table className="w-full text-left border-collapse min-w-max text-xs">
              <thead className="sticky top-0 bg-slate-50 z-10">
                <tr className="text-slate-500 uppercase tracking-wider">
                  <th className="p-3 font-semibold border-b border-slate-200">División</th>
                  <th className="p-3 font-semibold border-b border-slate-200">Sonda</th>
                  <th className="p-3 font-semibold border-b border-slate-200">Sondaje</th>
                  <th className="p-3 font-semibold border-b border-slate-200">Prof. Recomendada</th>
                  <th className="p-3 font-semibold border-b border-slate-200">Prof. Perforada</th>
                  <th className="p-3 font-semibold border-b border-slate-200">Mts. Habilitados</th>
                  <th className="p-3 font-semibold border-b border-slate-200">Prof. Cassing</th>
                  <th className="p-3 font-semibold border-b border-slate-200 text-center w-12">Acción</th>
                </tr>
              </thead>
              <tbody className="text-sm">
                {sondasConfig.length === 0 ? (
                  <tr><td colSpan={8} className="p-4 text-center text-slate-500">No hay sondas registradas.</td></tr>
                ) : (
                  sondasConfig.map(row => (
                    <tr key={row.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors text-slate-700">
                      <td className="p-3 font-bold">{row.codigo_division}</td>
                      <td className="p-3">{row.sonda}</td>
                      <td className="p-3">{row.sondaje}</td>
                      <td className="p-3">{row.profundidad_recomendada}</td>
                      <td className="p-3">{row.profundidad_perforada}</td>
                      <td className="p-3">{row.metros_habilitados}</td>
                      <td className="p-3">{row.profundidad_cassing}</td>
                      <td className="p-3 text-center">
                        <button onClick={() => handleDeleteCat(row.id, 'Sonda')} className="p-1 text-slate-400 hover:text-red-500"><i className="ri-delete-bin-line"></i></button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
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
                {divisionesDB.map(d => <option key={d.id} value={d.codigo}>{d.codigo} - {d.nombre}</option>)}
              </select>
            </div>
            <div className="md:col-span-1">
              <button 
                onClick={handleCreateUsuario}
                disabled={divisionesDB.length === 0}
                className="w-full px-4 py-2.5 bg-orange-500 text-white text-sm font-semibold rounded-lg hover:bg-orange-600 shadow-sm disabled:opacity-50"
              >
                Crear Usuario
              </button>
            </div>
          </div>

          <div className="overflow-x-auto border border-slate-200 rounded-xl">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-xs text-slate-500 uppercase tracking-wider">
                  <th className="p-4 font-semibold border-b border-slate-200">ID</th>
                  <th className="p-4 font-semibold border-b border-slate-200">Nombre</th>
                  <th className="p-4 font-semibold border-b border-slate-200">Correo</th>
                  <th className="p-4 font-semibold border-b border-slate-200">Rol</th>
                  <th className="p-4 font-semibold border-b border-slate-200">División</th>
                </tr>
              </thead>
              <tbody className="text-sm">
                {usuarios.map((u) => (
                  <tr key={u.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50 transition-colors">
                    <td className="p-4 text-slate-500">{u.id}</td>
                    <td className="p-4 font-medium text-slate-900">{u.nombre}</td>
                    <td className="p-4 text-slate-600">{u.email || '-'}</td>
                    <td className="p-4 text-slate-600">{u.rol}</td>
                    <td className="p-4 text-slate-600">División {u.division}</td>
                  </tr>
                ))}
                {usuarios.length === 0 && (
                  <tr>
                    <td colSpan={5} className="p-4 text-center text-slate-500 italic">No hay usuarios registrados.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* Edit Modal */}
      {editModalOpen && editItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h2 className="text-xl font-bold text-slate-800">Editar {editItem.tipo}</h2>
              <button onClick={() => setEditModalOpen(false)} className="text-slate-400 hover:text-slate-600"><i className="ri-close-line text-2xl"></i></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-2">División</label>
                <select value={editItem.division} onChange={e => setEditItem({...editItem, division: e.target.value, fase: ''})} className="w-full px-4 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-orange-500 bg-white">
                  {divisionesDB.map(d => <option key={d.id} value={d.codigo}>{d.codigo} - {d.nombre}</option>)}
                </select>
              </div>

              {editItem.tipo === 'Sector' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-2">Fase</label>
                  <select value={editItem.fase} onChange={e => setEditItem({...editItem, fase: e.target.value})} className="w-full px-4 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-orange-500 bg-white">
                    <option value="">Seleccione Fase...</option>
                    {fasesDisponiblesParaEdit.map(f => (
                      <option key={f.id} value={f.nombre}>{f.nombre}</option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-2">Nombre</label>
                <input type="text" value={editItem.nombre} onChange={e => setEditItem({...editItem, nombre: e.target.value})} className="w-full px-4 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-orange-500" />
              </div>
            </div>
            <div className="p-6 border-t border-slate-100 flex justify-end gap-3">
              <button onClick={() => setEditModalOpen(false)} className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg font-medium hover:bg-slate-200">Cancelar</button>
              <button onClick={saveEditItem} className="px-4 py-2 bg-orange-500 text-white rounded-lg font-medium hover:bg-orange-600 shadow-sm">Guardar Cambios</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

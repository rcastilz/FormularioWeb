'use client';

import Navbar from "../../../components/Navbar";
import { useEffect, useState } from "react";
import api from "../../lib/api";
import { useAuth } from "../../context/AuthContext";
import { formatNumberString } from "../../utils/formatters";

export default function PozosPage() {
  const { user } = useAuth();
  const [data, setData] = useState<any[]>([]);
  const [catalogo, setCatalogo] = useState<any[]>([]);
  const [divisionesDB, setDivisionesDB] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedRecord, setSelectedRecord] = useState<any | null>(null);
  const [editingRecord, setEditingRecord] = useState<any | null>(null);
  const [creating, setCreating] = useState(false);

  const [filterFecha, setFilterFecha] = useState('');
  const [filterPeriodo, setFilterPeriodo] = useState('');
  const [filterDivision, setFilterDivision] = useState('');

  const formatDatetime = (d: Date) => {
    const pad = (n: number) => n.toString().padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };

  const initialFormState = {
    numero_pozo: '',
    division: user.rol === 'Editor' ? user.division : '',
    periodo: '',
    fecha: formatDatetime(new Date()),
    nivel: '',
    nivel_freat: ''
  };

  const [formData, setFormData] = useState<any>(initialFormState);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchData();
    fetchCatalogo();
    api.get('/divisiones').then(res => setDivisionesDB(res.data)).catch(console.error);
  }, []);

  const fetchData = () => {
    setLoading(true);
    const query = (user.rol !== 'Administrador' && user.division !== 'CM')
      ? `?division=${user.division}`
      : '';
    api.get(`/pozos${query}`)
      .then(res => setData(res.data))
      .catch(err => console.error("Error al cargar datos", err))
      .finally(() => setLoading(false));
  };

  const fetchCatalogo = () => {
    api.get('/catalogo-pozos')
      .then(res => setCatalogo(res.data))
      .catch(err => console.error("Error al cargar catalogo", err));
  };

  const handleDelete = async (id: string) => {
    if (confirm('¿Está seguro de que desea eliminar este registro?')) {
      try {
        await api.delete(`/pozos/${id}`);
        setData(prev => prev.filter(item => item.id !== id));
      } catch (error) {
        console.error("Error al eliminar", error);
        alert("Error al eliminar el registro.");
      }
    }
  };

  const startEdit = (row: any) => {
    setEditingRecord(row);
    setFormData({
      numero_pozo: row.numero_pozo || '',
      division: row.division || '',
      periodo: row.periodo || '',
      fecha: row.fecha ? formatDatetime(new Date(row.fecha)) : '',
      nivel: row.nivel || '',
      nivel_freat: row.nivel_freat || ''
    });
  };

  const startCreate = () => {
    setCreating(true);
    setFormData(initialFormState);
  };

  const handleFormChange = (e: any) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...formData };

      if (creating) {
        const res = await api.post('/pozos', payload);
        setData(prev => [...prev, res.data]);
        setCreating(false);
      } else if (editingRecord) {
        await api.patch(`/pozos/${editingRecord.id}`, payload);
        setData(prev => prev.map(item => item.id === editingRecord.id ? { ...item, ...payload } : item));
        setEditingRecord(null);
      }
    } catch (err) {
      console.error(err);
      alert("Error al guardar el registro.");
    } finally {
      setSaving(false);
    }
  };

  const currentPozoInfo = catalogo.find(p => p.numero_pozo === formData.numero_pozo) || null;

  const filteredData = data.filter(row => {
    const rowFecha = row.fecha ? new Date(row.fecha).toISOString().split('T')[0] : '';
    const matchFecha = filterFecha ? rowFecha === filterFecha : true;
    const matchPeriodo = filterPeriodo ? (row.periodo || '').toLowerCase().includes(filterPeriodo.toLowerCase()) : true;
    const matchDivision = filterDivision ? (row.division || '').toLowerCase().includes(filterDivision.toLowerCase()) : true;
    return matchFecha && matchPeriodo && matchDivision;
  });

  const exportCSV = () => {
    if (filteredData.length === 0) return;
    const headers = Object.keys(filteredData[0]).filter(k => k !== 'id');
    const csvContent = [
      headers.join(';'),
      ...filteredData.map(row => headers.map(header => {
        let val = row[header];
        if (['nivel', 'nivel_freat'].includes(header)) val = formatNumberString(val, true);
        return `"${(val || '').toString().replace(/"/g, '""')}"`;
      }).join(';'))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "historial_pozos.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <>
      <Navbar title="Pozos" />
      <main className="p-8 flex-1 w-full overflow-hidden flex flex-col">
        <header className="mb-6 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Historial: Pozos</h1>
            <p className="text-slate-400 text-sm mt-1">Gestión y estado de la red de pozos.</p>
          </div>
          <div className="flex gap-2">
            <button onClick={exportCSV} className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-2 shadow-sm">
              <i className="ri-file-excel-2-line"></i>
              Exportar CSV
            </button>
            {user.rol !== 'Visualizador' && (
              <button onClick={startCreate} className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-2 shadow-sm">
                <i className="ri-add-line"></i>
                Nuevo Registro
              </button>
            )}
          </div>
        </header>

        {/* Filters */}
        <div className="mb-6 flex gap-4 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex-1">
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Filtrar por Fecha</label>
            <input type="date" value={filterFecha} onChange={e => setFilterFecha(e.target.value)} className="w-full p-2 border border-slate-200 rounded text-sm text-slate-700 outline-none focus:border-orange-500" />
          </div>
          <div className="flex-1">
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Filtrar por Periodo</label>
            <input type="text" placeholder="Ej. abril-2026" value={filterPeriodo} onChange={e => setFilterPeriodo(e.target.value)} className="w-full p-2 border border-slate-200 rounded text-sm text-slate-700 outline-none focus:border-orange-500" />
          </div>
          <div className="flex-1">
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Filtrar por División</label>
            <select value={filterDivision} onChange={e => setFilterDivision(e.target.value)} className="w-full p-2 border border-slate-200 rounded text-sm bg-white text-slate-700 outline-none focus:border-orange-500">
              <option value="">Todas</option>
              {divisionesDB.map(d => <option key={d.id} value={d.codigo}>{d.codigo}</option>)}
            </select>
          </div>
          <div className="flex items-end">
            <button onClick={() => { setFilterFecha(''); setFilterPeriodo(''); setFilterDivision(''); }} className="p-2 border border-slate-200 text-slate-500 rounded text-sm hover:bg-slate-50 font-medium">Limpiar</button>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm flex-1 flex flex-col">
          {loading ? (
            <div className="p-8 text-center text-slate-500">Cargando datos...</div>
          ) : (
            <div className="overflow-x-auto flex-1">
              <table className="w-full text-center border-collapse min-w-max text-[10px] 2xl:text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 uppercase tracking-wider font-bold">
                    <th className="p-3 border-b border-r border-slate-200 text-left pl-4">División</th>
                    <th className="p-3 border-b border-r border-slate-200 text-left">Periodo</th>
                    <th className="p-3 border-b border-r border-slate-200">N° Pozo</th>
                    <th className="p-3 border-b border-r border-slate-200">Fecha</th>
                    <th className="p-3 border-b border-r border-slate-200">Nivel</th>
                    <th className="p-3 border-b border-r border-slate-200">Nivel Freat</th>
                    <th className="p-3 border-b border-slate-200">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredData.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-slate-500">No hay registros disponibles que coincidan con el filtro.</td>
                    </tr>
                  ) : (
                    filteredData.map(row => (
                      <tr key={row.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors text-slate-600 font-medium whitespace-nowrap">
                        <td className="p-3 text-left pl-4 border-r border-slate-100">{row.division}</td>
                        <td className="p-3 text-left border-r border-slate-100">{row.periodo}</td>
                        <td className="p-3 font-bold text-slate-900 border-r border-slate-100">{row.numero_pozo}</td>
                        <td className="p-3 border-r border-slate-100">{row.fecha ? new Date(row.fecha).toLocaleString() : ''}</td>
                        <td className="p-3 border-r border-slate-100">{formatNumberString(row.nivel, true)}</td>
                        <td className="p-3 border-r border-slate-100">{formatNumberString(row.nivel_freat, true)}</td>

                        <td className="p-3 whitespace-nowrap flex items-center justify-center gap-1.5">
                          <button onClick={() => setSelectedRecord(row)} className="w-6 h-6 flex items-center justify-center rounded border border-slate-300 text-slate-500 hover:text-slate-700 hover:bg-slate-100 transition-colors" title="Ver Detalles">
                            <i className="ri-eye-line text-xs"></i>
                          </button>
                          {user.rol !== 'Visualizador' && (
                            <>
                              <button onClick={() => startEdit(row)} className="w-6 h-6 flex items-center justify-center rounded border border-orange-300 text-orange-500 hover:bg-orange-50 transition-colors" title="Editar Registro">
                                <i className="ri-pencil-line text-xs"></i>
                              </button>
                              <button onClick={() => handleDelete(row.id)} className="w-6 h-6 flex items-center justify-center rounded border border-red-300 text-red-500 hover:bg-red-50 transition-colors" title="Eliminar Registro">
                                <i className="ri-delete-bin-line text-xs"></i>
                              </button>
                            </>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {/* Details Modal */}
      {selectedRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b border-slate-100 sticky top-0 bg-white">
              <h2 className="text-xl font-bold text-slate-800">Detalles: Pozo {selectedRecord.numero_pozo}</h2>
              <button onClick={() => setSelectedRecord(null)} className="text-slate-400 hover:text-slate-600">
                <i className="ri-close-line text-2xl"></i>
              </button>
            </div>

            <div className="p-6 space-y-4 text-sm">
              <div className="bg-slate-50 p-4 rounded-lg">
                <ul className="text-slate-700 space-y-2">
                  <li><b>División:</b> {selectedRecord.division}</li>
                  <li><b>Periodo:</b> {selectedRecord.periodo}</li>
                  <li><b>N° Pozo:</b> {selectedRecord.numero_pozo}</li>
                  <li><b>Fecha:</b> {new Date(selectedRecord.fecha).toLocaleString()}</li>
                  <li><b>Nivel:</b> {formatNumberString(selectedRecord.nivel, true)}</li>
                  <li><b>Nivel Freat:</b> {formatNumberString(selectedRecord.nivel_freat, true)}</li>
                </ul>
              </div>
            </div>

            <div className="p-6 border-t border-slate-100 flex justify-end">
              <button onClick={() => setSelectedRecord(null)} className="px-6 py-2 bg-slate-900 text-white rounded-lg font-medium hover:bg-slate-800">
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Form Modal (Create & Edit) */}
      {(creating || editingRecord) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-[95vw] xl:max-w-[1400px] max-h-[95vh] overflow-hidden flex flex-col">
            <div className="flex justify-between items-center p-6 border-b border-slate-100 sticky top-0 bg-white z-10 shrink-0">
              <h2 className="text-xl font-bold text-slate-800">
                {creating ? 'Nuevo Registro: Pozos' : `Editar Registro #${editingRecord.id}`}
              </h2>
              <button onClick={() => { setCreating(false); setEditingRecord(null); }} className="text-slate-400 hover:text-slate-600">
                <i className="ri-close-line text-2xl"></i>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">

                {/* Columna Izquierda: Formulario */}
                <form onSubmit={handleSubmit} className="lg:col-span-5 space-y-8 text-sm flex flex-col justify-between h-full">
                  <div>
                    <section>
                      <h2 className="text-base font-bold text-orange-500 mb-5 border-b border-orange-400 pb-2">1- Información General</h2>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5">
                        <div>
                          <label className="block text-xs font-medium text-slate-700 mb-1.5">División</label>
                          <select
                            name="division"
                            value={formData.division}
                            onChange={handleFormChange}
                            required
                            disabled={user.rol === 'Editor'}
                            className="w-full px-4 py-2.5 rounded-full bg-white border border-slate-200 text-sm outline-none text-slate-700 focus:ring-1 focus:ring-orange-500 disabled:bg-slate-100 disabled:text-slate-500"
                          >
                            <option value="">Seleccione División...</option>
                            {divisionesDB.map(d => <option key={d.id} value={d.codigo}>{d.codigo} - {d.nombre}</option>)}
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-slate-700 mb-1.5">Número Pozo</label>
                          <select
                            name="numero_pozo"
                            value={formData.numero_pozo}
                            onChange={handleFormChange}
                            required
                            className="w-full px-4 py-2.5 rounded-full bg-white border border-slate-200 text-sm outline-none text-slate-700 focus:ring-1 focus:ring-orange-500 appearance-none"
                          >
                            <option value="" disabled>Seleccione el pozo</option>
                            {catalogo.filter(p => p.codigo_division === formData.division).map(p => (
                              <option key={p.id} value={p.numero_pozo}>{p.numero_pozo}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-slate-700 mb-1.5">Periodo</label>
                          <input type="text" name="periodo" value={formData.periodo} onChange={handleFormChange} required placeholder="Ej. abril-2026" className="w-full px-4 py-2.5 rounded-full bg-white border border-slate-200 text-sm outline-none text-slate-700 focus:ring-1 focus:ring-orange-500" />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-slate-700 mb-1.5">Fecha</label>
                          <input type="datetime-local" name="fecha" value={formData.fecha} onChange={handleFormChange} required className="w-full px-4 py-2.5 rounded-full bg-white border border-slate-200 text-sm outline-none text-slate-700 focus:ring-1 focus:ring-orange-500" />
                        </div>
                      </div>
                    </section>

                    {/* Box with Static Info */}
                    {currentPozoInfo && (
                      <section className="mt-8">
                        <h2 className="text-base font-bold text-orange-500 mb-5 border-b border-orange-400 pb-2">Datos del Pozo</h2>
                        <div className="bg-slate-50 border border-slate-200 rounded-lg overflow-hidden">
                          <table className="w-full text-center text-[11px] xl:text-xs">
                            <tbody>
                              <tr className="bg-slate-200 text-slate-700">
                                <td className="font-bold p-2 border-r border-b border-slate-300 w-1/4">N° POZO</td>
                                <td className="font-bold p-2 border-r border-b border-slate-300 w-1/4">NORTE</td>
                                <td className="font-bold p-2 border-r border-b border-slate-300 w-1/4">ESTE</td>
                                <td className="font-bold p-2 border-b border-slate-300 w-1/4">COLLAR</td>
                              </tr>
                              <tr className="text-slate-600">
                                <td className="font-bold p-2 border-r border-b border-slate-200 text-orange-600 text-sm" rowSpan={3}>{currentPozoInfo.numero_pozo}</td>
                                <td className="p-2 border-r border-b border-slate-200">{formatNumberString(currentPozoInfo.norte, true)}</td>
                                <td className="p-2 border-r border-b border-slate-200">{formatNumberString(currentPozoInfo.este, true)}</td>
                                <td className="p-2 border-b border-slate-200">{formatNumberString(currentPozoInfo.collar, true)}</td>
                              </tr>
                              <tr className="bg-slate-200 text-slate-700">
                                <td className="font-bold p-2 border-r border-b border-slate-300">UBICACIÓN</td>
                                <td className="font-bold p-2 border-r border-b border-slate-300">PROFUNDIDAD</td>
                                <td className="font-bold p-2 border-b border-slate-300">PROFUNDIDAD PVC</td>
                              </tr>
                              <tr className="text-slate-600">
                                <td className="p-2 border-r border-slate-200">{currentPozoInfo.ubicacion}</td>
                                <td className="p-2 border-r border-slate-200">{formatNumberString(currentPozoInfo.profundidad, true)}</td>
                                <td className="p-2 border-slate-200">{formatNumberString(currentPozoInfo.profundidad_pvc, true)}</td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      </section>
                    )}

                    {/* Mediciones */}
                    <section className="mt-8">
                      <h2 className="text-base font-bold text-orange-500 mb-5 border-b border-orange-400 pb-2">2- Mediciones</h2>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5">
                        <div>
                          <label className="block text-xs font-medium text-slate-700 mb-1.5">Nivel</label>
                          <input type="text" name="nivel" value={formData.nivel} onChange={handleFormChange} required placeholder="level" className="w-full px-4 py-2.5 rounded-full bg-white border border-slate-200 text-sm outline-none text-slate-700 focus:ring-1 focus:ring-orange-500" />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-slate-700 mb-1.5">Nivel Freat</label>
                          <input type="text" name="nivel_freat" value={formData.nivel_freat} onChange={handleFormChange} required placeholder="freat_level" className="w-full px-4 py-2.5 rounded-full bg-white border border-slate-200 text-sm outline-none text-slate-700 focus:ring-1 focus:ring-orange-500" />
                        </div>
                      </div>
                    </section>
                  </div>

                  <div className="pt-6 flex justify-end gap-3 border-t border-slate-100 mt-8">
                    <button type="button" onClick={() => { setCreating(false); setEditingRecord(null); }} className="px-6 py-2 bg-slate-100 text-slate-700 rounded-full font-medium hover:bg-slate-200">
                      Cancelar
                    </button>
                    <button type="submit" disabled={saving} className="px-6 py-2 bg-orange-500 text-white rounded-full font-medium hover:bg-orange-600 disabled:opacity-50">
                      {saving ? 'Guardando...' : (creating ? 'Guardar Registro' : 'Actualizar Registro')}
                    </button>
                  </div>
                </form>

                {/* Columna Derecha: Imagen del Pozo */}
                <div className="hidden lg:flex lg:col-span-7 flex-col relative border-l border-orange-200 pl-12 min-h-[600px]">
                  <div className="mb-4">
                    <h3 className="text-base font-bold text-slate-900 uppercase">DISEÑO DE POZO CONTROL ABIERTO EN MINA</h3>
                    <p className="text-base font-bold text-orange-500">{formData.numero_pozo || 'SELECCIONE POZO'}</p>
                  </div>
                  <div className="relative flex-1 w-full bg-white flex items-center justify-center overflow-hidden pt-4">
                    {currentPozoInfo ? (
                      <div className="relative w-full h-full flex justify-center transform scale-[1.1] xl:scale-[1.25] 2xl:scale-[1.4] origin-top -translate-y-[35%] translate-x-[5%]">
                        <img src="/pozo_schema.png" alt="Diseño de Pozo" className="w-auto h-full max-h-[800px] object-contain" />

                        {/* Profundidad PVC */}
                        <div className="absolute font-bold text-[9px] text-slate-800 bg-white/80 px-1 py-0.5 backdrop-blur-sm rounded shadow-sm" style={{ top: '48.5%', left: '38%' }}>
                          {formatNumberString(parseFloat(currentPozoInfo.profundidad_pvc?.toString().replace(',', '.') || '0'), true)}
                        </div>

                        {/* Profundidad - PVC */}
                        <div className="absolute font-bold text-[9px] text-slate-800 bg-white/80 px-1 py-0.5 backdrop-blur-sm rounded shadow-sm" style={{ top: '60.5%', left: '38%' }}>
                          {formatNumberString(parseFloat(currentPozoInfo.profundidad?.toString().replace(',', '.') || '0') - parseFloat(currentPozoInfo.profundidad_pvc?.toString().replace(',', '.') || '0'), true)}
                        </div>

                        {/* Profundidad Total */}
                        <div className="absolute font-bold text-[9px] text-slate-800 bg-white/80 px-1 py-0.5 backdrop-blur-sm rounded shadow-sm" style={{ bottom: '20.5%', left: '38%' }}>
                          {formatNumberString(parseFloat(currentPozoInfo.profundidad?.toString().replace(',', '.') || '0'), true)}
                        </div>
                      </div>
                    ) : (
                      <div className="text-center text-slate-400 flex flex-col items-center">
                        <i className="ri-image-line text-7xl mb-4 block"></i>
                        <p className="text-lg">Seleccione un pozo para visualizar el esquema a gran escala.</p>
                      </div>
                    )}
                  </div>
                </div>

              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

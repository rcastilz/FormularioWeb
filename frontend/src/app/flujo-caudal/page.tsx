'use client';

import Navbar from "../../../components/Navbar";
import { useEffect, useState } from "react";
import api from "../../lib/api";
import { useAuth } from "../../context/AuthContext";
import { formatNumberString } from "../../utils/formatters";

export default function FlujoCaudalPage() {
  const { user } = useAuth();
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [divisionesDB, setDivisionesDB] = useState<any[]>([]);
  const [sondasDB, setSondasDB] = useState<any[]>([]);
  
  const [selectedRecord, setSelectedRecord] = useState<any | null>(null);
  const [editingRecord, setEditingRecord] = useState<any | null>(null);
  const [creating, setCreating] = useState(false);
  
  const [filterFecha, setFilterFecha] = useState('');
  const [filterPeriodo, setFilterPeriodo] = useState('');
  const [filterDivision, setFilterDivision] = useState('');

  const initialFormState = {
    division: user.rol === 'Editor' ? user.division : '',
    fecha: new Date().toISOString().split('T')[0],
    periodo: '',
    sonda: '',
    litros: '',
    tiempo_minutos: '',
    medicion_l_min: '',
    dias: '',
    volumen_total_m3: '',
    acumulado_total_m3: ''
  };

  const [formData, setFormData] = useState<any>(initialFormState);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchData();
    api.get('/divisiones').then(res => setDivisionesDB(res.data)).catch(console.error);
    api.get('/catalogo-sondas').then(res => setSondasDB(res.data)).catch(console.error);
  }, []);

  const fetchData = () => {
    setLoading(true);
    const query = (user.rol !== 'Administrador' && user.division !== 'CM') 
      ? `?division=${user.division}` 
      : '';
    api.get(`/flujo-caudal${query}`)
      .then(res => setData(res.data))
      .catch(err => console.error("Error al cargar datos", err))
      .finally(() => setLoading(false));
  };

  const handleDelete = async (id: string) => {
    if (confirm('¿Está seguro de que desea eliminar este registro?')) {
      try {
        await api.delete(`/flujo-caudal/${id}`);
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
      division: row.division || '',
      fecha: row.fecha ? new Date(row.fecha).toISOString().split('T')[0] : '',
      periodo: row.periodo || '',
      sonda: row.sonda || '',
      litros: row.litros || '',
      tiempo_minutos: row.tiempo_minutos || '',
      medicion_l_min: row.medicion_l_min || '',
      dias: row.dias || '',
      volumen_total_m3: row.volumen_total_m3 || '',
      acumulado_total_m3: row.acumulado_total_m3 || ''
    });
  };

  const startCreate = () => {
    setCreating(true);
    setFormData(initialFormState);
  };

  const handleFormChange = (e: any) => {
    const { name, value } = e.target;
    let newFormData = { ...formData, [name]: value };

    // Auto-calculations
    if (['litros', 'tiempo_minutos'].includes(name)) {
        const l = parseFloat(newFormData.litros) || 0;
        const t = parseFloat(newFormData.tiempo_minutos) || 0;
        if (t > 0) {
            const m = l / t;
            newFormData.medicion_l_min = parseFloat(m.toFixed(2));
            const d = parseFloat(newFormData.dias) || 0;
            newFormData.volumen_total_m3 = parseFloat(((m * 60 * 24 * d) / 1000).toFixed(2));
        } else {
            newFormData.medicion_l_min = '';
            newFormData.volumen_total_m3 = '';
        }
    } else if (['medicion_l_min', 'dias'].includes(name)) {
        const m = parseFloat(newFormData.medicion_l_min) || 0;
        const d = parseFloat(newFormData.dias) || 0;
        newFormData.volumen_total_m3 = parseFloat(((m * 60 * 24 * d) / 1000).toFixed(2));
    }
    
    setFormData(newFormData);
  };

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...formData,
        litros: parseFloat(formData.litros) || 0,
        tiempo_minutos: parseFloat(formData.tiempo_minutos) || 0,
        medicion_l_min: parseFloat(formData.medicion_l_min) || 0,
        dias: parseFloat(formData.dias) || 0,
        volumen_total_m3: parseFloat(formData.volumen_total_m3) || 0,
        acumulado_total_m3: parseFloat(formData.acumulado_total_m3) || 0
      };

      if (creating) {
        const res = await api.post('/flujo-caudal', payload);
        setData(prev => [...prev, res.data]);
        setCreating(false);
      } else if (editingRecord) {
        await api.patch(`/flujo-caudal/${editingRecord.id}`, payload);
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
        if (['litros', 'tiempo_minutos', 'medicion_l_min', 'dias', 'volumen_total_m3', 'acumulado_total_m3'].includes(header)) val = formatNumberString(val, true);
        return `"${(val || '').toString().replace(/"/g, '""')}"`;
      }).join(';'))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "historial_flujo_caudal.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <>
      <Navbar title="Flujo Caudal" />
      <main className="p-8 flex-1 w-full overflow-hidden flex flex-col">
        <header className="mb-6 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Historial: Flujo Caudal</h1>
            <p className="text-slate-400 text-sm mt-1">Gestión de lecturas y volúmenes de caudal.</p>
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

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex-1 overflow-hidden flex flex-col">
          {loading ? (
            <div className="p-8 text-center text-slate-500">Cargando datos...</div>
          ) : (
            <div className="overflow-x-auto flex-1">
              <table className="w-full text-center border-collapse min-w-max text-[10px] 2xl:text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 uppercase tracking-wider font-bold">
                    <th className="p-3 border-b border-r border-slate-200 text-left pl-4">División</th>
                    <th className="p-3 border-b border-r border-slate-200 text-left">Fecha</th>
                    <th className="p-3 border-b border-r border-slate-200 text-left">Periodo</th>
                    <th className="p-3 border-b border-r border-slate-200">Sonda</th>
                    <th className="p-3 border-b border-r border-slate-200">Litros</th>
                    <th className="p-3 border-b border-r border-slate-200">Tiempo (min)</th>
                    <th className="p-3 border-b border-r border-slate-200">Medición (l/min)</th>
                    <th className="p-3 border-b border-r border-slate-200">Días</th>
                    <th className="p-3 border-b border-r border-slate-200">Volumen Total (m³)</th>
                    <th className="p-3 border-b border-r border-slate-200">Acumulado (m³)</th>
                    <th className="p-3 border-b border-slate-200">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredData.length === 0 ? (
                    <tr>
                      <td colSpan={11} className="p-8 text-center text-slate-500">No hay registros disponibles que coincidan con el filtro.</td>
                    </tr>
                  ) : (
                    filteredData.map(row => (
                      <tr key={row.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors text-slate-600 font-medium whitespace-nowrap">
                        <td className="p-3 text-left pl-4 font-bold text-slate-900 border-r border-slate-100">{row.division}</td>
                        <td className="p-3 text-left border-r border-slate-100">{row.fecha ? new Date(row.fecha).toISOString().split('T')[0] : ''}</td>
                        <td className="p-3 text-left border-r border-slate-100">{row.periodo}</td>
                        <td className="p-3 border-r border-slate-100">{row.sonda}</td>
                        <td className="p-3 border-r border-slate-100">{formatNumberString(row.litros, true)}</td>
                        <td className="p-3 border-r border-slate-100">{formatNumberString(row.tiempo_minutos, true)}</td>
                        <td className="p-3 border-r border-slate-100 text-blue-600 font-bold">{formatNumberString(row.medicion_l_min, true)}</td>
                        <td className="p-3 border-r border-slate-100">{formatNumberString(row.dias, true)}</td>
                        <td className="p-3 border-r border-slate-100 text-orange-600 font-bold">{formatNumberString(row.volumen_total_m3, true)}</td>
                        <td className="p-3 border-r border-slate-100 text-green-600 font-bold">{formatNumberString(row.acumulado_total_m3, true)}</td>
                        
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
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b border-slate-100 sticky top-0 bg-white">
              <h2 className="text-xl font-bold text-slate-800">Detalles: Flujo Caudal #{selectedRecord.id}</h2>
              <button onClick={() => setSelectedRecord(null)} className="text-slate-400 hover:text-slate-600">
                <i className="ri-close-line text-2xl"></i>
              </button>
            </div>
            
            <div className="p-6">
              <div className="grid grid-cols-2 gap-4 text-sm bg-slate-50 p-4 rounded-lg border border-slate-100">
                <div><span className="block text-slate-500 font-medium">División</span><span className="font-bold text-slate-800">{selectedRecord.division}</span></div>
                <div><span className="block text-slate-500 font-medium">Fecha</span><span className="font-bold text-slate-800">{new Date(selectedRecord.fecha).toLocaleDateString()}</span></div>
                <div><span className="block text-slate-500 font-medium">Periodo</span><span className="font-bold text-slate-800">{selectedRecord.periodo}</span></div>
                <div><span className="block text-slate-500 font-medium">Sonda</span><span className="font-bold text-slate-800">{selectedRecord.sonda}</span></div>
                
                <div className="col-span-2 my-2 border-t border-slate-200"></div>

                <div><span className="block text-slate-500 font-medium">Litros</span><span className="font-bold text-slate-800">{formatNumberString(selectedRecord.litros, true)}</span></div>
                <div><span className="block text-slate-500 font-medium">Tiempo (minutos)</span><span className="font-bold text-slate-800">{formatNumberString(selectedRecord.tiempo_minutos, true)}</span></div>
                <div><span className="block text-slate-500 font-medium">Medición (l/min)</span><span className="font-bold text-blue-600">{formatNumberString(selectedRecord.medicion_l_min, true)}</span></div>
                <div><span className="block text-slate-500 font-medium">Días</span><span className="font-bold text-slate-800">{formatNumberString(selectedRecord.dias, true)}</span></div>

                <div className="col-span-2 my-2 border-t border-slate-200"></div>

                <div><span className="block text-slate-500 font-medium">Volumen Total (m3)</span><span className="font-bold text-orange-600">{formatNumberString(selectedRecord.volumen_total_m3, true)}</span></div>
                <div><span className="block text-slate-500 font-medium">Acumulado total (m3)</span><span className="font-bold text-green-600">{formatNumberString(selectedRecord.acumulado_total_m3, true)}</span></div>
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
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b border-slate-100 sticky top-0 bg-white">
              <h2 className="text-xl font-bold text-slate-800">
                {creating ? 'Nuevo Registro: Flujo Caudal' : `Editar Registro #${editingRecord.id}`}
              </h2>
              <button onClick={() => { setCreating(false); setEditingRecord(null); }} className="text-slate-400 hover:text-slate-600">
                <i className="ri-close-line text-2xl"></i>
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-8 space-y-8 text-sm">
              <section>
                <h2 className="text-base font-bold text-orange-500 mb-5 border-b-2 border-orange-500 pb-2">1- Información General</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">División</label>
                    <select 
                      name="division" 
                      value={formData.division} 
                      onChange={handleFormChange} 
                      required 
                      disabled={user.rol === 'Editor'}
                      className="w-full p-2.5 rounded-full border border-slate-200 text-sm outline-none bg-white text-slate-700 focus:ring-1 focus:ring-orange-500 disabled:bg-slate-100 disabled:text-slate-500" 
                    >
                      <option value="">Seleccione División...</option>
                      {divisionesDB.map(d => <option key={d.id} value={d.codigo}>{d.codigo} - {d.nombre}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">Fecha</label>
                    <input type="date" name="fecha" value={formData.fecha} onChange={handleFormChange} required className="w-full p-2.5 rounded-full border border-slate-200 text-sm outline-none text-slate-700 focus:ring-1 focus:ring-orange-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">Periodo</label>
                    <input type="text" name="periodo" value={formData.periodo} onChange={handleFormChange} required placeholder="Ej. abril-2026" className="w-full p-2.5 rounded-full border border-slate-200 text-sm outline-none text-slate-700 focus:ring-1 focus:ring-orange-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">Sondaje</label>
                    <select 
                      name="sonda" 
                      value={formData.sonda} 
                      onChange={handleFormChange} 
                      required 
                      className="w-full p-2.5 rounded-full border border-slate-200 text-sm outline-none bg-white text-slate-700 focus:ring-1 focus:ring-orange-500" 
                    >
                      <option value="">Seleccione Sondaje...</option>
                      {sondasDB.filter(s => s.codigo_division === formData.division).map(s => (
                        <option key={s.id} value={s.sondaje}>{s.sondaje} ({s.sonda})</option>
                      ))}
                    </select>
                  </div>
                </div>
              </section>

              <section>
                <h2 className="text-base font-bold text-orange-500 mb-5 border-b-2 border-orange-500 pb-2">2- Mediciones y Totales</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">Litros</label>
                    <input type="number" step="any" name="litros" value={formData.litros} onChange={handleFormChange} required className="w-full p-2.5 rounded-full border border-slate-200 text-sm outline-none text-slate-700 focus:ring-1 focus:ring-orange-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">Tiempo (minutos)</label>
                    <input type="number" step="any" name="tiempo_minutos" value={formData.tiempo_minutos} onChange={handleFormChange} required className="w-full p-2.5 rounded-full border border-slate-200 text-sm outline-none text-slate-700 focus:ring-1 focus:ring-orange-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">Medición (l/min)</label>
                    <input type="number" step="any" name="medicion_l_min" value={formData.medicion_l_min} onChange={handleFormChange} required className="w-full p-2.5 rounded-full border border-slate-200 text-sm outline-none text-blue-700 font-bold focus:ring-1 focus:ring-orange-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">Días</label>
                    <input type="number" step="any" name="dias" value={formData.dias} onChange={handleFormChange} required className="w-full p-2.5 rounded-full border border-slate-200 text-sm outline-none text-slate-700 focus:ring-1 focus:ring-orange-500" />
                  </div>

                  <div className="md:col-span-2 border-t border-slate-100 my-2"></div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">Volumen Total (m3)</label>
                    <input type="number" step="any" name="volumen_total_m3" value={formData.volumen_total_m3} onChange={handleFormChange} required className="w-full p-2.5 rounded-full border border-slate-200 text-sm outline-none text-orange-600 font-bold focus:ring-1 focus:ring-orange-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">Acumulado total (m3)</label>
                    <input type="number" step="any" name="acumulado_total_m3" value={formData.acumulado_total_m3} onChange={handleFormChange} required className="w-full p-2.5 rounded-full border border-slate-200 text-sm outline-none text-slate-700 focus:ring-1 focus:ring-orange-500" />
                  </div>
                </div>
              </section>

              <div className="pt-4 flex justify-end gap-3 border-t border-slate-100">
                <button type="button" onClick={() => { setCreating(false); setEditingRecord(null); }} className="px-6 py-2 bg-slate-100 text-slate-700 rounded-full font-medium hover:bg-slate-200">
                  Cancelar
                </button>
                <button type="submit" disabled={saving} className="px-6 py-2 bg-orange-500 text-white rounded-full font-medium hover:bg-orange-600 disabled:opacity-50">
                  {saving ? 'Guardando...' : (creating ? 'Guardar Registro' : 'Actualizar Registro')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

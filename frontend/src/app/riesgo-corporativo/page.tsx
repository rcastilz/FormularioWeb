'use client';

import Navbar from "../../../components/Navbar";
import { useEffect, useState } from "react";
import api from "../../lib/api";
import { useAuth } from "../../context/AuthContext";
import { formatNumberString } from "../../utils/formatters";

export default function RiesgoCorporativoPage() {
  const { user } = useAuth();
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRecord, setSelectedRecord] = useState<any | null>(null);

  const [filterFecha, setFilterFecha] = useState('');
  const [filterPeriodo, setFilterPeriodo] = useState('');
  const [filterDivision, setFilterDivision] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = () => {
    setLoading(true);
    const query = (user.rol !== 'Administrador' && user.division !== 'CM') 
      ? `?division=${user.division}` 
      : '';
      
    api.get(`/riesgo-corporativo${query}`)
      .then(res => setData(res.data))
      .catch(err => console.error("Error al cargar datos", err))
      .finally(() => setLoading(false));
  };

  const handleDelete = async (id: string) => {
    if (confirm('¿Está seguro de que desea eliminar este registro?')) {
      try {
        await api.delete(`/riesgo-corporativo/${id}`);
        setData(prev => prev.filter(item => item.id !== id));
      } catch (error) {
        console.error("Error al eliminar", error);
        alert("Error al eliminar el registro.");
      }
    }
  };

  const getNivelAlertaPill = (nivel: string) => {
    switch (nivel) {
      case 'Rojo': return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-50 text-red-600 font-semibold border border-red-100"><span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>Rojo</span>;
      case 'Naranja': return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-orange-50 text-orange-600 font-semibold border border-orange-100"><span className="w-1.5 h-1.5 rounded-full bg-orange-500"></span>Naranja</span>;
      case 'Amarillo': return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-yellow-50 text-yellow-600 font-semibold border border-yellow-100"><span className="w-1.5 h-1.5 rounded-full bg-yellow-500"></span>Amarillo</span>;
      case 'Verde': return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-green-50 text-green-600 font-semibold border border-green-100"><span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>Verde</span>;
      default: return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 font-semibold border border-slate-200">No Alertado</span>;
    }
  };

  const filteredData = data.filter(row => {
    const rowFecha = new Date(row.fecha).toISOString().split('T')[0];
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
        if (['vel_desplazamiento', 'tiempo_activacion', 'despl_acumulado', 'vel_real', 'coord_este', 'coord_norte', 'coord_cota', 'impacto_vol', 'impacto_alt', 'impacto_long', 'toneladas'].includes(header)) val = formatNumberString(val, true);
        return `"${(val || '').toString().replace(/"/g, '""')}"`;
      }).join(';'))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "historial_riesgos.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <>
      <Navbar title="Riesgo Corporativo" />
      <main className="p-8 flex-1 w-full overflow-hidden flex flex-col">
        <header className="mb-6 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Historial: Riesgos</h1>
            <p className="text-slate-400 text-sm mt-1">Listado de riesgos operativos y corporativos detectados.</p>
          </div>
          <div className="flex gap-2">
            <button onClick={exportCSV} className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-2 shadow-sm">
              <i className="ri-file-excel-2-line"></i>
              Exportar CSV
            </button>
            {user.rol !== 'Visualizador' && (
              <a href="/riesgo-corporativo/nuevo" className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-2 shadow-sm">
                <i className="ri-add-line"></i>
                Nuevo Registro
              </a>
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
            <input type="text" placeholder="Ej. 2026-Q1" value={filterPeriodo} onChange={e => setFilterPeriodo(e.target.value)} className="w-full p-2 border border-slate-200 rounded text-sm text-slate-700 outline-none focus:border-orange-500" />
          </div>
          <div className="flex-1">
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Filtrar por División</label>
            <input type="text" placeholder="Ej. Norte" value={filterDivision} onChange={e => setFilterDivision(e.target.value)} className="w-full p-2 border border-slate-200 rounded text-sm text-slate-700 outline-none focus:border-orange-500" />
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
                  {/* Top Level Headers */}
                  <tr className="bg-slate-50 text-slate-500 uppercase tracking-wider font-bold">
                    <th colSpan={6} className="p-3 border-b border-r border-slate-200">Información General</th>
                    <th colSpan={6} className="p-3 border-b border-r border-slate-200">Estado de Alerta</th>
                    <th colSpan={7} className="p-3 border-b border-r border-slate-200">Impacto de Inestabilidad</th>
                    <th colSpan={1} className="p-3 border-b border-slate-200">Acciones</th>
                  </tr>
                  {/* Sub Level Headers */}
                  <tr className="bg-white text-slate-400 uppercase tracking-wider font-bold border-b border-slate-200">
                    <th className="p-3 font-bold text-left pl-4">ID</th>
                    <th className="p-3 font-bold text-left">Fecha</th>
                    <th className="p-3 font-bold text-left">División</th>
                    <th className="p-3 font-bold text-left">Periodo</th>
                    <th className="p-3 font-bold text-left">Fase</th>
                    <th className="p-3 font-bold text-left border-r border-slate-200">Sector</th>
                    
                    <th className="p-3 font-bold text-left">Alertado</th>
                    <th className="p-3 font-bold">Nivel Alerta</th>
                    <th className="p-3 font-bold">Vel. Despl.</th>
                    <th className="p-3 font-bold">T. Activación</th>
                    <th className="p-3 font-bold">Despl. Acum.</th>
                    <th className="p-3 font-bold border-r border-slate-200">Vel. Real</th>

                    <th className="p-3 font-bold">Coord. E</th>
                    <th className="p-3 font-bold">Coord. N</th>
                    <th className="p-3 font-bold">Cota Real</th>
                    <th className="p-3 font-bold text-left">Ubic. Geo.</th>
                    <th className="p-3 font-bold">Volumen</th>
                    <th className="p-3 font-bold">Altura</th>
                    <th className="p-3 font-bold border-r border-slate-200">Longitud</th>

                    <th className="p-3 font-bold">Opciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredData.length === 0 ? (
                    <tr>
                      <td colSpan={20} className="p-8 text-center text-slate-500">No hay registros disponibles que coincidan con el filtro.</td>
                    </tr>
                  ) : (
                    filteredData.map(row => (
                      <tr key={row.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors text-slate-600 font-medium">
                        {/* Info General */}
                        <td className="p-3 text-left pl-4 whitespace-nowrap text-slate-900 font-bold">{row.id_registro || `RC-${row.id}`}</td>
                        <td className="p-3 text-left whitespace-nowrap">{new Date(row.fecha).toISOString().split('T')[0]}</td>
                        <td className="p-3 text-left whitespace-nowrap">{row.division}</td>
                        <td className="p-3 text-left whitespace-nowrap">{row.periodo}</td>
                        <td className="p-3 text-left whitespace-nowrap">{row.fase}</td>
                        <td className="p-3 text-left whitespace-nowrap border-r border-slate-100">{row.sector}</td>
                        
                        {/* Estado Alerta */}
                        <td className="p-3 text-left whitespace-nowrap">{row.alertado ? 'Sí' : 'No'}</td>
                        <td className="p-3 whitespace-nowrap">{getNivelAlertaPill(row.nivel_alerta)}</td>
                        <td className="p-3 whitespace-nowrap">{formatNumberString(row.vel_desplazamiento, true)}</td>
                        <td className="p-3 whitespace-nowrap">{formatNumberString(row.tiempo_activacion, true)}</td>
                        <td className="p-3 whitespace-nowrap">{formatNumberString(row.despl_acumulado, true)}</td>
                        <td className="p-3 whitespace-nowrap border-r border-slate-100">{formatNumberString(row.vel_real, true)}</td>

                        {/* Impacto */}
                        <td className="p-3 whitespace-nowrap">{formatNumberString(row.coord_este, true)}</td>
                        <td className="p-3 whitespace-nowrap">{formatNumberString(row.coord_norte, true)}</td>
                        <td className="p-3 whitespace-nowrap">{formatNumberString(row.coord_cota, true)}</td>
                        <td className="p-3 text-left whitespace-nowrap">{row.ubicacion_geo || 'Sector A-1'}</td>
                        <td className="p-3 whitespace-nowrap">{formatNumberString(row.impacto_vol, true)}</td>
                        <td className="p-3 whitespace-nowrap">{formatNumberString(row.impacto_alt, true)}</td>
                        <td className="p-3 whitespace-nowrap border-r border-slate-100">{formatNumberString(row.impacto_long, true)}</td>

                        {/* Acciones */}
                        <td className="p-3 whitespace-nowrap flex items-center justify-center gap-1.5">
                          <button onClick={() => setSelectedRecord(row)} className="w-6 h-6 flex items-center justify-center rounded border border-slate-300 text-slate-500 hover:text-slate-700 hover:bg-slate-100 transition-colors" title="Ver Detalles">
                            <i className="ri-eye-line text-xs"></i>
                          </button>
                          {user.rol !== 'Visualizador' && (
                            <>
                              <a href={`/riesgo-corporativo/editar/${row.id}`} className="w-6 h-6 flex items-center justify-center rounded border border-orange-300 text-orange-500 hover:bg-orange-50 transition-colors" title="Editar Registro">
                                <i className="ri-pencil-line text-xs"></i>
                              </a>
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
          <div className="bg-white rounded-xl shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto text-sm">
            <div className="flex justify-between items-center p-6 border-b border-slate-100 sticky top-0 bg-white z-10">
              <h2 className="text-xl font-bold text-slate-800">Detalles Completos: {selectedRecord.id_registro || `RC-${selectedRecord.id}`}</h2>
              <button onClick={() => setSelectedRecord(null)} className="text-slate-400 hover:text-slate-600">
                <i className="ri-close-line text-2xl"></i>
              </button>
            </div>
            
            <div className="p-6 space-y-8">
              
              <section>
                <h3 className="text-base font-bold text-orange-500 mb-3 border-b-2 border-orange-200 pb-1">1- Información General</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-slate-50 p-4 rounded-lg">
                  <div><span className="block text-slate-500 text-xs font-bold uppercase">División</span><span className="text-slate-800">{selectedRecord.division}</span></div>
                  <div><span className="block text-slate-500 text-xs font-bold uppercase">Periodo</span><span className="text-slate-800">{selectedRecord.periodo}</span></div>
                  <div><span className="block text-slate-500 text-xs font-bold uppercase">Fase</span><span className="text-slate-800">{selectedRecord.fase}</span></div>
                  <div><span className="block text-slate-500 text-xs font-bold uppercase">Sector</span><span className="text-slate-800">{selectedRecord.sector}</span></div>
                  <div><span className="block text-slate-500 text-xs font-bold uppercase">Fecha</span><span className="text-slate-800">{new Date(selectedRecord.fecha).toLocaleDateString()}</span></div>
                </div>
              </section>

              <section>
                <h3 className="text-base font-bold text-orange-500 mb-3 border-b-2 border-orange-200 pb-1">2- Alertas y Causa</h3>
                <div className="bg-slate-50 p-4 rounded-lg space-y-4">
                  <div className="flex items-center gap-4">
                    <div><span className="block text-slate-500 text-xs font-bold uppercase mb-1">Nivel de Alerta</span>{getNivelAlertaPill(selectedRecord.nivel_alerta)}</div>
                    <div><span className="block text-slate-500 text-xs font-bold uppercase mb-1">Alertado</span><span className="text-slate-800 font-bold">{selectedRecord.alertado ? 'SÍ' : 'NO'}</span></div>
                  </div>
                  <div><span className="block text-slate-500 text-xs font-bold uppercase mb-1">Causa</span><p className="text-slate-800 whitespace-pre-wrap">{selectedRecord.causa}</p></div>
                </div>
              </section>

              <section>
                <h3 className="text-base font-bold text-orange-500 mb-3 border-b-2 border-orange-200 pb-1">3- Coordenadas y Datos Físicos</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-slate-50 p-4 rounded-lg">
                  <div><span className="block text-slate-500 text-xs font-bold uppercase">Este</span><span className="text-slate-800">{formatNumberString(selectedRecord.coord_este, true)}</span></div>
                  <div><span className="block text-slate-500 text-xs font-bold uppercase">Norte</span><span className="text-slate-800">{formatNumberString(selectedRecord.coord_norte, true)}</span></div>
                  <div><span className="block text-slate-500 text-xs font-bold uppercase">Cota Real</span><span className="text-slate-800">{formatNumberString(selectedRecord.coord_cota, true)}</span></div>
                  <div><span className="block text-slate-500 text-xs font-bold uppercase">Ubicación Geo</span><span className="text-slate-800">{selectedRecord.ubicacion_geo}</span></div>
                  
                  <div><span className="block text-slate-500 text-xs font-bold uppercase">Vel. Desplazamiento</span><span className="text-slate-800">{formatNumberString(selectedRecord.vel_desplazamiento, true)} cm/día</span></div>
                  <div><span className="block text-slate-500 text-xs font-bold uppercase">Vel. Real</span><span className="text-slate-800">{formatNumberString(selectedRecord.vel_real, true)} cm/día</span></div>
                  <div><span className="block text-slate-500 text-xs font-bold uppercase">Tiempo Activación</span><span className="text-slate-800">{formatNumberString(selectedRecord.tiempo_activacion, true)} hrs</span></div>
                  <div><span className="block text-slate-500 text-xs font-bold uppercase">Despl. Acumulado</span><span className="text-slate-800">{formatNumberString(selectedRecord.despl_acumulado, true)} mm</span></div>
                </div>
              </section>

              <section>
                <h3 className="text-base font-bold text-orange-500 mb-3 border-b-2 border-orange-200 pb-1">4- Impacto y Consecuencias</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-lg">
                  <div><span className="block text-slate-500 text-xs font-bold uppercase">Volumen</span><span className="text-slate-800">{formatNumberString(selectedRecord.impacto_vol, true)} m³</span></div>
                  <div><span className="block text-slate-500 text-xs font-bold uppercase">Altura</span><span className="text-slate-800">{formatNumberString(selectedRecord.impacto_alt, true)} m</span></div>
                  <div><span className="block text-slate-500 text-xs font-bold uppercase">Longitud</span><span className="text-slate-800">{formatNumberString(selectedRecord.impacto_long, true)} m</span></div>
                  
                  <div className="md:col-span-3 mt-2 border-t border-slate-200 pt-2 flex gap-8">
                    <div><span className="block text-slate-500 text-xs font-bold uppercase">Desprendimiento</span><span className={`font-bold ${selectedRecord.produjo_desprendimiento ? 'text-red-600' : 'text-slate-800'}`}>{selectedRecord.produjo_desprendimiento ? 'SÍ' : 'NO'}</span></div>
                    {selectedRecord.produjo_desprendimiento && (
                      <div><span className="block text-slate-500 text-xs font-bold uppercase">Toneladas</span><span className="text-red-600 font-bold">{formatNumberString(selectedRecord.toneladas, true)} t</span></div>
                    )}
                  </div>
                </div>
              </section>

              <section>
                <h3 className="text-base font-bold text-orange-500 mb-3 border-b-2 border-orange-200 pb-1">5- Evidencia y Controles</h3>
                <div className="bg-slate-50 p-4 rounded-lg space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div><span className="block text-slate-500 text-xs font-bold uppercase mb-1">Medidas de Control</span><p className="text-slate-800">{selectedRecord.medidas_control || 'Ninguna'}</p></div>
                    <div><span className="block text-slate-500 text-xs font-bold uppercase mb-1">Medidas de Mitigación</span><p className="text-slate-800">{selectedRecord.medidas_mitigacion || 'Ninguna'}</p></div>
                    <div><span className="block text-slate-500 text-xs font-bold uppercase mb-1">% Mitigación</span><span className="text-slate-800 font-bold">{selectedRecord.porc_mitigacion || 0}%</span></div>
                  </div>
                  
                  {selectedRecord.comentarios_databricks && (
                    <div className="bg-blue-50 border border-blue-100 p-4 rounded-lg mt-4">
                      <h4 className="text-xs font-bold text-blue-700 uppercase mb-1">Comentarios Databricks</h4>
                      <p className="text-blue-900">{selectedRecord.comentarios_databricks}</p>
                    </div>
                  )}

                  {/* Images */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
                    <div>
                      <span className="block text-slate-500 text-xs font-bold uppercase mb-2">Foto Previa</span>
                      {selectedRecord.foto_pre ? (
                        <a href={selectedRecord.foto_pre} target="_blank" rel="noopener noreferrer">
                          <img src={selectedRecord.foto_pre} alt="Foto Pre" className="w-full h-48 object-cover rounded-lg border border-slate-200 hover:opacity-90 transition-opacity" />
                        </a>
                      ) : (
                        <div className="w-full h-48 bg-slate-100 rounded-lg border border-dashed border-slate-300 flex items-center justify-center text-slate-400">Sin foto previa</div>
                      )}
                    </div>
                    <div>
                      <span className="block text-slate-500 text-xs font-bold uppercase mb-2">Foto Posterior</span>
                      {selectedRecord.foto_post ? (
                        <a href={selectedRecord.foto_post} target="_blank" rel="noopener noreferrer">
                          <img src={selectedRecord.foto_post} alt="Foto Post" className="w-full h-48 object-cover rounded-lg border border-slate-200 hover:opacity-90 transition-opacity" />
                        </a>
                      ) : (
                        <div className="w-full h-48 bg-slate-100 rounded-lg border border-dashed border-slate-300 flex items-center justify-center text-slate-400">Sin foto posterior</div>
                      )}
                    </div>
                    <div>
                      <span className="block text-slate-500 text-xs font-bold uppercase mb-2">Gráfico Desplazamiento</span>
                      {selectedRecord.grafico_despl ? (
                        <a href={selectedRecord.grafico_despl} target="_blank" rel="noopener noreferrer">
                          <img src={selectedRecord.grafico_despl} alt="Grafico" className="w-full h-48 object-cover rounded-lg border border-slate-200 hover:opacity-90 transition-opacity" />
                        </a>
                      ) : (
                        <div className="w-full h-48 bg-slate-100 rounded-lg border border-dashed border-slate-300 flex items-center justify-center text-slate-400">Sin gráfico</div>
                      )}
                    </div>
                  </div>
                </div>
              </section>

            </div>
            
            <div className="p-6 border-t border-slate-100 flex justify-end bg-slate-50 sticky bottom-0 rounded-b-xl z-10">
              <button onClick={() => setSelectedRecord(null)} className="px-6 py-2 bg-slate-900 text-white rounded-lg font-medium hover:bg-slate-800 shadow-sm transition-colors">
                Cerrar Detalles
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

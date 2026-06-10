'use client';

import Navbar from "../../../../../components/Navbar";
import { useState, useEffect, FormEvent } from "react";
import { useRouter, useParams } from "next/navigation";
import api from "../../../../lib/api";
import { useAuth } from "../../../../context/AuthContext";

export default function EditarRiesgoCorporativoPage() {
  const router = useRouter();
  const { user } = useAuth();
  const params = useParams();
  const id = params.id as string;
  
  const [periodosDisponibles, setPeriodosDisponibles] = useState<string[]>([]);
  
  useEffect(() => {
    const today = new Date();
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();
    
    const formatPeriodo = (month: number, year: number) => {
      let m = month;
      let y = year;
      if (m < 0) {
        m = 11;
        y--;
      }
      const monthNames = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
      return `${monthNames[m]}-${y}`;
    };

    const periodos = [formatPeriodo(currentMonth, currentYear), formatPeriodo(currentMonth - 1, currentYear)];
    setPeriodosDisponibles(periodos);
  }, []);

  const [fases, setFases] = useState<any[]>([]);
  const [sectores, setSectores] = useState<any[]>([]);
  const [divisionesDB, setDivisionesDB] = useState<any[]>([]);

  useEffect(() => {
    api.get('/divisiones').then(res => setDivisionesDB(res.data)).catch(console.error);
  }, []);

  const [formData, setFormData] = useState({
    division: user.rol === 'Editor' ? user.division : '',
    periodo: "",
    fase: "",
    sector: "",
    fecha: "",
    id_registro: "",
    causa: "",
    alertado: false,
    nivel_alerta: "No Alertado",
    coord_este: "",
    coord_norte: "",
    coord_cota: "",
    ubicacion_geo: "",
    vel_desplazamiento: "",
    tiempo_activacion: "",
    despl_acumulado: "",
    vel_real: "",
    impacto_vol: "",
    impacto_alt: "",
    impacto_long: "",
    medidas_control: "",
    medidas_mitigacion: "",
    porc_mitigacion: "",
    produjo_desprendimiento: false,
    toneladas: "",
    comentarios_databricks: ""
  });

  useEffect(() => {
    if (formData.division) {
      const query = `?division=${formData.division}`;
      api.get(`/fases${query}`).then(res => setFases(res.data)).catch(console.error);
    } else {
      setFases([]);
    }
  }, [formData.division]);

  useEffect(() => {
    if (formData.division && formData.fase) {
      const query = `?division=${formData.division}&fase=${formData.fase}`;
      api.get(`/sectores${query}`).then(res => setSectores(res.data)).catch(console.error);
    } else {
      setSectores([]);
    }
  }, [formData.division, formData.fase]);



  const [files, setFiles] = useState({
    foto_pre: null as File | null,
    foto_post: null as File | null,
    grafico_despl: null as File | null
  });

  const [loading, setLoading] = useState(false);
  const [initialLoad, setInitialLoad] = useState(true);

  // Load existing data
  useEffect(() => {
    if (id) {
      api.get(`/riesgo-corporativo/${id}`)
        .then(res => {
          const data = res.data;
          setFormData({
            division: data.division || "",
            periodo: data.periodo || "",
            fase: data.fase || "",
            sector: data.sector || "",
            fecha: data.fecha ? new Date(data.fecha).toISOString().split('T')[0] : "",
            id_registro: data.id_registro || "",
            causa: data.causa || "",
            alertado: data.alertado || false,
            nivel_alerta: data.nivel_alerta || "No Alertado",
            coord_este: data.coord_este || "",
            coord_norte: data.coord_norte || "",
            coord_cota: data.coord_cota || "",
            ubicacion_geo: data.ubicacion_geo || "",
            vel_desplazamiento: data.vel_desplazamiento || "",
            tiempo_activacion: data.tiempo_activacion || "",
            despl_acumulado: data.despl_acumulado || "",
            vel_real: data.vel_real || "",
            impacto_vol: data.impacto_vol || "",
            impacto_alt: data.impacto_alt || "",
            impacto_long: data.impacto_long || "",
            medidas_control: data.medidas_control || "",
            medidas_mitigacion: data.medidas_mitigacion || "",
            porc_mitigacion: data.porc_mitigacion || "",
            produjo_desprendimiento: data.produjo_desprendimiento || false,
            toneladas: data.toneladas || "",
            comentarios_databricks: data.comentarios_databricks || ""
          });
          setInitialLoad(false);
        })
        .catch(err => {
          console.error(err);
          alert("Error cargando registro.");
          router.push('/riesgo-corporativo');
        });
    }
  }, [id, router]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({
        ...prev,
        [name]: checked,
        // Reset dependent fields
        ...(name === 'alertado' && !checked ? { nivel_alerta: 'No Alertado' } : {}),
        ...(name === 'alertado' && checked && prev.nivel_alerta === 'No Alertado' ? { nivel_alerta: 'Verde' } : {}),
        ...(name === 'produjo_desprendimiento' && !checked ? { toneladas: '' } : {})
      }));
    } else {
      setFormData(prev => ({ 
        ...prev, 
        [name]: value,
        ...(name === 'division' ? { fase: '', sector: '' } : {}),
        ...(name === 'fase' ? { sector: '' } : {})
      }));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, files: selectedFiles } = e.target;
    if (selectedFiles && selectedFiles.length > 0) {
      setFiles(prev => ({ ...prev, [name]: selectedFiles[0] }));
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      let foto_pre_url = undefined;
      let foto_post_url = undefined;
      let grafico_despl_url = undefined;

      const uploadFile = async (file: File) => {
        const formDataObj = new FormData();
        formDataObj.append('file', file);
        const res = await api.post('/riesgo-corporativo/upload', formDataObj, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        return res.data.url;
      };

      if (files.foto_pre) foto_pre_url = await uploadFile(files.foto_pre);
      if (files.foto_post) foto_post_url = await uploadFile(files.foto_post);
      if (files.grafico_despl) grafico_despl_url = await uploadFile(files.grafico_despl);

      const dataToSubmit: any = {
        ...formData,
        vel_desplazamiento: parseFloat(formData.vel_desplazamiento) || null,
        tiempo_activacion: parseFloat(formData.tiempo_activacion) || null,
        despl_acumulado: parseFloat(formData.despl_acumulado) || null,
        vel_real: parseFloat(formData.vel_real) || null,
        coord_este: parseFloat(formData.coord_este) || null,
        coord_norte: parseFloat(formData.coord_norte) || null,
        coord_cota: parseFloat(formData.coord_cota) || null,
        ubicacion_geo: parseFloat(formData.ubicacion_geo) || null,
        impacto_vol: parseFloat(formData.impacto_vol) || null,
        impacto_alt: parseFloat(formData.impacto_alt) || null,
        impacto_long: parseFloat(formData.impacto_long) || null,
        porc_mitigacion: parseInt(formData.porc_mitigacion) || null,
        toneladas: formData.produjo_desprendimiento ? parseFloat(formData.toneladas) || null : null,
      };

      if (foto_pre_url) dataToSubmit.foto_pre = foto_pre_url;
      if (foto_post_url) dataToSubmit.foto_post = foto_post_url;
      if (grafico_despl_url) dataToSubmit.grafico_despl = grafico_despl_url;

      await api.patch(`/riesgo-corporativo/${id}`, dataToSubmit);
      alert('Registro actualizado exitosamente');
      router.push('/riesgo-corporativo');
    } catch (error) {
      console.error('Error submitting form:', error);
      alert('Error al actualizar el registro');
    } finally {
      setLoading(false);
    }
  };

  if (initialLoad) return <div className="p-8 text-center text-slate-500">Cargando registro...</div>;

  return (
    <>
      <Navbar title="Riesgo Corporativo" />
      <main className="p-8 w-full flex-1">
        <header className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Editar: {formData.id_registro}</h1>
            <p className="text-slate-500 mt-1">Actualice los detalles del registro existente.</p>
          </div>
          <button type="button" onClick={() => router.back()} className="px-4 py-2 bg-slate-100 border border-slate-200 rounded-lg font-medium text-slate-700 hover:bg-slate-200 flex items-center gap-2">
            <i className="ri-arrow-left-line"></i>
            Volver al Historial
          </button>
        </header>

        <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-slate-200 p-8 shadow-sm space-y-10">
          
          {/* 1- Información General */}
          <section>
            <h2 className="text-base font-bold text-orange-500 mb-5 border-b border-orange-400 pb-2">1- Información General</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">División</label>
                <input 
                  type="text" 
                  name="division" 
                  value={formData.division} 
                  onChange={handleChange}
                  required
                  disabled={user.rol === 'Editor'}
                  className="w-full px-4 py-2.5 rounded-full border border-slate-200 text-sm outline-none text-slate-700 focus:ring-1 focus:ring-orange-500 disabled:bg-slate-100 disabled:text-slate-500" 
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Periodo</label>
                <select name="periodo" value={formData.periodo} onChange={handleChange} className="w-full px-4 py-2.5 rounded-full bg-white border border-slate-200 text-sm outline-none text-slate-700 focus:ring-1 focus:ring-orange-500 appearance-none" required>
                  {periodosDisponibles.map(p => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                  {!periodosDisponibles.includes(formData.periodo) && formData.periodo && (
                    <option value={formData.periodo}>{formData.periodo}</option>
                  )}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Fase</label>
                <select name="fase" value={formData.fase} onChange={handleChange} className="w-full px-4 py-2.5 rounded-full bg-white border border-slate-200 text-sm outline-none text-slate-700 focus:ring-1 focus:ring-orange-500 appearance-none">
                  <option value="">Seleccione Fase</option>
                  {fases.map(f => (
                    <option key={f.id} value={f.nombre}>{f.nombre}</option>
                  ))}
                  {!fases.some(f => f.nombre === formData.fase) && formData.fase && (
                    <option value={formData.fase}>{formData.fase}</option>
                  )}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Sector</label>
                <select name="sector" value={formData.sector} onChange={handleChange} className="w-full px-4 py-2.5 rounded-full bg-white border border-slate-200 text-sm outline-none text-slate-700 focus:ring-1 focus:ring-orange-500 appearance-none">
                  <option value="">Seleccione Sector</option>
                  {sectores.map(s => (
                    <option key={s.id} value={s.nombre}>{s.nombre}</option>
                  ))}
                  {!sectores.some(s => s.nombre === formData.sector) && formData.sector && (
                    <option value={formData.sector}>{formData.sector}</option>
                  )}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Fecha</label>
                <input type="date" name="fecha" value={formData.fecha} onChange={handleChange} className="w-full px-4 py-2.5 rounded-full bg-white border border-slate-200 text-sm outline-none text-slate-700 focus:ring-1 focus:ring-orange-500" required />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">ID</label>
                <input type="text" name="id_registro" value={formData.id_registro} readOnly className="w-full px-4 py-2.5 rounded-full bg-slate-100 text-sm outline-none text-slate-500" />
              </div>
            </div>
          </section>

          {/* 2- Evidencia */}
          <section>
            <h2 className="text-base font-bold text-orange-500 mb-5 border-b border-orange-400 pb-2">2- Evidencia</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Actualizar Fotografía Pre</label>
                <input type="file" name="foto_pre" accept="image/*" onChange={handleFileChange} className="w-full px-3 py-2 rounded-lg bg-white border border-slate-200 text-sm text-slate-700 outline-none file:mr-4 file:py-1 file:px-3 file:border file:border-slate-300 file:rounded file:text-xs file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Actualizar Fotografía Post</label>
                <input type="file" name="foto_post" accept="image/*" onChange={handleFileChange} className="w-full px-3 py-2 rounded-lg bg-white border border-slate-200 text-sm text-slate-700 outline-none file:mr-4 file:py-1 file:px-3 file:border file:border-slate-300 file:rounded file:text-xs file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Actualizar Gráfico Desplazamiento vs Tiempo</label>
                <input type="file" name="grafico_despl" accept="image/*" onChange={handleFileChange} className="w-full px-3 py-2 rounded-lg bg-white border border-slate-200 text-sm text-slate-700 outline-none file:mr-4 file:py-1 file:px-3 file:border file:border-slate-300 file:rounded file:text-xs file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Causa</label>
                <textarea name="causa" value={formData.causa} onChange={handleChange} className="w-full p-4 rounded-2xl bg-white border border-slate-200 text-sm outline-none text-slate-700 focus:ring-1 focus:ring-orange-500" rows={3}></textarea>
              </div>
            </div>
          </section>

          {/* 3- Estado de Alerta */}
          <section>
            <h2 className="text-base font-bold text-orange-500 mb-5 border-b border-orange-400 pb-2">3- Estado de Alerta</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5">
              <div className="flex flex-col items-center justify-center p-2">
                <input type="checkbox" name="alertado" checked={formData.alertado} onChange={handleChange} id="alertado" className="w-5 h-5 border-slate-300 rounded text-orange-500 focus:ring-orange-500" />
                <label htmlFor="alertado" className="mt-2 text-xs font-medium text-slate-700">Alertado</label>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Nivel de Alerta</label>
                <select name="nivel_alerta" value={formData.nivel_alerta} onChange={handleChange} disabled={!formData.alertado} className="w-full px-4 py-2.5 rounded-full bg-white border border-slate-200 text-sm outline-none text-slate-700 focus:ring-1 focus:ring-orange-500 appearance-none disabled:bg-slate-100 disabled:text-slate-400">
                  <option value="No Alertado">No Alertado</option>
                  {formData.alertado && (
                    <>
                      <option value="Verde">Verde</option>
                      <option value="Amarillo">Amarillo</option>
                      <option value="Naranja">Naranja</option>
                      <option value="Rojo">Rojo</option>
                    </>
                  )}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Vel. Desplazamiento (cm/dia)</label>
                <input type="text" name="vel_desplazamiento" value={formData.vel_desplazamiento} readOnly placeholder="Autocompleta de Databricks" className="w-full px-4 py-2.5 rounded-full bg-slate-100 text-sm outline-none text-slate-500" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Tiempo de Activación (hrs)</label>
                <input type="number" step="any" name="tiempo_activacion" value={formData.tiempo_activacion} onChange={handleChange} className="w-full px-4 py-2.5 rounded-full bg-white border border-slate-200 text-sm outline-none text-slate-700 focus:ring-1 focus:ring-orange-500" />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Desplazamiento Acum. (mm)</label>
                <input type="number" step="any" name="despl_acumulado" value={formData.despl_acumulado} onChange={handleChange} className="w-full px-4 py-2.5 rounded-full bg-white border border-slate-200 text-sm outline-none text-slate-700 focus:ring-1 focus:ring-orange-500" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Velocidad Real</label>
                <input type="number" step="any" name="vel_real" value={formData.vel_real} onChange={handleChange} className="w-full px-4 py-2.5 rounded-full bg-white border border-slate-200 text-sm outline-none text-slate-700 focus:ring-1 focus:ring-orange-500" />
              </div>
            </div>
          </section>

          {/* 4- Impacto de Inestabilidad */}
          <section>
            <h2 className="text-base font-bold text-orange-500 mb-5 border-b border-orange-400 pb-2">4- Impacto de Inestabilidad</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Coordenadas Este</label>
                <input type="number" step="any" name="coord_este" value={formData.coord_este} onChange={handleChange} className="w-full px-4 py-2.5 rounded-full bg-white border border-slate-200 text-sm outline-none text-slate-700 focus:ring-1 focus:ring-orange-500" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Coordenadas Norte</label>
                <input type="number" step="any" name="coord_norte" value={formData.coord_norte} onChange={handleChange} className="w-full px-4 py-2.5 rounded-full bg-white border border-slate-200 text-sm outline-none text-slate-700 focus:ring-1 focus:ring-orange-500" />
              </div>
              
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Coordenadas Cota Real</label>
                <input type="number" step="any" name="coord_cota" value={formData.coord_cota} onChange={handleChange} className="w-full px-4 py-2.5 rounded-full bg-white border border-slate-200 text-sm outline-none text-slate-700 focus:ring-1 focus:ring-orange-500" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Ubicación Geométrica (m)</label>
                <input type="number" step="any" name="ubicacion_geo" value={formData.ubicacion_geo} onChange={handleChange} className="w-full px-4 py-2.5 rounded-full bg-white border border-slate-200 text-sm outline-none text-slate-700 focus:ring-1 focus:ring-orange-500" />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Impacto Inestabilidad: Volumen (m3)</label>
                <input type="number" step="any" name="impacto_vol" value={formData.impacto_vol} onChange={handleChange} className="w-full px-4 py-2.5 rounded-full bg-white border border-slate-200 text-sm outline-none text-slate-700 focus:ring-1 focus:ring-orange-500" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Impacto Inestabilidad: Altura (m)</label>
                <input type="number" step="any" name="impacto_alt" value={formData.impacto_alt} onChange={handleChange} className="w-full px-4 py-2.5 rounded-full bg-white border border-slate-200 text-sm outline-none text-slate-700 focus:ring-1 focus:ring-orange-500" />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Impacto Inestabilidad: Longitud (m)</label>
                <input type="number" step="any" name="impacto_long" value={formData.impacto_long} onChange={handleChange} className="w-full px-4 py-2.5 rounded-full bg-white border border-slate-200 text-sm outline-none text-slate-700 focus:ring-1 focus:ring-orange-500" />
              </div>
            </div>
          </section>

          {/* 5- Mitigación y Desprendimiento */}
          <section>
            <h2 className="text-base font-bold text-orange-500 mb-5 border-b border-orange-400 pb-2">5- Mitigación y Desprendimiento</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5">
              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Medidas de Control</label>
                <textarea name="medidas_control" value={formData.medidas_control} onChange={handleChange} className="w-full p-4 rounded-2xl bg-white border border-slate-200 text-sm outline-none text-slate-700 focus:ring-1 focus:ring-orange-500" rows={3}></textarea>
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Medidas de Mitigación</label>
                <textarea name="medidas_mitigacion" value={formData.medidas_mitigacion} onChange={handleChange} className="w-full p-4 rounded-2xl bg-white border border-slate-200 text-sm outline-none text-slate-700 focus:ring-1 focus:ring-orange-500" rows={3}></textarea>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">% Cumplimiento Mitigación</label>
                <input type="number" min="0" max="100" name="porc_mitigacion" value={formData.porc_mitigacion} onChange={handleChange} className="w-full px-4 py-2.5 rounded-full bg-white border border-slate-200 text-sm outline-none text-slate-700 focus:ring-1 focus:ring-orange-500" />
              </div>
              <div className="flex flex-col items-center justify-center p-2">
                <input type="checkbox" name="produjo_desprendimiento" checked={formData.produjo_desprendimiento} onChange={handleChange} id="produjo_desprendimiento" className="w-5 h-5 border-slate-300 rounded text-orange-500 focus:ring-orange-500" />
                <label htmlFor="produjo_desprendimiento" className="mt-2 text-xs font-medium text-slate-700">Produjo Desprendimiento</label>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Toneladas</label>
                <input type="number" step="any" name="toneladas" value={formData.toneladas} onChange={handleChange} disabled={!formData.produjo_desprendimiento} required={formData.produjo_desprendimiento} className="w-full px-4 py-2.5 rounded-full bg-white border border-slate-200 text-sm outline-none text-slate-700 focus:ring-1 focus:ring-orange-500 disabled:bg-slate-100 disabled:text-slate-400" />
              </div>
              <div className="hidden md:block"></div>

              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Comentarios variables claves</label>
                <textarea name="comentarios_databricks" value={formData.comentarios_databricks} readOnly placeholder="Autocompleta de Databricks" className="w-full p-4 rounded-2xl bg-slate-100 text-sm outline-none text-slate-500" rows={3}></textarea>
              </div>
            </div>
          </section>

          <div className="flex justify-end gap-4 pt-6 mt-8">
            <button type="submit" disabled={loading} className="px-8 py-3 bg-slate-900 text-white rounded-lg font-bold hover:bg-slate-800 disabled:opacity-50 transition-colors">
              {loading ? 'Guardando...' : 'Actualizar Registro'}
            </button>
          </div>

        </form>
      </main>
    </>
  );
}

import Link from 'next/link';
import Navbar from '../../components/Navbar';

export default function Home() {
  return (
    <>
      <Navbar title="Accesos Directos" />
      <main className="flex-1 p-8">
        <header className="mb-8 border-b border-slate-200 pb-4">
          <h1 className="text-3xl font-bold text-slate-900">Accesos Directos</h1>
        <p className="text-slate-500 mt-1">Bienvenido al panel principal de gestión.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Card 1 */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex flex-col justify-between hover:shadow-md transition-shadow">
          <div>
            <div className="w-10 h-10 rounded-lg bg-orange-50 flex items-center justify-center mb-4">
              <i className="ri-drop-fill text-orange-500 text-xl"></i>
            </div>
            <h2 className="text-lg font-bold text-slate-900 mb-2">Flujo Caudal</h2>
            <p className="text-sm text-slate-500 mb-6 leading-relaxed">
              Gestione y monitoree los registros diarios de mediciones de caudal en las distintas estaciones.
            </p>
          </div>
          <div className="flex gap-3">
            <Link href="/flujo-caudal" className="flex-1 text-center py-2 px-4 border border-slate-200 rounded-lg text-sm font-medium hover:bg-slate-50 text-slate-700 transition-colors">
              Ver Historial
            </Link>
            <Link href="/flujo-caudal" className="flex-1 text-center py-2 px-4 bg-orange-500 text-white rounded-lg text-sm font-medium hover:bg-orange-600 transition-colors">
              <i className="ri-add-line mr-1"></i> Agregar
            </Link>
          </div>
        </div>

        {/* Card 2 */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex flex-col justify-between hover:shadow-md transition-shadow">
          <div>
            <div className="w-10 h-10 rounded-lg bg-orange-50 flex items-center justify-center mb-4">
              <i className="ri-water-flash-fill text-orange-500 text-xl"></i>
            </div>
            <h2 className="text-lg font-bold text-slate-900 mb-2">Control de Pozos</h2>
            <p className="text-sm text-slate-500 mb-6 leading-relaxed">
              Mantenga actualizado el estado, profundidad y niveles de agua de los pozos de monitoreo.
            </p>
          </div>
          <div className="flex gap-3">
            <Link href="/pozos" className="flex-1 text-center py-2 px-4 border border-slate-200 rounded-lg text-sm font-medium hover:bg-slate-50 text-slate-700 transition-colors">
              Ver Historial
            </Link>
            <Link href="/pozos" className="flex-1 text-center py-2 px-4 bg-orange-500 text-white rounded-lg text-sm font-medium hover:bg-orange-600 transition-colors">
              <i className="ri-add-line mr-1"></i> Agregar
            </Link>
          </div>
        </div>

        {/* Card 3 */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex flex-col justify-between hover:shadow-md transition-shadow">
          <div>
            <div className="w-10 h-10 rounded-lg bg-orange-50 flex items-center justify-center mb-4">
              <i className="ri-shield-check-fill text-orange-500 text-xl"></i>
            </div>
            <h2 className="text-lg font-bold text-slate-900 mb-2">Riesgo Corporativo</h2>
            <p className="text-sm text-slate-500 mb-6 leading-relaxed">
              Declare y evalúe nuevos riesgos operativos o corporativos detectados en la plataforma.
            </p>
          </div>
          <div className="flex gap-3">
            <Link href="/riesgo-corporativo" className="flex-1 text-center py-2 px-4 border border-slate-200 rounded-lg text-sm font-medium hover:bg-slate-50 text-slate-700 transition-colors">
              Ver Historial
            </Link>
            <Link href="/riesgo-corporativo" className="flex-1 text-center py-2 px-4 bg-orange-500 text-white rounded-lg text-sm font-medium hover:bg-orange-600 transition-colors">
              <i className="ri-add-line mr-1"></i> Agregar
            </Link>
          </div>
        </div>

      </div>
      </main>
    </>
  );
}

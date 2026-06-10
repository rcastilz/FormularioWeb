'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../src/context/AuthContext';

export default function Login() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(false);
    setLoading(true);
    
    const success = await login(email, password);
    if (!success) {
      setError(true);
      setLoading(false);
    } else {
      router.push('/');
    }
  };

  return (
    <div className="min-h-screen w-full flex-1 bg-slate-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full bg-white rounded shadow px-8 py-10">
        <h2 className="text-2xl font-medium text-center text-indigo-500 mb-2">Iniciar Sesión</h2>
        <p className="text-center text-sm text-slate-500 mb-8 px-4">
          Ingresa tu email y contraseña para acceder al panel de administración.
        </p>
        
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="block text-sm font-semibold text-slate-600 mb-1" htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              required
              className="w-full px-3 py-2 border border-slate-300 rounded focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-800"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          
          <div>
            <label className="block text-sm font-semibold text-slate-600 mb-1" htmlFor="password">Contraseña</label>
            <input
              id="password"
              type="password"
              required
              className="w-full px-3 py-2 border border-slate-300 rounded focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-800"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div className="flex items-center mt-2">
            <input
              id="remember"
              type="checkbox"
              className="h-4 w-4 text-indigo-500 focus:ring-indigo-400 border-slate-300 rounded"
            />
            <label htmlFor="remember" className="ml-2 block text-sm text-slate-600">
              Recordarme
            </label>
          </div>

          {error && (
            <p className="text-red-500 text-xs text-center">Credenciales inválidas. Usa 123456 como contraseña.</p>
          )}

          <div className="flex flex-col items-end text-xs text-slate-500 space-y-1 mt-4 mb-6">
            <a href="#" className="hover:text-indigo-500">¿Olvidaste tu contraseña?</a>
            <a href="#" className="hover:text-indigo-500">¿No recibiste un email de confirmación?</a>
            <a href="#" className="hover:text-indigo-500">¿No recibiste instrucciones de desbloqueo?</a>
          </div>

          <div className="flex justify-center pt-2">
            <button
              type="submit"
              disabled={loading}
              className="bg-orange-500 hover:bg-orange-600 text-white font-medium py-2 px-8 rounded shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 disabled:opacity-70"
            >
              {loading ? 'Ingresando...' : 'Iniciar Sesión'}
            </button>
          </div>
        </form>
        
        {/* Info for test */}
        <div className="mt-8 pt-4 border-t border-slate-100 text-xs text-center text-slate-400">
          <p>Credenciales de prueba:</p>
          <p>admin@codelco.cl | editor@codelco.cl | visor@codelco.cl</p>
          <p>Contraseña: 123456</p>
        </div>
      </div>
    </div>
  );
}

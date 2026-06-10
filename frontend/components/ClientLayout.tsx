'use client';

import { useAuth } from '../src/context/AuthContext';
import Sidebar from './Sidebar';
import Login from './Login';
import ChangePassword from './ChangePassword';

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();

  if (!user) {
    return <Login />;
  }

  if (user.primerIngreso) {
    return <ChangePassword />;
  }

  return (
    <>
      <Sidebar />
      <div className="flex-1 min-w-0 ml-64 flex flex-col min-h-screen">
        {children}
      </div>
    </>
  );
}

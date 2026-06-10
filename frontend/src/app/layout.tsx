import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import 'remixicon/fonts/remixicon.css';
import Sidebar from "../../components/Sidebar";
import { AuthProvider } from "../context/AuthContext";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "PGRG | Dashboard de Gestión",
  description: "Dashboard de gestión para carga de información",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="h-full bg-slate-100">
      <body className={`${inter.className} min-h-full flex text-slate-900 bg-slate-100`}>
        <AuthProvider>
          <Sidebar />
          <div className="flex-1 min-w-0 ml-64 flex flex-col min-h-screen">
            {children}
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}

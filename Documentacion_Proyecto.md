# Documentación del Proyecto: FormularioWeb (Plataforma PGRG)

Este documento centraliza toda la inteligencia de producto, decisiones técnicas, diseño y esquemas de base de datos de la plataforma. Sirve como "Blueprint" definitivo para que cualquier IA o desarrollador pueda tomar dirección sobre el proyecto sin adivinar.

---

## 1. PRD (Product Requirements Document)

**Visión General de la App:**
La aplicación es un sistema interno de gestión para Codelco, diseñado para recopilar, visualizar y administrar datos técnicos relacionados con Riesgos Corporativos, Flujo y Caudales, y monitoreo de Pozos en diversas divisiones mineras. 

**Funcionalidades Exactas:**
- **Autenticación y Roles:** Sistema de inicio de sesión con JWT y contraseñas hasheadas (bcrypt). Gestión de roles (Administrador, Editor, Visualizador) y filtrado de datos por División.
- **Módulo de Riesgo Corporativo:** Visualización de alertas, monitoreo de métricas de desplazamiento, carga masiva de archivos CSV y exportación de planillas.
- **Módulo de Pozos:** Formulario de registro de pozos con previsualización dinámica en 2D (diagrama de pozos a dos columnas), donde los datos del formulario actualizan en tiempo real las etiquetas sobre un esquema gráfico.
- **Módulos Paramétricos:** ABM (Alta, Baja, Modificación) para Catálogos, Fases, Sectores y Flujos de Caudal.
- **Integración con IA / n8n:** Webhooks habilitados para conectarse con n8n Cloud y flujos de automatización de correos electrónicos.

---

## 2. TRD (Technical Requirements Document)

**Stack Tecnológico:**
- **Frontend:** Next.js (App Router), React, Tailwind CSS v4, Axios para peticiones HTTP.
- **Backend:** NestJS (Node.js framework), TypeScript.
- **Base de Datos:** PostgreSQL (con TypeORM como ORM).
- **Seguridad:** `class-validator`, `class-transformer`, Autenticación JWT mediante `@nestjs/jwt` y Passport, Bcrypt.

**Decisiones Arquitectónicas:**
- **API RESTful:** El backend expone una API modular protegida por un `AuthGuard` global que requiere Token JWT en las cabeceras (`Authorization: Bearer <token>`).
- **Data Transfer Objects (DTOs):** Se exige validación estricta usando `ValidationPipe` global con `whitelist: true`. Se crearon DTOs específicos (`LoginDto`, `CreatePozoDto`, etc.) para evitar bloqueos por limpieza de propiedades (`stripping`) en los endpoints clave.
- **CORS Estricto:** Permitido únicamente al dominio del frontend (`localhost:3000` / `FRONTEND_URL`).
- **Estado Global:** En el frontend, la sesión se maneja en un contexto de React (`AuthContext.tsx`) y los datos hidratan los componentes clientes (`'use client'`).

---

## 3. Diseño UX / UI

**Visión Visual:**
Diseño premium, moderno y limpio, utilizando el paradigma de *Glassmorphism* y micro-animaciones dinámicas.

**Paleta de Colores:**
- **Primarios:** Azules corporativos (`slate-900`, `blue-600`) para fondos pesados y botones de acción principal.
- **Secundarios / Acentos:** Indigo (`indigo-500`) y Cyan (`cyan-500`) para gradientes de botones e iconos destacables.
- **Fondos:** Blancos y grises muy claros (`slate-50`) para el lienzo, garantizando legibilidad. Tarjetas blancas (`bg-white`) con sombras suaves (`shadow-lg`, `shadow-slate-200`).
- **Feedback:** Verde (`emerald-500`) para éxito, Rojo (`red-500`) para errores o riesgos altos.

**Tipografía:**
- Fuente sans-serif moderna del sistema (Inter o similar por defecto en Tailwind). Tamaños jerárquicos: `text-3xl` para títulos de página, `text-sm` para tablas y datos densos.

**Bocetos de Pantallas Clave:**
1. **Login:** Tarjeta centrada con sombra profunda, logo corporativo, campos de usuario y contraseña con focus-rings en azul.
2. **Dashboard (Riesgo Corporativo):** Panel con tarjetas de KPI superiores. Tabla de datos en la zona inferior. Botones flotantes (Cargar CSV).
3. **Pozos:** Layout dividido en dos columnas (`grid-cols-1 lg:grid-cols-2`). Izquierda: Formulario de entrada de datos. Derecha: Visor de Imagen con esquema de pozo y etiquetas superpuestas flotantes en posición absoluta (`scale`, `translate`) enlazadas a los campos del formulario.

---

## 4. Flujo de la App (User Journey)

1. **Aterrizaje (`/`):** El usuario llega a la pantalla de Login. Si tiene sesión activa, es redirigido; si no, ingresa credenciales.
2. **Autenticación:** El frontend envía los datos a `/auth/login`. El backend usa bcrypt, valida, y devuelve un JWT. El contexto guarda la sesión en `localStorage`.
3. **Navegación Lateral (Sidebar):** El usuario usa la barra de navegación para ir a `/riesgo-corporativo`, `/pozos`, `/flujo-caudal` o `/configuracion`.
4. **Interacción de Formularios:** Al llenar el formulario de Pozos, los eventos `onChange` actualizan el estado local que de inmediato re-renderiza los valores y mueve los indicadores gráficos en la previsualización del pozo. Al presionar "Guardar", se emite un POST a la API protegida.
5. **Carga CSV:** En Configuración, el usuario descarga la plantilla CSV, la llena, y la sube. El frontend parsea el archivo con validaciones locales y envía la data cruda o en formato JSON (Bulk Insert) al backend.

---

## 5. Esquema del Backend (Base de Datos)

*Las tablas principales mapeadas mediante TypeORM en PostgreSQL:*

- **Usuario:** `id` (PK), `nombre`, `rol`, `division`, `email`, `password` (hashed), `primerIngreso` (boolean).
- **RiesgoCorporativo:** `id` (UUID, PK), `id_registro`, `division`, `periodo`, `fase`, `sector`, `fecha`, `causa`, `nivel_alerta`, métricas (`vel_desplazamiento`, `tiempo_activacion`, `impacto_vol`...), datos geográficos (`coord_este`, `coord_norte`), `medidas_control`, `foto_pre`, `foto_post`.
- **Pozo:** `id` (PK), `division`, `periodo`, `numero_pozo`, `fecha`, `nivel`, `nivel_freat`.
- **Fase / Sectore / Divisione / FlujoCaudal:** Tablas paramétricas y catálogos estáticos para poblar selects en el frontend.

---

## 6. Plan de Implementación (Secuencia de Construcción Histórica)

1. **Estructura Base:** Inicialización de Next.js y NestJS. Configuración de TailwindCSS y TypeORM.
2. **Desarrollo UI/Módulos:** Creación de las pantallas principales (Riesgos, Flujo, Catálogos) y sus respectivos CRUDs en el backend sin seguridad.
3. **Desarrollo Interactivo (Pozos):** Implementación de la vista de dos columnas para Pozos. Carga de la imagen `/pozo_schema.png` y ajuste milimétrico de las posiciones estáticas (`top`, `bottom`) y el zoom dinámico (`scale-[1.1]`) de los indicadores de profundidad usando utilidades de Tailwind.
4. **Carga Masiva:** Implementación de exportación/importación de CSV en la sección de Configuración para facilitar el poblamiento de datos al usuario final.
5. **Auditoría y Parches de Seguridad (Fase Crítica):**
   - Incorporación de `AuthGuard` global en el servidor.
   - Encriptación de base de datos con `Bcrypt`.
   - Sanitización de peticiones con `ValidationPipe` y `class-validator`.
   - Restricciones productivas (CORS y `synchronize: false`).

# Estructura Base y Buenas Prácticas para Proyectos Full-Stack

Este documento resume la arquitectura, tecnologías y patrones de diseño utilizados en PM_APP. Sirve como una plantilla o guía de referencia arquitectónica para inicializar y desarrollar proyectos similares (plataformas de gestión, CRMs, ERPs, o aplicaciones empresariales con IA).

---

## 1. Arquitectura General y Stack Tecnológico

La aplicación sigue una arquitectura cliente-servidor clásica, contenerizada y orquestada para ser escalable en la nube.

*   **Frontend (Cliente):** React 18+ con TypeScript, empaquetado con Vite.
*   **Backend (API):** Node.js con Express y TypeScript.
*   **Base de Datos:** PostgreSQL (Relacional).
*   **Infraestructura (DevOps):** Docker (local) y Kubernetes (Producción).

---

## 2. Frontend: Patrones y Tecnologías

### Stack Recomendado
*   **Framework:** React + Vite (Rendimiento superior en desarrollo vs Create React App o Webpack).
*   **Estilos:** TailwindCSS (Desarrollo ágil de UI sin salir del HTML) + Modo Oscuro nativo.
*   **Iconos y UI:** Lucide-React (iconos ligeros y consistentes).

### Estructura de Directorios
```text
frontend/src/
├── components/      # Componentes UI reutilizables (Botones, Modales, Inputs)
│   ├── views/       # Componentes complejos de visualización (Gantt, Kanban)
│   └── ai/          # Componentes específicos (Panel de Asistente IA)
├── pages/           # Vistas principales de la aplicación (enrutadas)
├── hooks/           # Custom hooks de React (ej. useAuth, useTheme)
├── utils/           # Funciones de ayuda (formateo de fechas, parsing)
└── types/           # Interfaces y tipos globales de TypeScript
```

### Buenas Prácticas UI/UX
*   **Metodologías Dinámicas:** Diseñar la UI de forma que los componentes reaccionen a la configuración del negocio (ej. ocultar opciones "Agile" si el proyecto es "Waterfall/Gantt").
*   **Vistas Múltiples:** Permitir a los usuarios visualizar los mismos datos de diferentes formas (Tabla, Kanban, Calendario, Gantt).
*   **Estado Optimista:** Al realizar peticiones al backend, actualizar la UI inmediatamente para dar sensación de fluidez y revertir si ocurre un error.

---

## 3. Backend: Patrones y Tecnologías

### Stack Recomendado
*   **Framework:** Express.js (o NestJS para proyectos que requieran inyección de dependencias más estricta).
*   **Lenguaje:** TypeScript (Tipado fuerte para evitar errores en tiempo de ejecución).
*   **Uploads:** Multer (Manejo eficiente de subida de archivos temporales y estáticos).

### Estructura de Directorios
```text
backend/src/
├── routes/          # Controladores y definición de endpoints (Express Router)
├── middleware/      # Interceptores (Autenticación, Validación de Roles, Errores)
├── db/              # Configuración de conexión a base de datos y scripts/schemas SQL
├── services/        # Lógica de negocio compleja (separada de las rutas)
└── utils/           # Utilidades compartidas
```

### Buenas Prácticas de API
*   **Seguridad y RBAC:** Implementar middlewares robustos que no solo verifiquen que el usuario esté logueado, sino que tenga el rol necesario (`admin`, `editor`, `viewer`).
*   **Upsert Inteligente:** Al realizar importaciones masivas (ej. desde Excel), utilizar lógica de actualización si el registro existe o creación si no existe, basándose en un ID único, evitando duplicidades.
*   **Validación de Integridad:** En lógica de grafos o dependencias (ej. Tarea A depende de B), implementar validaciones "Anti-Ciclos" en el backend antes de guardar en la DB.

---

## 4. Integración de Inteligencia Artificial (IA Multimodelo)

Para sistemas que requieran IA generativa o asistentes conversacionales embebidos:

### Diseño del Enrutador Multimodelo
*   No atar el código a un solo proveedor. Crear un **adaptador genérico** (como se hizo en `ai.ts`) que unifique las peticiones hacia:
    *   Anthropic (Claude 3.5)
    *   Google (Gemini 1.5 / 2.0)
    *   Azure OpenAI
    *   Modelos Open Source (Groq, DeepSeek, Ollama)
*   **Gestión de Secretos:** Guardar las API Keys en la Base de Datos o Vaults, y enmascararlas al enviarlas al Frontend (ej. `sk-...1234`).

### Patrones de Prompts y Tool Calling (Funciones)
*   **Estructuras JSON Estrictas:** Instruir a la IA en el *System Prompt* para que devuelva exclusivamente JSON.
*   **Parseo Robusto (Defensive Programming):** La IA puede cometer errores estructurales (ej. anidar variables dentro de un objeto `campos` inesperadamente). El backend debe fusionar u obtener los datos de manera flexible (`const data = { ...accion, ...(accion.campos || {}) }`) para evitar violaciones de base de datos (`not-null constraints`).
*   **IDs Temporales:** Al pedirle a la IA que cree múltiples registros que dependen entre sí (ej. una tarea padre y sus subtareas), pedirle que use IDs temporales (ej. `temp_id: "t1"`) y mantener un mapa de resolución de IDs en el backend para reemplazarlos por los IDs reales generados por la base de datos.

---

## 5. Base de Datos (PostgreSQL)

*   **Esquemas Declarativos:** Mantener un archivo `schema.sql` como fuente de verdad. Para proyectos más grandes, usar herramientas de migración (Prisma, TypeORM, Flyway).
*   **Soft Deletes vs Hard Deletes:** Definir desde el inicio si los registros se borran físicamente (`DELETE`) o si se marcan con `deleted_at`.
*   **Restricciones de Integridad:** Usar llaves foráneas (`FOREIGN KEY`) con políticas claras (ej. `ON DELETE CASCADE` para eliminar subtareas cuando se elimina la tarea padre).

---

## 6. Despliegue, DevOps e Infraestructura

### Desarrollo Local
*   **Docker Compose:** Es la herramienta ideal para igualar entornos. Contenerizar frontend, backend y base de datos con un archivo `.env` local.
*   **Automatización con Make:** Usar un `Makefile` para crear atajos para comandos comunes (ej. `make up`, `make down`, `make logs`, `make shell-backend`).

### Producción (Kubernetes - K8s)
Dividir los manifiestos en recursos atómicos y aplicables en orden (01 a 18):
1.  **Configuraciones Base:** Namespaces, Secrets, ConfigMaps.
2.  **Estado (Stateful):** Base de datos con `StatefulSet` y `PersistentVolumeClaim` (PVC).
3.  **Aplicaciones (Stateless):** Backend y Frontend usando `Deployment` y `Service` (ClusterIP).
4.  **Autoscalado y Tráfico Externo:** `Ingress` (NGINX) para manejo de dominios y HTTPS, y `HorizontalPodAutoscaler` (HPA) para el frontend/backend basado en consumo de CPU/Memoria.
5.  **Tareas Programadas:** `CronJob` para backups automáticos diarios de la base de datos a un volumen persistente separado.

---

## 7. Autenticación y Seguridad (SSO)

*   **OAuth Integrado:** Permitir login mediante Google, Microsoft o GitHub directamente desde el backend manejando la redirección y el callback.
*   **Identidad Centralizada (SSO):** Para entornos corporativos, provisionar servidores de identidad como **Keycloak** en la misma red de Kubernetes. Esto permite tener una base de datos centralizada de empleados independiente a la base de la aplicación.
*   **JWT (JSON Web Tokens):** El backend debe emitir JWTs firmados, y el frontend debe enviarlos como `Bearer token` en los headers HTTP.

---
*Fin del documento de referencia.*

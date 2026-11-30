# 🚀 Guía Completa de Migración: SQLite a PostgreSQL (Supabase) & Despliegue en Render

**Proyecto:** Ferrelectricos VAMA / Dota Industrial  
**Versión de migración:** 2.0.0 (Producción)

---

## 📋 1. Resumen Ejecutivo de Cambios

Se ha completado la migración integral de la capa de persistencia del proyecto, eliminando toda dependencia de archivos locales SQLite (`better-sqlite3`, `admin.db`) y adoptando **PostgreSQL en la nube a través de Supabase**.

### Componentes Actualizados:
1. **Desacople de SQLite:**
   - Desinstaladas dependencias: `better-sqlite3`, `@types/better-sqlite3`.
   - Eliminados pragmas y configuraciones de SQLite en `connection.ts` y `schema.ts`.
2. **PostgreSQL & Supabase Integrados:**
   - Instaladas dependencias: `pg`, `@types/pg`, `@supabase/supabase-js`.
   - Implementado pool de conexiones `pg.Pool` con soporte SSL para conexiones seguras en la nube.
   - Configurado Drizzle ORM con `drizzle-orm/node-postgres` y dialecto `postgresql`.
   - Cliente oficial de Supabase exportado y disponible para autenticación y almacenamiento.
3. **Persistencia de Datos Existentes:**
   - Exportados los datos de `admin.db`:
     - 1 usuario administrador (`Juan Marrugo`).
     - 13 categorías (Dota y Diseñarte).
     - 189 productos con slugs y precios.
     - 567 viñetas/características de productos.
     - 21 slides de hero/carrusel.
     - 4 secciones de visibilidad del sitio.
     - 5 líneas de atención de WhatsApp y teléfono.
     - 5 mensajes predeterminados de WhatsApp.
     - 1 sede física principal configurada.
     - 6 registros de auditoría.
   - Generados scripts de respaldo:
     - `admin/data/sqlite-dump.json`: Dump en formato JSON estructurado.
     - `supabase/migration.sql` y `admin/server/db/supabase-migration.sql`: Script SQL listo para ejecutar en Supabase con todas las tablas, índices, datos y sincronización de secuencias.
     - `admin/server/db/migrate-data.ts`: Script automatizado ejecutable con `npm run migrate`.
4. **Configuración Centralizada:**
   - Creado `admin/server/config/database.js` y `database.ts` para lectura estricta de variables de entorno:
     - `DATABASE_URL`
     - `SUPABASE_URL`
     - `SUPABASE_ANON_KEY`
     - `SUPABASE_SERVICE_ROLE_KEY`
5. **Compatibilidad con Frontend y Landing Page:**
   - `admin/src/api/client.ts` actualizado para leer `VITE_API_URL`.
   - `ferrelectricos-vama/src/data/api.ts` y `products.ts` actualizados para consumir `VITE_API_URL` y resolver imágenes absolutas del backend.
   - Creados archivos `.env.example` en `/admin`, `/ferrelectricos-vama` y en la raíz del proyecto.
   - Creado `render.yaml` para despliegue automatizado en Render con un solo clic.

---

## 🗄️ 2. Esquema de Base de Datos PostgreSQL

Todas las tablas cuentan con clave primaria autoincremental (`SERIAL`), claves foráneas con reglas de integridad referencial (`ON DELETE CASCADE` o `ON DELETE SET NULL`), tipos booleanos nativos (`BOOLEAN`) e índices optimizados para producción.

| Tabla | Descripción | Clave Primaria | Claves Foráneas | Índices |
|---|---|---|---|---|
| `users` | Usuarios con rol administrativo | `id SERIAL` | - | `username`, `email` (UNIQUE) |
| `categories` | Categorías de catálogo (Dota / Diseñarte) | `id SERIAL` | - | `brand`, `sort_order` |
| `products` | Catálogo de productos con slug y precio | `id SERIAL` | `category_id -> categories(id)` | `category_id`, `brand`, `sort_order`, `is_active` |
| `product_features`| Viñetas/características por producto | `id SERIAL` | `product_id -> products(id)` | `product_id` |
| `hero_slides` | Diapositivas destacadas para el Hero | `id SERIAL` | `product_id -> products(id)` | `(brand, sort_order)` |
| `site_sections` | Control de visibilidad de secciones de la landing | `id SERIAL` | `updated_by -> users(id)` | `section_key` (UNIQUE) |
| `attention_lines` | Números de WhatsApp y líneas de atención | `id SERIAL` | - | `brand, sort_order` |
| `whatsapp_messages`| Mensajes predeterminados para cotizaciones | `id SERIAL` | - | `brand` |
| `locations` | Sedes físicas, coordenadas y horarios | `id SERIAL` | - | - |
| `audit_logs` | Historial de acciones administrativas | `id SERIAL` | `user_id -> users(id)` | `(module, created_at DESC)` |

---

## 🔑 3. Variables de Entorno Requeridas

### A. Para el Panel Administrativo y Backend (`/admin`):

| Variable | Tipo | Descripción | Ejemplo |
|---|---|---|---|
| `DATABASE_URL` | Obligatoria | URL de conexión directa a PostgreSQL | `postgresql://postgres:[PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres` |
| `SUPABASE_URL` | Obligatoria | URL del proyecto Supabase | `https://[PROJECT-REF].supabase.co` |
| `SUPABASE_ANON_KEY` | Obligatoria | Llave pública anónima de Supabase | `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...` |
| `SUPABASE_SERVICE_ROLE_KEY` | Obligatoria | Llave de servicio con permisos elevados | `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...` |
| `JWT_SECRET` | Obligatoria | Clave secreta para firmar tokens de sesión | `clave-secreta-aleatoria-de-64-caracteres` |
| `PORT` | Opcional | Puerto HTTP (en Render se asigna 10000) | `10000` (Render) / `3001` (local) |
| `CORS_ORIGIN` | Opcional | Orígenes permitidos (separados por coma) | `*` o `https://tu-landing.onrender.com` |

### B. Para la Landing Page en Vercel (`https://dotaindustrial-disenarte.vercel.app`):

| Variable | Tipo | Descripción | Ejemplo |
|---|---|---|---|
| `VITE_API_URL` | Obligatoria en Vercel | URL base del backend administrativo desplegado en Render | `https://vama-admin-api.onrender.com` |

> **Nota para Vercel:** En el panel de Vercel (Project Settings -> Environment Variables), añade `VITE_API_URL` con la URL HTTPS de tu backend en Render sin barra al final (`/`). Con esto, la landing consumirá automáticamente los productos y categorías de Supabase.

---

## 🛠️ 4. Pasos para Conectar con Supabase

### Paso 1: Crear el proyecto en Supabase
1. Ingresa a [https://supabase.com](https://supabase.com) e inicia sesión.
2. Haz clic en **New project**.
3. Ingresa:
   - **Name:** `ferrelectricos-vama` (o el de tu preferencia).
   - **Database Password:** Guarda esta contraseña de manera segura.
   - **Region:** Elige la más cercana (ej. `East US` / `South America`).
4. Haz clic en **Create new project** y espera a que termine de aprovisionarse (1-2 minutos).

### Paso 2: Obtener las credenciales
1. Ve a **Project Settings** (ícono de engranaje) -> **Database**.
   - En **Connection string**, selecciona el tab **URI**.
   - Copia la URL de conexión. Reemplaza `[YOUR-PASSWORD]` por la contraseña que creaste.
   - Ejemplo: `postgresql://postgres:MiPasswordSeguro123@db.abcdefghijklmnopqrst.supabase.co:5432/postgres`
2. Ve a **Project Settings** -> **API**.
   - Copia **Project URL** (`SUPABASE_URL`).
   - Copia **Project API keys -> anon public** (`SUPABASE_ANON_KEY`).
   - Copia **Project API keys -> service_role secret** (`SUPABASE_SERVICE_ROLE_KEY`).

### Paso 3: Cargar el Esquema y los Datos en Supabase
Tienes **dos formas sencillas** de cargar todos los datos en Supabase:

#### Opción A (Recomendada: Directo desde el navegador web):
1. En tu panel de Supabase, ve a la pestaña **SQL Editor** (en el menú lateral izquierdo).
2. Haz clic en **New query**.
3. Abre el archivo `supabase/migration.sql` que creamos en tu proyecto, copia todo su contenido y pégalo en el editor de Supabase.
4. Haz clic en **Run** (o presiona `Ctrl + Enter`).
5. Verás el mensaje `Success. No rows returned`. ¡Listo! Tus 10 tablas, índices, secuencias y los 189 productos ya están en Supabase.

#### Opción B (Desde la terminal local con script Node.js):
1. En el archivo `admin/.env`, coloca tu `DATABASE_URL` de Supabase.
2. Abre la terminal en la carpeta `/admin` y ejecuta:
   ```bash
   npm run migrate
   ```
3. El script creará automáticamente las tablas, insertará los datos y sincronizará las secuencias en PostgreSQL.

---

## 🌐 5. Pasos para Desplegar en Render

### Método 1: Despliegue Automático con `render.yaml` (Recomendado)
El proyecto incluye un archivo `render.yaml` en la raíz.
1. Sube tu proyecto a un repositorio de GitHub o GitLab.
2. En [Render.com](https://dashboard.render.com), haz clic en **New +** -> **Blueprint**.
3. Conecta tu repositorio.
4. Render detectará automáticamente los 2 servicios:
   - `vama-admin-api` (Web Service de Node.js).
   - `ferrelectricos-vama-landing` (Static Site de Vite).
5. Render te solicitará ingresar las variables de entorno marcadas como secretas (`DATABASE_URL`, `SUPABASE_URL`, etc.).
6. Haz clic en **Apply** y Render compilará y publicará ambos servicios.

### Método 2: Despliegue Manual en Render

#### A. Crear el Web Service del Backend & Admin (`vama-admin-api`):
1. En Render Dashboard -> **New +** -> **Web Service**.
2. Conecta tu repositorio.
3. Configura:
   - **Name:** `vama-admin-api`
   - **Root Directory:** `admin`
   - **Environment:** `Node`
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm start`
   - **Plan:** Free
4. En **Environment Variables**, añade:
   - `NODE_ENV`: `production`
   - `PORT`: `10000`
   - `DATABASE_URL`: Tu connection string de Supabase.
   - `SUPABASE_URL`: Tu URL de Supabase.
   - `SUPABASE_ANON_KEY`: Tu clave anónima.
   - `SUPABASE_SERVICE_ROLE_KEY`: Tu clave de rol de servicio.
   - `JWT_SECRET`: Una clave aleatoria segura.
   - `CORS_ORIGIN`: `*` (o la URL de tu landing page una vez creada).
5. Haz clic en **Create Web Service**.
6. Copia la URL pública generada (ej. `https://vama-admin-api.onrender.com`).

#### B. Crear el Static Site de la Landing Page (`ferrelectricos-vama`):
1. En Render Dashboard -> **New +** -> **Static Site**.
2. Conecta el mismo repositorio.
3. Configura:
   - **Name:** `ferrelectricos-vama`
   - **Root Directory:** `ferrelectricos-vama`
   - **Build Command:** `npm install && npm run build`
   - **Publish Directory:** `dist`
4. En **Environment Variables**, añade:
   - `VITE_API_URL`: `https://vama-admin-api.onrender.com` (la URL de tu backend creado en el paso anterior).
5. Haz clic en **Create Static Site**.

---

## 🔍 6. Verificación de Funcionamiento

Una vez configuradas las variables:
1. **Health Check Backend:** Visita `https://tu-backend.onrender.com/api/health`
   - Debe responder: `{"status":"ok","database":"postgresql","supabaseConnected":true,...}`
2. **Panel Administrativo:** Visita `https://tu-backend.onrender.com/admin/login`
   - Inicia sesión con tus credenciales de administrador (ej. `Juan Marrugo`).
3. **Catálogo de la Landing:** Visita `https://tu-landing.onrender.com`
   - Los productos, precios, categorías y estados se sincronizan en tiempo real directamente desde PostgreSQL Supabase.

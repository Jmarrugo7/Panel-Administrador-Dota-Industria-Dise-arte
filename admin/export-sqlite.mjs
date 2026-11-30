import Database from 'better-sqlite3'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const dbPath = path.resolve(__dirname, 'data/admin.db')
if (!fs.existsSync(dbPath)) {
  console.error('No se encontró admin.db en:', dbPath)
  process.exit(1)
}

const sqlite = new Database(dbPath)

const TABLE_ORDER = [
  'users',
  'categories',
  'products',
  'product_features',
  'hero_slides',
  'site_sections',
  'attention_lines',
  'whatsapp_messages',
  'locations',
  'audit_logs',
]

const BOOLEAN_COLUMNS = {
  users: ['is_active'],
  categories: ['is_active'],
  products: ['is_active', 'is_featured', 'is_on_sale'],
  hero_slides: ['is_active'],
  site_sections: ['is_visible'],
  attention_lines: ['is_active'],
  whatsapp_messages: ['is_default', 'is_active'],
  locations: ['is_active', 'is_primary'],
}

// 1. Export to JSON
const dump = {}
for (const table of TABLE_ORDER) {
  const rows = sqlite.prepare(`SELECT * FROM ${table}`).all()
  dump[table] = rows
  console.log(`Exportadas ${rows.length} filas de '${table}'`)
}

const jsonPath = path.resolve(__dirname, 'data/sqlite-dump.json')
fs.writeFileSync(jsonPath, JSON.stringify(dump, null, 2), 'utf-8')
console.log(`\n✅ Respaldo JSON guardado en: ${jsonPath}`)

// Helper to escape SQL literals
function escapeSqlVal(val, col, table) {
  if (val === null || val === undefined) return 'NULL'

  const boolCols = BOOLEAN_COLUMNS[table] || []
  if (boolCols.includes(col)) {
    return val === 1 || val === true || val === '1' ? 'TRUE' : 'FALSE'
  }

  if (typeof val === 'number') {
    return String(val)
  }

  // String escaping: replace ' with ''
  const str = String(val).replace(/'/g, "''")
  return `'${str}'`
}

// 2. Generate Schema SQL
const schemaSql = `-- =============================================================================
-- ESQUEMA POSTGRESQL PARA SUPABASE - FERRELECTRICOS VAMA / DOTA INDUSTRIAL
-- Generado automáticamente para migración desde SQLite
-- =============================================================================

-- Extensiones útiles en Supabase (opcional)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Tabla de Usuarios (Administradores)
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(100) NOT NULL UNIQUE,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role VARCHAR(50) NOT NULL DEFAULT 'admin',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2. Categorías de Productos (dota | disenarte)
CREATE TABLE IF NOT EXISTS categories (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  brand VARCHAR(50) NOT NULL DEFAULT 'dota',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3. Catálogo de Productos
CREATE TABLE IF NOT EXISTS products (
  id SERIAL PRIMARY KEY,
  slug VARCHAR(255) NOT NULL UNIQUE,
  name VARCHAR(255) NOT NULL,
  short_description TEXT,
  category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
  brand VARCHAR(50) NOT NULL DEFAULT 'dota',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_on_sale BOOLEAN NOT NULL DEFAULT FALSE,
  image_url TEXT,
  image_original_url TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  price INTEGER NOT NULL DEFAULT 0,
  alt_text VARCHAR(255),
  model_3d VARCHAR(255),
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4. Características o viñetas de cada producto
CREATE TABLE IF NOT EXISTS product_features (
  id SERIAL PRIMARY KEY,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  feature_text TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0
);

-- 5. Diapositivas destacadas del Hero / Carrusel
CREATE TABLE IF NOT EXISTS hero_slides (
  id SERIAL PRIMARY KEY,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  brand VARCHAR(50) NOT NULL DEFAULT 'dota',
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 6. Control de Visibilidad de Secciones del Sitio
CREATE TABLE IF NOT EXISTS site_sections (
  id SERIAL PRIMARY KEY,
  section_key VARCHAR(100) NOT NULL UNIQUE,
  section_name VARCHAR(255) NOT NULL,
  is_visible BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_by INTEGER REFERENCES users(id) ON DELETE SET NULL
);

-- 7. Líneas de Atención (WhatsApp y teléfono)
CREATE TABLE IF NOT EXISTS attention_lines (
  id SERIAL PRIMARY KEY,
  brand VARCHAR(50) NOT NULL,
  internal_name VARCHAR(255) NOT NULL,
  whatsapp_number VARCHAR(50),
  mobile_number VARCHAR(50),
  formatted_number VARCHAR(50),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 8. Mensajes predeterminados para WhatsApp
CREATE TABLE IF NOT EXISTS whatsapp_messages (
  id SERIAL PRIMARY KEY,
  message_text TEXT NOT NULL,
  brand VARCHAR(50) NOT NULL DEFAULT 'dota',
  is_default BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 9. Sedes y Ubicaciones ("Visítanos")
CREATE TABLE IF NOT EXISTS locations (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  address TEXT,
  city VARCHAR(100),
  department VARCHAR(100),
  latitude VARCHAR(50),
  longitude VARCHAR(50),
  google_maps_url TEXT,
  embed_map_url TEXT,
  phone VARCHAR(50),
  schedule_weekdays VARCHAR(255),
  schedule_saturdays VARCHAR(255),
  schedule_sundays VARCHAR(255),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  is_primary BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 10. Registro de Auditoría de Acciones
CREATE TABLE IF NOT EXISTS audit_logs (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  user_name VARCHAR(150),
  action VARCHAR(50) NOT NULL,
  module VARCHAR(50) NOT NULL,
  entity_type VARCHAR(100),
  entity_id INTEGER,
  details TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- =============================================================================
-- ÍNDICES DE RENDIMIENTO
-- =============================================================================
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_brand ON products(brand);
CREATE INDEX IF NOT EXISTS idx_products_order ON products(sort_order);
CREATE INDEX IF NOT EXISTS idx_products_is_active ON products(is_active);
CREATE INDEX IF NOT EXISTS idx_categories_brand ON categories(brand);
CREATE INDEX IF NOT EXISTS idx_categories_order ON categories(sort_order);
CREATE INDEX IF NOT EXISTS idx_hero_brand_order ON hero_slides(brand, sort_order);
CREATE INDEX IF NOT EXISTS idx_attention_lines_brand ON attention_lines(brand, sort_order);
CREATE INDEX IF NOT EXISTS idx_audit_logs_module ON audit_logs(module, created_at DESC);
`

const schemaFile = path.resolve(__dirname, 'server/db/supabase-schema.sql')
fs.writeFileSync(schemaFile, schemaSql, 'utf-8')
console.log(`✅ Esquema DDL guardado en: ${schemaFile}`)

// 3. Generate Complete Migration SQL (Schema + Data + Sequences)
let migrationSql = schemaSql + `\n\n-- =============================================================================
-- INSERCIÓN DE DATOS MIGRADOS DESDE SQLITE
-- =============================================================================\n\n`

for (const table of TABLE_ORDER) {
  const rows = dump[table]
  if (!rows || rows.length === 0) continue

  const cols = Object.keys(rows[0])
  const colList = cols.join(', ')

  migrationSql += `-- Datos para la tabla: ${table} (${rows.length} registros)\n`
  migrationSql += `INSERT INTO ${table} (${colList})\nVALUES\n`

  const valueRows = rows.map((row) => {
    const vals = cols.map((c) => escapeSqlVal(row[c], c, table))
    return `  (${vals.join(', ')})`
  })

  migrationSql += valueRows.join(',\n')
  migrationSql += `\nON CONFLICT (id) DO NOTHING;\n\n`

  // Reset sequence
  migrationSql += `-- Ajuste de secuencia de autoincremento para ${table}\n`
  migrationSql += `SELECT setval(pg_get_serial_sequence('${table}', 'id'), COALESCE((SELECT MAX(id) FROM ${table}), 1));\n\n`
}

const migrationFile = path.resolve(__dirname, 'server/db/supabase-migration.sql')
fs.writeFileSync(migrationFile, migrationSql, 'utf-8')
console.log(`✅ Script de migración completo guardado en: ${migrationFile}`)

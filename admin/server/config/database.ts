import pg from 'pg'
import { drizzle } from 'drizzle-orm/node-postgres'
import { createClient, SupabaseClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'
import * as schema from '../db/schema.js'

dotenv.config()

const { Pool } = pg

// Variables de entorno esperadas para Supabase y PostgreSQL
export const DATABASE_URL = process.env.DATABASE_URL || ''
export const SUPABASE_URL = process.env.SUPABASE_URL || ''
export const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || ''
export const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || ''

// Configuración de SSL: obligatorio para Supabase en producción (Render/Vercel/etc.)
const isLocal = DATABASE_URL.includes('localhost') || DATABASE_URL.includes('127.0.0.1')
const poolConfig: pg.PoolConfig = {
  connectionString: DATABASE_URL,
}

if (DATABASE_URL && !isLocal) {
  poolConfig.ssl = {
    rejectUnauthorized: false,
  }
}

// Pool de conexiones PostgreSQL
export const pool = new Pool(poolConfig)

// Instancia de Drizzle ORM configurada para PostgreSQL / Supabase
export const db = drizzle(pool, { schema })

// Cliente oficial de Supabase
export const supabase: SupabaseClient | null =
  SUPABASE_URL && (SUPABASE_SERVICE_ROLE_KEY || SUPABASE_ANON_KEY)
    ? createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY || SUPABASE_ANON_KEY)
    : null

/**
 * Inicializa las tablas e índices en PostgreSQL si no existen al arrancar la app.
 */
export async function initDb() {
  if (!DATABASE_URL) {
    console.warn('⚠️ [DB] DATABASE_URL no está configurada. La persistencia en PostgreSQL requiere esta variable.')
    return
  }

  let client: pg.PoolClient | null = null
  try {
    client = await pool.connect()
    await client.query(`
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

      CREATE TABLE IF NOT EXISTS product_features (
        id SERIAL PRIMARY KEY,
        product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
        feature_text TEXT NOT NULL,
        sort_order INTEGER NOT NULL DEFAULT 0
      );

      CREATE TABLE IF NOT EXISTS hero_slides (
        id SERIAL PRIMARY KEY,
        product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
        brand VARCHAR(50) NOT NULL DEFAULT 'dota',
        sort_order INTEGER NOT NULL DEFAULT 0,
        is_active BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS site_sections (
        id SERIAL PRIMARY KEY,
        section_key VARCHAR(100) NOT NULL UNIQUE,
        section_name VARCHAR(255) NOT NULL,
        is_visible BOOLEAN NOT NULL DEFAULT TRUE,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_by INTEGER REFERENCES users(id) ON DELETE SET NULL
      );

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

      CREATE TABLE IF NOT EXISTS whatsapp_messages (
        id SERIAL PRIMARY KEY,
        message_text TEXT NOT NULL,
        brand VARCHAR(50) NOT NULL DEFAULT 'dota',
        is_default BOOLEAN NOT NULL DEFAULT FALSE,
        is_active BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
      );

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

      CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
      CREATE INDEX IF NOT EXISTS idx_products_brand ON products(brand);
      CREATE INDEX IF NOT EXISTS idx_products_order ON products(sort_order);
      CREATE INDEX IF NOT EXISTS idx_products_is_active ON products(is_active);
      CREATE INDEX IF NOT EXISTS idx_categories_brand ON categories(brand);
      CREATE INDEX IF NOT EXISTS idx_categories_order ON categories(sort_order);
      CREATE INDEX IF NOT EXISTS idx_hero_brand_order ON hero_slides(brand, sort_order);
      CREATE INDEX IF NOT EXISTS idx_attention_lines_brand ON attention_lines(brand, sort_order);
      CREATE INDEX IF NOT EXISTS idx_audit_logs_module ON audit_logs(module, created_at DESC);
    `)
    console.log('✅ [PostgreSQL / Supabase] Esquema verificado y tablas listas.')
  } catch (error) {
    console.error('❌ [PostgreSQL / Supabase] Error al verificar/crear tablas:', error)
  } finally {
    if (client) client.release()
  }
}

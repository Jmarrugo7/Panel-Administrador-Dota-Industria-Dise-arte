import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { pool, initDb } from '../config/database.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const dumpPath = path.resolve(__dirname, '../../data/sqlite-dump.json')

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

const BOOLEAN_COLUMNS: Record<string, string[]> = {
  users: ['is_active'],
  categories: ['is_active'],
  products: ['is_active', 'is_featured', 'is_on_sale'],
  hero_slides: ['is_active'],
  site_sections: ['is_visible'],
  attention_lines: ['is_active'],
  whatsapp_messages: ['is_default', 'is_active'],
  locations: ['is_active', 'is_primary'],
}

export async function migrateData() {
  console.log('🚀 Iniciando migración de datos hacia PostgreSQL / Supabase...')

  if (!fs.existsSync(dumpPath)) {
    console.error(`❌ No se encontró el archivo de volcado: ${dumpPath}`)
    process.exit(1)
  }

  const dump = JSON.parse(fs.readFileSync(dumpPath, 'utf-8'))
  await initDb()

  const client = await pool.connect()
  try {
    for (const table of TABLE_ORDER) {
      const rows = dump[table]
      if (!Array.isArray(rows) || rows.length === 0) {
        console.log(`ℹ️ Tabla '${table}' no tiene filas para migrar.`)
        continue
      }

      console.log(`📦 Migrando ${rows.length} registros a '${table}'...`)

      const cols = Object.keys(rows[0])
      const boolCols = BOOLEAN_COLUMNS[table] || []

      for (const row of rows) {
        const values = cols.map((col) => {
          let val = row[col]
          if (boolCols.includes(col)) {
            return val === 1 || val === true || val === '1'
          }
          return val
        })

        const placeholders = cols.map((_, idx) => `$${idx + 1}`).join(', ')
        const colNames = cols.join(', ')

        const query = `
          INSERT INTO ${table} (${colNames})
          VALUES (${placeholders})
          ON CONFLICT (id) DO NOTHING;
        `

        await client.query(query, values)
      }

      // Reset sequence to MAX(id)
      await client.query(`
        SELECT setval(
          pg_get_serial_sequence('${table}', 'id'),
          COALESCE((SELECT MAX(id) FROM ${table}), 1)
        );
      `)

      console.log(`✅ Tabla '${table}' migrada y secuencia de ID sincronizada.`)
    }

    console.log('\n🎉 ¡Migración completa finalizada con éxito en PostgreSQL!')
  } catch (error) {
    console.error('❌ Error durante la migración de datos:', error)
    throw error
  } finally {
    client.release()
  }
}

// Execute directly if run via CLI
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  migrateData()
    .then(() => process.exit(0))
    .catch(() => process.exit(1))
}

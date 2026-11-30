import express from 'express'
import cors from 'cors'
import path from 'path'
import { fileURLToPath } from 'url'
import dotenv from 'dotenv'

dotenv.config()

import { initDb, pool } from './config/database.js'
import authRoutes from './routes/auth.js'
import categoriesRoutes from './routes/categories.js'
import productsRoutes from './routes/products.js'
import heroRoutes from './routes/hero.js'
import sectionsRoutes from './routes/sections.js'
import attentionLinesRoutes from './routes/attention-lines.js'
import whatsappMessagesRoutes from './routes/whatsapp-messages.js'
import locationsRoutes from './routes/locations.js'
import logsRoutes from './routes/logs.js'
import statsRoutes from './routes/stats.js'
import publicRoutes from './routes/public.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()
const PORT = process.env.PORT || 3001

// Middleware CORS adaptable para producción (Render) y desarrollo
const allowedOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',').map((o) => o.trim())
  : [
      'http://localhost:5173',
      'http://localhost:5174',
      'http://127.0.0.1:5173',
      'http://127.0.0.1:5174',
    ]

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true)
      if (
        allowedOrigins.includes('*') ||
        allowedOrigins.includes(origin) ||
        process.env.NODE_ENV === 'production'
      ) {
        return callback(null, true)
      }
      return callback(null, true)
    },
    credentials: true,
  })
)

app.use(express.json({ limit: '20mb' }))
app.use(express.urlencoded({ extended: true, limit: '20mb' }))

// Static uploads folder
const uploadsPath = path.resolve(__dirname, '../public/uploads')
app.use('/uploads', express.static(uploadsPath))

// Static assets (catalog images and 3D models)
// 1. Serve from local folder if available (e.g. local development)
const localAssetsPath = path.resolve(__dirname, '../../ferrelectricos-vama/public/assets')
app.use('/assets', express.static(localAssetsPath))

const adminAssetsPath = path.resolve(__dirname, '../public/assets')
app.use('/assets', express.static(adminAssetsPath))

// 2. In production on Render, redirect missing assets to Vercel CDN
const LANDING_URL = (process.env.LANDING_URL || 'https://dotaindustrial-disenarte.vercel.app').replace(/\/+$/, '')
app.use('/assets', (req, res) => {
  res.redirect(302, `${LANDING_URL}/assets${req.url}`)
})

// API Routes
app.use('/api/auth', authRoutes)
app.use('/api/categories', categoriesRoutes)
app.use('/api/products', productsRoutes)
app.use('/api/hero', heroRoutes)
app.use('/api/sections', sectionsRoutes)
app.use('/api/attention-lines', attentionLinesRoutes)
app.use('/api/whatsapp-messages', whatsappMessagesRoutes)
app.use('/api/locations', locationsRoutes)
app.use('/api/logs', logsRoutes)
app.use('/api/stats', statsRoutes)
app.use('/api/public', publicRoutes)

// Health check
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    database: 'postgresql',
    supabaseConnected: Boolean(process.env.SUPABASE_URL),
    time: new Date().toISOString(),
  })
})

// Serve Admin Frontend static build in production
const clientDist = path.resolve(__dirname, '../dist')
app.use('/admin', express.static(clientDist))
app.get('/admin/*', (_req, res) => {
  res.sendFile(path.join(clientDist, 'index.html'))
})
app.get('/', (_req, res) => {
  res.redirect('/admin')
})

// Start server and initialize PostgreSQL database schema
const server = app.listen(PORT, async () => {
  console.log(`\n🚀 Servidor API Administrativo corriendo en http://localhost:${PORT}`)
  console.log(`📂 Archivos subidos en: ${uploadsPath}`)
  try {
    await initDb()
  } catch (err) {
    console.error('⚠️ Error al inicializar esquema PostgreSQL:', err)
  }
})

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('🛑 Recibido SIGTERM, cerrando servidor...')
  server.close(async () => {
    await pool.end()
    process.exit(0)
  })
})

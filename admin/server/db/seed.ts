import bcrypt from 'bcryptjs'
import { db, initDb, pool } from './connection.js'
import {
  users,
  categories,
  products,
  productFeatures,
  heroSlides,
  siteSections,
  attentionLines,
  whatsappMessages,
  locations,
} from './schema.js'
import { eq } from 'drizzle-orm'
import path from 'path'
import { fileURLToPath, pathToFileURL } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

async function seed() {
  console.log('🌱 Iniciando siembra de base de datos en PostgreSQL / Supabase...')
  await initDb()

  // 1. Admin User
  const [existingAdmin] = await db.select().from(users).where(eq(users.username, 'admin')).limit(1)
  let adminId = existingAdmin?.id

  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash('admin123', 10)
    const [admin] = await db
      .insert(users)
      .values({
        username: 'admin',
        email: 'admin@dotaindustrial.com',
        passwordHash,
        role: 'superadmin',
        isActive: true,
      })
      .returning()
    adminId = admin.id
    console.log('✅ Usuario admin creado (admin / admin123)')
  } else {
    console.log('ℹ️ Usuario admin ya existe')
  }

  // 2. Site Sections
  const defaultSections = [
    { key: 'inicio', name: 'Inicio (Hero & Carrusel)', isVisible: true },
    { key: 'productos', name: 'Catálogo de Productos', isVisible: true },
    { key: 'contacto', name: '¿Por qué elegirnos? & Contacto', isVisible: true },
    { key: 'visitanos', name: 'Visítanos (Ubicación y Horarios)', isVisible: true },
  ]

  for (const s of defaultSections) {
    const [exist] = await db.select().from(siteSections).where(eq(siteSections.sectionKey, s.key)).limit(1)
    if (!exist) {
      await db.insert(siteSections).values({
        sectionKey: s.key,
        sectionName: s.name,
        isVisible: s.isVisible,
        updatedBy: adminId,
      })
    }
  }
  console.log('✅ Secciones del sitio configuradas')

  // 3. Attention Lines
  const dotaLines = [
    {
      brand: 'dota',
      internalName: 'Línea de Atención 1',
      whatsappNumber: '573126572895',
      mobileNumber: '3126572895',
      formattedNumber: '312 657 2895',
      sortOrder: 0,
    },
    {
      brand: 'dota',
      internalName: 'Línea de Atención 2',
      whatsappNumber: '573113926189',
      mobileNumber: '3113926189',
      formattedNumber: '311 392 6189',
      sortOrder: 1,
    },
    {
      brand: 'dota',
      internalName: 'Línea de Atención 3',
      whatsappNumber: '573233430176',
      mobileNumber: '3233430176',
      formattedNumber: '323 343 0176',
      sortOrder: 2,
    },
    {
      brand: 'dota',
      internalName: 'Línea de Atención 4',
      whatsappNumber: '573042448695',
      mobileNumber: '3042448695',
      formattedNumber: '304 244 8695',
      sortOrder: 3,
    },
    {
      brand: 'disenarte',
      internalName: 'Línea Principal Diseñarte',
      whatsappNumber: '573245516942',
      mobileNumber: '3245516942',
      formattedNumber: '324 551 6942',
      sortOrder: 0,
    },
  ]

  for (const line of dotaLines) {
    const [exist] = await db
      .select()
      .from(attentionLines)
      .where(eq(attentionLines.whatsappNumber, line.whatsappNumber))
      .limit(1)
    if (!exist) {
      await db.insert(attentionLines).values(line)
    }
  }
  console.log('✅ Líneas de atención configuradas')

  // 4. Predefined WhatsApp Messages
  const messages = [
    {
      brand: 'dota',
      messageText: '¡Hola! Me comunico desde la página web de Dota Industrial. Quisiera solicitar más información y asesoría sobre sus herramientas y equipos.',
      isDefault: true,
    },
    {
      brand: 'dota',
      messageText: 'Hola, deseo cotizar este producto.',
      isDefault: false,
    },
    {
      brand: 'dota',
      messageText: '¡Hola Dota Industrial! Me gustaría solicitar asesoría especializada para mi proyecto.',
      isDefault: false,
    },
    {
      brand: 'disenarte',
      messageText: '¡Hola! Me comunico desde la página web de Diseñarte. Quisiera consultar y cotizar un diseño personalizado de bordado o estampado.',
      isDefault: true,
    },
    {
      brand: 'disenarte',
      messageText: 'Hola Diseñarte, vi este producto en su página web y me interesa cotizarlo.',
      isDefault: false,
    },
  ]

  for (const m of messages) {
    const [exist] = await db
      .select()
      .from(whatsappMessages)
      .where(eq(whatsappMessages.messageText, m.messageText))
      .limit(1)
    if (!exist) {
      await db.insert(whatsappMessages).values(m)
    }
  }
  console.log('✅ Mensajes de WhatsApp configurados')

  // 5. Locations ("Visítanos")
  const defaultLocation = {
    name: 'Sede Principal - Dota Industrial',
    address: '20 de Julio',
    city: 'Cartagena de Indias',
    department: 'Bolívar',
    latitude: '10.3736781',
    longitude: '-75.5013732',
    googleMapsUrl: 'https://www.google.com/maps/place/dotaindustrial+sas/@10.3737214,-75.5019221,19z/data=!4m6!3m5!1s0x8ef6270024242a49:0xd49732c234ce3134!8m2!3d10.3736781!4d-75.5013732!16s%2Fg%2F11xff3n18f?entry=ttu',
    embedMapUrl: 'https://www.google.com/maps?q=10.3736781,-75.5013732&z=17&output=embed',
    phone: '312 657 2895',
    scheduleWeekdays: '7:00 a. m. – 5:00 p. m.',
    scheduleSaturdays: '7:00 a. m. – 3:00 p. m.',
    scheduleSundays: 'Cerrado',
    isActive: true,
    isPrimary: true,
  }

  const [existLoc] = await db.select().from(locations).limit(1)
  if (!existLoc) {
    await db.insert(locations).values(defaultLocation)
    console.log('✅ Ubicación principal creada')
  }

  // 6. Categories & Products from existing data
  try {
    const productsPath = path.resolve(__dirname, '../../../ferrelectricos-vama/src/data/products.ts')
    const disenProductsPath = path.resolve(__dirname, '../../../ferrelectricos-vama/src/data/disenProducts.ts')

    // Dynamically import products and categories via file:// URL
    const { PRODUCTS } = await import(pathToFileURL(productsPath).href)
    const { DISEN_PRODUCTS } = await import(pathToFileURL(disenProductsPath).href)

    // Map Dota categories
    const dotaCategoryNames = [
      'Herramientas',
      'Soldadura',
      'Seguridad',
      'Dotación',
      'Vial y emergencia',
      'Salud y primeros auxilios',
      'Alturas e izaje',
      'Aseo y almacenamiento',
    ]

    const catMap = new Map<string, number>()

    for (let i = 0; i < dotaCategoryNames.length; i++) {
      const name = dotaCategoryNames[i]
      let [cat] = await db
        .select()
        .from(categories)
        .where(eq(categories.name, name))
        .limit(1)

      if (!cat) {
        ;[cat] = await db
          .insert(categories)
          .values({
            name,
            brand: 'dota',
            sortOrder: i,
            isActive: true,
          })
          .returning()
      }
      catMap.set(name, cat.id)
    }

    // Map Diseñarte categories
    const disenCategoryNames = [
      'Ropa personalizada',
      'Bordados',
      'Artículos personalizados',
      'Publicidad y señalización',
      'Accesorios',
    ]

    for (let i = 0; i < disenCategoryNames.length; i++) {
      const name = disenCategoryNames[i]
      let [cat] = await db
        .select()
        .from(categories)
        .where(eq(categories.name, name))
        .limit(1)

      if (!cat) {
        ;[cat] = await db
          .insert(categories)
          .values({
            name,
            brand: 'disenarte',
            sortOrder: i,
            isActive: true,
          })
          .returning()
      }
      catMap.set(`disen_${name}`, cat.id)
    }

    console.log('✅ Categorías sembradas')

    // Seed Dota Products
    let dotaCount = 0
    let heroSlideOrder = 0

    for (let i = 0; i < PRODUCTS.length; i++) {
      const p = PRODUCTS[i]
      const catId = catMap.get(p.category) || null

      let [prod] = await db.select().from(products).where(eq(products.slug, p.id)).limit(1)

      if (!prod) {
        ;[prod] = await db
          .insert(products)
          .values({
            slug: p.id,
            name: p.name,
            shortDescription: p.description,
            categoryId: catId,
            brand: 'dota',
            isActive: true,
            isFeatured: Boolean(p.featured),
            isOnSale: false,
            imageUrl: `/assets/products/${p.id}.png`,
            sortOrder: i,
            price: p.price || 0,
            altText: p.alt || p.name,
            model3d: p.model || null,
          })
          .returning()

        // Insert features
        if (Array.isArray(p.features)) {
          for (let fIdx = 0; fIdx < p.features.length; fIdx++) {
            await db.insert(productFeatures).values({
              productId: prod.id,
              featureText: p.features[fIdx],
              sortOrder: fIdx,
            })
          }
        }

        dotaCount++
      }

      // Hero slide if inCarousel
      if (p.inCarousel) {
        const [slideExist] = await db
          .select()
          .from(heroSlides)
          .where(eq(heroSlides.productId, prod.id))
          .limit(1)
        if (!slideExist) {
          await db.insert(heroSlides).values({
            productId: prod.id,
            brand: 'dota',
            sortOrder: heroSlideOrder++,
            isActive: true,
          })
        }
      }
    }
    console.log(`✅ ${dotaCount} productos de Dota Industrial sembrados`)

    // Seed Diseñarte Products
    let disenCount = 0
    let disenHeroOrder = 0

    for (let i = 0; i < DISEN_PRODUCTS.length; i++) {
      const p = DISEN_PRODUCTS[i]
      const catId = catMap.get(`disen_${p.category}`) || null

      let [prod] = await db.select().from(products).where(eq(products.slug, p.id)).limit(1)

      if (!prod) {
        ;[prod] = await db
          .insert(products)
          .values({
            slug: p.id,
            name: p.name,
            shortDescription: p.description,
            categoryId: catId,
            brand: 'disenarte',
            isActive: true,
            isFeatured: Boolean(p.featured),
            isOnSale: false,
            imageUrl: p.image || `/assets/products/disenarte-${p.id}.png`,
            sortOrder: i,
            price: p.price || 0,
            altText: p.alt || p.name,
            model3d: null,
          })
          .returning()

        // Insert features
        if (Array.isArray(p.features)) {
          for (let fIdx = 0; fIdx < p.features.length; fIdx++) {
            await db.insert(productFeatures).values({
              productId: prod.id,
              featureText: p.features[fIdx],
              sortOrder: fIdx,
            })
          }
        }

        disenCount++
      }

      // Hero slide if inCarousel
      if (p.inCarousel) {
        const [slideExist] = await db
          .select()
          .from(heroSlides)
          .where(eq(heroSlides.productId, prod.id))
          .limit(1)
        if (!slideExist) {
          await db.insert(heroSlides).values({
            productId: prod.id,
            brand: 'disenarte',
            sortOrder: disenHeroOrder++,
            isActive: true,
          })
        }
      }
    }
    console.log(`✅ ${disenCount} productos de Diseñarte sembrados`)
  } catch (err) {
    console.error('Error al importar productos de data existente:', err)
  }

  // Sincronizar secuencias de autoincremento en PostgreSQL
  try {
    const tables = ['users', 'categories', 'products', 'product_features', 'hero_slides', 'site_sections', 'attention_lines', 'whatsapp_messages', 'locations', 'audit_logs']
    const client = await pool.connect()
    try {
      for (const t of tables) {
        await client.query(`SELECT setval(pg_get_serial_sequence('${t}', 'id'), COALESCE((SELECT MAX(id) FROM ${t}), 1));`)
      }
    } finally {
      client.release()
    }
  } catch (seqErr) {
    console.warn('Advertencia al sincronizar secuencias:', seqErr)
  }

  console.log('\n🎉 ¡Siembra completada con éxito!')
  await pool.end()
  process.exit(0)
}

seed().catch(async (err) => {
  console.error('Error fatal durante la siembra:', err)
  await pool.end().catch(() => {})
  process.exit(1)
})

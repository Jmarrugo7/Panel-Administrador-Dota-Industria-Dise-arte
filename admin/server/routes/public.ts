import { Router, Response, Request } from 'express'
import { db } from '../db/connection.js'
import {
  categories,
  products,
  productFeatures,
  heroSlides,
  siteSections,
  attentionLines,
  whatsappMessages,
  locations,
} from '../db/schema.js'
import { eq, and, asc, desc } from 'drizzle-orm'

const router = Router()

// GET /api/public/categories?brand=dota
router.get('/categories', async (req: Request, res: Response) => {
  try {
    const brand = (req.query.brand as string) || 'dota'
    const list = await db
      .select({
        id: categories.id,
        name: categories.name,
        description: categories.description,
        sortOrder: categories.sortOrder,
      })
      .from(categories)
      .where(and(eq(categories.brand, brand), eq(categories.isActive, true)))
      .orderBy(asc(categories.sortOrder), asc(categories.id))

    return res.json(list)
  } catch (error: any) {
    return res.status(500).json({ error: error.message })
  }
})

// GET /api/public/products?brand=dota
router.get('/products', async (req: Request, res: Response) => {
  try {
    const brand = (req.query.brand as string) || 'dota'

    const prods = await db
      .select({
        id: products.slug, // Landing uses slug as id
        dbId: products.id,
        name: products.name,
        description: products.shortDescription,
        category: categories.name,
        categoryId: products.categoryId,
        price: products.price,
        featured: products.isFeatured,
        onSale: products.isOnSale,
        alt: products.altText,
        imageUrl: products.imageUrl,
        sortOrder: products.sortOrder,
        model: products.model3d,
      })
      .from(products)
      .leftJoin(categories, eq(products.categoryId, categories.id))
      .where(and(eq(products.brand, brand), eq(products.isActive, true)))
      .orderBy(asc(products.sortOrder), asc(products.id))

    // Fetch features in batch
    const allFeatures = await db
      .select()
      .from(productFeatures)
      .orderBy(asc(productFeatures.sortOrder))

    const featuresByProductId = new Map<number, string[]>()
    for (const f of allFeatures) {
      if (!featuresByProductId.has(f.productId)) {
        featuresByProductId.set(f.productId, [])
      }
      featuresByProductId.get(f.productId)!.push(f.featureText)
    }

    const result = prods.map((p) => ({
      id: p.id,
      name: p.name,
      description: p.description || '',
      category: p.category || 'General',
      price: p.price,
      featured: p.featured,
      onSale: p.onSale,
      alt: p.alt || p.name,
      image: p.imageUrl || (brand === 'dota' ? `/assets/products/${p.id}.png` : `/assets/products/disenarte-${p.id}.png`),
      features: featuresByProductId.get(p.dbId) || [],
      model: p.model || undefined,
    }))

    return res.json(result)
  } catch (error: any) {
    return res.status(500).json({ error: error.message })
  }
})

// GET /api/public/hero?brand=dota
router.get('/hero', async (req: Request, res: Response) => {
  try {
    const brand = (req.query.brand as string) || 'dota'

    const slides = await db
      .select({
        id: products.slug,
        dbId: products.id,
        name: products.name,
        description: products.shortDescription,
        category: categories.name,
        price: products.price,
        featured: products.isFeatured,
        alt: products.altText,
        imageUrl: products.imageUrl,
        model: products.model3d,
        sortOrder: heroSlides.sortOrder,
      })
      .from(heroSlides)
      .innerJoin(products, eq(heroSlides.productId, products.id))
      .leftJoin(categories, eq(products.categoryId, categories.id))
      .where(
        and(
          eq(heroSlides.brand, brand),
          eq(heroSlides.isActive, true),
          eq(products.isActive, true)
        )
      )
      .orderBy(asc(heroSlides.sortOrder), asc(heroSlides.id))

    // Get features
    const allFeatures = await db.select().from(productFeatures).orderBy(asc(productFeatures.sortOrder))
    const featuresMap = new Map<number, string[]>()
    for (const f of allFeatures) {
      if (!featuresMap.has(f.productId)) featuresMap.set(f.productId, [])
      featuresMap.get(f.productId)!.push(f.featureText)
    }

    const items = slides.map((p) => ({
      id: p.id,
      name: p.name,
      description: p.description || '',
      category: p.category || 'General',
      price: p.price,
      featured: p.featured,
      alt: p.alt || p.name,
      image: p.imageUrl || (brand === 'dota' ? `/assets/products/${p.id}.png` : `/assets/products/disenarte-${p.id}.png`),
      features: featuresMap.get(p.dbId) || [],
      inCarousel: true,
      model: p.model || undefined,
    }))

    return res.json(items)
  } catch (error: any) {
    return res.status(500).json({ error: error.message })
  }
})

// GET /api/public/sections
router.get('/sections', async (_req: Request, res: Response) => {
  try {
    const list = await db.select().from(siteSections)
    const map: Record<string, boolean> = {}
    for (const s of list) {
      map[s.sectionKey] = s.isVisible
    }
    return res.json(map)
  } catch (error: any) {
    return res.status(500).json({ error: error.message })
  }
})

// GET /api/public/attention-lines?brand=dota
router.get('/attention-lines', async (req: Request, res: Response) => {
  try {
    const brand = (req.query.brand as string) || 'dota'
    const list = await db
      .select({
        id: attentionLines.internalName,
        label: attentionLines.internalName,
        number: attentionLines.whatsappNumber,
        formatted: attentionLines.formattedNumber,
        mobile: attentionLines.mobileNumber,
      })
      .from(attentionLines)
      .where(and(eq(attentionLines.brand, brand), eq(attentionLines.isActive, true)))
      .orderBy(asc(attentionLines.sortOrder))

    return res.json(list)
  } catch (error: any) {
    return res.status(500).json({ error: error.message })
  }
})

// GET /api/public/whatsapp?brand=dota
router.get('/whatsapp', async (req: Request, res: Response) => {
  try {
    const brand = (req.query.brand as string) || 'dota'
    const [msg] = await db
      .select()
      .from(whatsappMessages)
      .where(and(eq(whatsappMessages.brand, brand), eq(whatsappMessages.isActive, true)))
      .orderBy(desc(whatsappMessages.isDefault), desc(whatsappMessages.id))
      .limit(1)

    return res.json({
      message: msg?.messageText || '¡Hola! Quisiera solicitar información.',
    })
  } catch (error: any) {
    return res.status(500).json({ error: error.message })
  }
})

// GET /api/public/locations
router.get('/locations', async (_req: Request, res: Response) => {
  try {
    const [primary] = await db
      .select()
      .from(locations)
      .where(and(eq(locations.isActive, true), eq(locations.isPrimary, true)))
      .limit(1)

    const all = await db
      .select()
      .from(locations)
      .where(eq(locations.isActive, true))
      .orderBy(desc(locations.isPrimary), asc(locations.id))

    return res.json({
      primary: primary || all[0] || null,
      locations: all,
    })
  } catch (error: any) {
    return res.status(500).json({ error: error.message })
  }
})

export default router

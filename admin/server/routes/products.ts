import { Router, Response } from 'express'
import { db } from '../db/connection.js'
import { products, productFeatures, categories } from '../db/schema.js'
import { eq, asc, sql, and, desc } from 'drizzle-orm'
import { requireAuth, AuthRequest } from '../middleware/auth.js'
import { upload, uploadDir } from '../middleware/upload.js'
import { processProductImage } from '../services/image-processor.js'
import { logAction } from '../services/logger.js'

const router = Router()

// GET /api/products?brand=dota&category=1&search=...
router.get('/', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const brand = (req.query.brand as string) || 'dota'
    const categoryId = req.query.category ? parseInt(req.query.category as string) : undefined
    const search = req.query.search ? (req.query.search as string).toLowerCase().trim() : undefined

    let query = db
      .select({
        id: products.id,
        slug: products.slug,
        name: products.name,
        shortDescription: products.shortDescription,
        categoryId: products.categoryId,
        categoryName: categories.name,
        brand: products.brand,
        isActive: products.isActive,
        isFeatured: products.isFeatured,
        isOnSale: products.isOnSale,
        imageUrl: products.imageUrl,
        imageOriginalUrl: products.imageOriginalUrl,
        sortOrder: products.sortOrder,
        price: products.price,
        altText: products.altText,
        model3d: products.model3d,
        createdAt: products.createdAt,
        updatedAt: products.updatedAt,
      })
      .from(products)
      .leftJoin(categories, eq(products.categoryId, categories.id))
      .where(eq(products.brand, brand))
      .$dynamic()

    const allProducts = await query.orderBy(asc(products.sortOrder), asc(products.id))

    // Filter in-memory if search or category is present
    let filtered = allProducts
    if (categoryId) {
      filtered = filtered.filter((p) => p.categoryId === categoryId)
    }
    if (search) {
      filtered = filtered.filter(
        (p) =>
          p.name.toLowerCase().includes(search) ||
          (p.shortDescription && p.shortDescription.toLowerCase().includes(search)) ||
          p.slug.toLowerCase().includes(search)
      )
    }

    return res.json(filtered)
  } catch (error: any) {
    console.error('Error fetching products:', error)
    return res.status(500).json({ error: error.message })
  }
})

// GET /api/products/:id
router.get('/:id', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const id = parseInt(String(req.params.id), 10)
    const [prod] = await db.select().from(products).where(eq(products.id, id)).limit(1)
    if (!prod) return res.status(404).json({ error: 'Producto no encontrado' })

    const features = await db
      .select()
      .from(productFeatures)
      .where(eq(productFeatures.productId, id))
      .orderBy(asc(productFeatures.sortOrder))

    return res.json({
      ...prod,
      features: features.map((f) => f.featureText),
    })
  } catch (error: any) {
    return res.status(500).json({ error: error.message })
  }
})

// POST /api/products
router.post('/', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const {
      name,
      shortDescription,
      categoryId,
      brand = 'dota',
      isActive = true,
      isFeatured = false,
      isOnSale = false,
      imageUrl,
      imageOriginalUrl,
      price = 0,
      altText,
      model3d,
      features = [],
    } = req.body

    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'El nombre del producto es obligatorio' })
    }

    // Generate unique slug
    const baseSlug = name
      .toLowerCase()
      .trim()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')

    let uniqueSlug = baseSlug || `prod-${Date.now()}`
    let counter = 1
    while (true) {
      const [existing] = await db.select().from(products).where(eq(products.slug, uniqueSlug)).limit(1)
      if (!existing) break
      uniqueSlug = `${baseSlug}-${counter}`
      counter++
    }

    // Get max sort_order
    const [maxOrder] = await db
      .select({ max: sql<number>`coalesce(max(${products.sortOrder}), -1)::int` })
      .from(products)
      .where(eq(products.brand, brand))

    const newOrder = (maxOrder?.max ?? -1) + 1

    const [created] = await db
      .insert(products)
      .values({
        slug: uniqueSlug,
        name: name.trim(),
        shortDescription: shortDescription?.trim() || null,
        categoryId: categoryId ? Number(categoryId) : null,
        brand,
        isActive: Boolean(isActive),
        isFeatured: Boolean(isFeatured),
        isOnSale: Boolean(isOnSale),
        imageUrl: imageUrl || null,
        imageOriginalUrl: imageOriginalUrl || null,
        sortOrder: newOrder,
        price: Number(price) || 0,
        altText: altText?.trim() || name.trim(),
        model3d: model3d || null,
        updatedAt: new Date().toISOString(),
      })
      .returning()

    // Insert features
    if (Array.isArray(features) && features.length > 0) {
      for (let i = 0; i < features.length; i++) {
        if (features[i] && features[i].trim()) {
          await db.insert(productFeatures).values({
            productId: created.id,
            featureText: features[i].trim(),
            sortOrder: i,
          })
        }
      }
    }

    await logAction({
      userId: req.user?.id,
      userName: req.user?.username,
      action: 'CREATE',
      module: 'PRODUCTS',
      entityId: created.id,
      details: { name: created.name, slug: created.slug },
    })

    return res.status(201).json(created)
  } catch (error: any) {
    return res.status(500).json({ error: error.message })
  }
})

// PUT /api/products/:id
router.put('/:id', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const id = parseInt(String(req.params.id), 10)
    const {
      name,
      shortDescription,
      categoryId,
      brand,
      isActive,
      isFeatured,
      isOnSale,
      imageUrl,
      imageOriginalUrl,
      sortOrder,
      price,
      altText,
      model3d,
      features,
    } = req.body

    const [existing] = await db.select().from(products).where(eq(products.id, id)).limit(1)
    if (!existing) return res.status(404).json({ error: 'Producto no encontrado' })

    const updateData: Partial<typeof products.$inferInsert> = {
      updatedAt: new Date().toISOString(),
    }

    if (name !== undefined) updateData.name = name.trim()
    if (shortDescription !== undefined) updateData.shortDescription = shortDescription?.trim() || null
    if (categoryId !== undefined) updateData.categoryId = categoryId ? Number(categoryId) : null
    if (brand !== undefined) updateData.brand = brand
    if (isActive !== undefined) updateData.isActive = Boolean(isActive)
    if (isFeatured !== undefined) updateData.isFeatured = Boolean(isFeatured)
    if (isOnSale !== undefined) updateData.isOnSale = Boolean(isOnSale)
    if (imageUrl !== undefined) updateData.imageUrl = imageUrl
    if (imageOriginalUrl !== undefined) updateData.imageOriginalUrl = imageOriginalUrl
    if (sortOrder !== undefined) updateData.sortOrder = Number(sortOrder)
    if (price !== undefined) updateData.price = Number(price)
    if (altText !== undefined) updateData.altText = altText?.trim() || null
    if (model3d !== undefined) updateData.model3d = model3d

    const [updated] = await db
      .update(products)
      .set(updateData)
      .where(eq(products.id, id))
      .returning()

    // Update features if provided
    if (Array.isArray(features)) {
      await db.delete(productFeatures).where(eq(productFeatures.productId, id))
      for (let i = 0; i < features.length; i++) {
        if (features[i] && features[i].trim()) {
          await db.insert(productFeatures).values({
            productId: id,
            featureText: features[i].trim(),
            sortOrder: i,
          })
        }
      }
    }

    await logAction({
      userId: req.user?.id,
      userName: req.user?.username,
      action: 'UPDATE',
      module: 'PRODUCTS',
      entityId: id,
      details: updateData,
    })

    return res.json(updated)
  } catch (error: any) {
    return res.status(500).json({ error: error.message })
  }
})

// POST /api/products/upload-image (handles image upload, sharp background removal & fallback)
router.post('/upload-image', requireAuth, upload.single('image'), async (req: AuthRequest, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No se subió ningún archivo' })
    }

    const baseName = `${Date.now()}_${Math.round(Math.random() * 1e6)}`
    const originalRelativeUrl = `/uploads/${req.file.filename}`

    // Process image: remove background & optimize
    const result = await processProductImage(req.file.path, uploadDir, baseName)

    const processedRelativeUrl = `/uploads/${result.processedFileName}`

    return res.json({
      success: true,
      imageUrl: processedRelativeUrl,
      imageOriginalUrl: originalRelativeUrl,
      bgRemoved: result.success,
      fileInfo: {
        width: result.width,
        height: result.height,
        sizeBytes: result.sizeBytes,
        format: result.format,
      },
      warning: result.error || null,
    })
  } catch (error: any) {
    console.error('Upload processing error:', error)
    return res.status(500).json({ error: error.message || 'Error al procesar la imagen' })
  }
})

// PUT /api/products/batch/reorder
router.put('/batch/reorder', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const { orderedIds } = req.body as { orderedIds: number[] }

    if (!Array.isArray(orderedIds)) {
      return res.status(400).json({ error: 'orderedIds debe ser un array de IDs' })
    }

    for (let i = 0; i < orderedIds.length; i++) {
      await db
        .update(products)
        .set({ sortOrder: i, updatedAt: new Date().toISOString() })
        .where(eq(products.id, orderedIds[i]))
    }

    await logAction({
      userId: req.user?.id,
      userName: req.user?.username,
      action: 'REORDER',
      module: 'PRODUCTS',
      details: { count: orderedIds.length },
    })

    return res.json({ message: 'Orden de productos actualizado exitosamente' })
  } catch (error: any) {
    return res.status(500).json({ error: error.message })
  }
})

// DELETE /api/products/:id
router.delete('/:id', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const id = parseInt(String(req.params.id), 10)
    const [existing] = await db.select().from(products).where(eq(products.id, id)).limit(1)
    if (!existing) return res.status(404).json({ error: 'Producto no encontrado' })

    await db.delete(products).where(eq(products.id, id))

    await logAction({
      userId: req.user?.id,
      userName: req.user?.username,
      action: 'DELETE',
      module: 'PRODUCTS',
      entityId: id,
      details: { name: existing.name, slug: existing.slug },
    })

    return res.json({ message: 'Producto eliminado exitosamente' })
  } catch (error: any) {
    return res.status(500).json({ error: error.message })
  }
})

export default router

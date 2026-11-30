import { Router, Response } from 'express'
import { db } from '../db/connection.js'
import { heroSlides, products, categories } from '../db/schema.js'
import { eq, asc, sql, and } from 'drizzle-orm'
import { requireAuth, AuthRequest } from '../middleware/auth.js'
import { logAction } from '../services/logger.js'

const router = Router()

// GET /api/hero?brand=dota
router.get('/', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const brand = (req.query.brand as string) || 'dota'

    const slides = await db
      .select({
        id: heroSlides.id,
        productId: heroSlides.productId,
        brand: heroSlides.brand,
        sortOrder: heroSlides.sortOrder,
        isActive: heroSlides.isActive,
        createdAt: heroSlides.createdAt,
        productName: products.name,
        productSlug: products.slug,
        productImage: products.imageUrl,
        productCategory: categories.name,
        productActive: products.isActive,
      })
      .from(heroSlides)
      .innerJoin(products, eq(heroSlides.productId, products.id))
      .leftJoin(categories, eq(products.categoryId, categories.id))
      .where(eq(heroSlides.brand, brand))
      .orderBy(asc(heroSlides.sortOrder), asc(heroSlides.id))

    return res.json(slides)
  } catch (error: any) {
    return res.status(500).json({ error: error.message })
  }
})

// POST /api/hero
router.post('/', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const { productId, brand = 'dota' } = req.body

    if (!productId) {
      return res.status(400).json({ error: 'productId es requerido' })
    }

    // Check if already in hero
    const [existing] = await db
      .select()
      .from(heroSlides)
      .where(and(eq(heroSlides.productId, Number(productId)), eq(heroSlides.brand, brand)))
      .limit(1)

    if (existing) {
      return res.status(400).json({ error: 'Este producto ya está incluido en el Hero' })
    }

    // Get max sort_order
    const [maxOrder] = await db
      .select({ max: sql<number>`coalesce(max(${heroSlides.sortOrder}), -1)::int` })
      .from(heroSlides)
      .where(eq(heroSlides.brand, brand))

    const newOrder = (maxOrder?.max ?? -1) + 1

    const [created] = await db
      .insert(heroSlides)
      .values({
        productId: Number(productId),
        brand,
        sortOrder: newOrder,
        isActive: true,
      })
      .returning()

    await logAction({
      userId: req.user?.id,
      userName: req.user?.username,
      action: 'CREATE',
      module: 'HERO',
      entityId: created.id,
      details: { productId, brand },
    })

    return res.status(201).json(created)
  } catch (error: any) {
    return res.status(500).json({ error: error.message })
  }
})

// PUT /api/hero/:id (toggle or update)
router.put('/:id', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const id = parseInt(String(req.params.id), 10)
    const { isActive, sortOrder } = req.body

    const [existing] = await db.select().from(heroSlides).where(eq(heroSlides.id, id)).limit(1)
    if (!existing) return res.status(404).json({ error: 'Slide no encontrado' })

    const updateData: Partial<typeof heroSlides.$inferInsert> = {}
    if (isActive !== undefined) updateData.isActive = Boolean(isActive)
    if (sortOrder !== undefined) updateData.sortOrder = Number(sortOrder)

    const [updated] = await db.update(heroSlides).set(updateData).where(eq(heroSlides.id, id)).returning()

    await logAction({
      userId: req.user?.id,
      userName: req.user?.username,
      action: 'UPDATE',
      module: 'HERO',
      entityId: id,
      details: updateData,
    })

    return res.json(updated)
  } catch (error: any) {
    return res.status(500).json({ error: error.message })
  }
})

// PUT /api/hero/batch/reorder
router.put('/batch/reorder', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const { orderedIds } = req.body as { orderedIds: number[] }

    if (!Array.isArray(orderedIds)) {
      return res.status(400).json({ error: 'orderedIds debe ser un array de IDs' })
    }

    for (let i = 0; i < orderedIds.length; i++) {
      await db
        .update(heroSlides)
        .set({ sortOrder: i })
        .where(eq(heroSlides.id, orderedIds[i]))
    }

    await logAction({
      userId: req.user?.id,
      userName: req.user?.username,
      action: 'REORDER',
      module: 'HERO',
      details: { count: orderedIds.length },
    })

    return res.json({ message: 'Orden de slides actualizado exitosamente' })
  } catch (error: any) {
    return res.status(500).json({ error: error.message })
  }
})

// DELETE /api/hero/:id
router.delete('/:id', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const id = parseInt(String(req.params.id), 10)
    const [existing] = await db.select().from(heroSlides).where(eq(heroSlides.id, id)).limit(1)
    if (!existing) return res.status(404).json({ error: 'Slide no encontrado' })

    await db.delete(heroSlides).where(eq(heroSlides.id, id))

    await logAction({
      userId: req.user?.id,
      userName: req.user?.username,
      action: 'DELETE',
      module: 'HERO',
      entityId: id,
      details: { productId: existing.productId },
    })

    return res.json({ message: 'Slide removido del Hero exitosamente' })
  } catch (error: any) {
    return res.status(500).json({ error: error.message })
  }
})

export default router

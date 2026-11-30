import { Router, Response } from 'express'
import { db } from '../db/connection.js'
import { categories, products } from '../db/schema.js'
import { eq, asc, sql, and } from 'drizzle-orm'
import { requireAuth, AuthRequest } from '../middleware/auth.js'
import { logAction } from '../services/logger.js'

const router = Router()

// GET /api/categories?brand=dota
router.get('/', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const brand = (req.query.brand as string) || 'dota'

    // Get categories with count of associated products
    const cats = await db
      .select({
        id: categories.id,
        name: categories.name,
        description: categories.description,
        brand: categories.brand,
        isActive: categories.isActive,
        sortOrder: categories.sortOrder,
        createdAt: categories.createdAt,
        updatedAt: categories.updatedAt,
        productCount: sql<number>`count(${products.id})::int`.as('product_count'),
      })
      .from(categories)
      .leftJoin(products, eq(categories.id, products.categoryId))
      .where(eq(categories.brand, brand))
      .groupBy(categories.id)
      .orderBy(asc(categories.sortOrder), asc(categories.id))

    return res.json(cats)
  } catch (error: any) {
    console.error('Error fetching categories:', error)
    return res.status(500).json({ error: error.message })
  }
})

// GET /api/categories/:id
router.get('/:id', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const id = parseInt(String(req.params.id), 10)
    const [cat] = await db.select().from(categories).where(eq(categories.id, id)).limit(1)
    if (!cat) return res.status(404).json({ error: 'Categoría no encontrada' })
    return res.json(cat)
  } catch (error: any) {
    return res.status(500).json({ error: error.message })
  }
})

// POST /api/categories
router.post('/', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const { name, description, brand = 'dota', isActive = true } = req.body

    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'El nombre de la categoría es obligatorio' })
    }

    // Get max sort_order
    const [maxOrder] = await db
      .select({ max: sql<number>`coalesce(max(${categories.sortOrder}), -1)::int` })
      .from(categories)
      .where(eq(categories.brand, brand))

    const newOrder = (maxOrder?.max ?? -1) + 1

    const [created] = await db
      .insert(categories)
      .values({
        name: name.trim(),
        description: description?.trim() || null,
        brand,
        isActive: Boolean(isActive),
        sortOrder: newOrder,
        updatedAt: new Date().toISOString(),
      })
      .returning()

    await logAction({
      userId: req.user?.id,
      userName: req.user?.username,
      action: 'CREATE',
      module: 'CATEGORIES',
      entityId: created.id,
      details: { name: created.name, brand: created.brand },
    })

    return res.status(201).json(created)
  } catch (error: any) {
    return res.status(500).json({ error: error.message })
  }
})

// PUT /api/categories/:id
router.put('/:id', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const id = parseInt(String(req.params.id), 10)
    const { name, description, isActive, sortOrder, brand } = req.body

    const [existing] = await db.select().from(categories).where(eq(categories.id, id)).limit(1)
    if (!existing) return res.status(404).json({ error: 'Categoría no encontrada' })

    const updateData: Partial<typeof categories.$inferInsert> = {
      updatedAt: new Date().toISOString(),
    }

    if (name !== undefined) updateData.name = name.trim()
    if (description !== undefined) updateData.description = description?.trim() || null
    if (isActive !== undefined) updateData.isActive = Boolean(isActive)
    if (sortOrder !== undefined) updateData.sortOrder = Number(sortOrder)
    if (brand !== undefined) updateData.brand = brand

    const [updated] = await db
      .update(categories)
      .set(updateData)
      .where(eq(categories.id, id))
      .returning()

    await logAction({
      userId: req.user?.id,
      userName: req.user?.username,
      action: 'UPDATE',
      module: 'CATEGORIES',
      entityId: id,
      details: updateData,
    })

    return res.json(updated)
  } catch (error: any) {
    return res.status(500).json({ error: error.message })
  }
})

// PUT /api/categories/reorder (Drag & Drop)
router.put('/batch/reorder', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const { orderedIds } = req.body as { orderedIds: number[] }

    if (!Array.isArray(orderedIds)) {
      return res.status(400).json({ error: 'orderedIds debe ser un array de IDs' })
    }

    for (let i = 0; i < orderedIds.length; i++) {
      await db
        .update(categories)
        .set({ sortOrder: i, updatedAt: new Date().toISOString() })
        .where(eq(categories.id, orderedIds[i]))
    }

    await logAction({
      userId: req.user?.id,
      userName: req.user?.username,
      action: 'REORDER',
      module: 'CATEGORIES',
      details: { count: orderedIds.length },
    })

    return res.json({ message: 'Orden actualizado exitosamente' })
  } catch (error: any) {
    return res.status(500).json({ error: error.message })
  }
})

// DELETE /api/categories/:id
router.delete('/:id', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const id = parseInt(String(req.params.id), 10)
    const [existing] = await db.select().from(categories).where(eq(categories.id, id)).limit(1)
    if (!existing) return res.status(404).json({ error: 'Categoría no encontrada' })

    // Check if products are assigned
    const [assigned] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(products)
      .where(eq(products.categoryId, id))

    if (assigned && assigned.count > 0) {
      return res.status(400).json({
        error: `No se puede eliminar la categoría porque tiene ${assigned.count} producto(s) asociado(s). Reasigna los productos o desactiva la categoría.`,
      })
    }

    await db.delete(categories).where(eq(categories.id, id))

    await logAction({
      userId: req.user?.id,
      userName: req.user?.username,
      action: 'DELETE',
      module: 'CATEGORIES',
      entityId: id,
      details: { name: existing.name },
    })

    return res.json({ message: 'Categoría eliminada exitosamente' })
  } catch (error: any) {
    return res.status(500).json({ error: error.message })
  }
})

export default router

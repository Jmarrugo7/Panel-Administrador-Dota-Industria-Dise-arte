import { Router, Response } from 'express'
import { db } from '../db/connection.js'
import { siteSections } from '../db/schema.js'
import { eq, asc } from 'drizzle-orm'
import { requireAuth, AuthRequest } from '../middleware/auth.js'
import { logAction } from '../services/logger.js'

const router = Router()

// GET /api/sections
router.get('/', requireAuth, async (_req: AuthRequest, res: Response) => {
  try {
    const list = await db.select().from(siteSections).orderBy(asc(siteSections.id))
    return res.json(list)
  } catch (error: any) {
    return res.status(500).json({ error: error.message })
  }
})

// PUT /api/sections/:id (toggle visibility)
router.put('/:id', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const id = parseInt(String(req.params.id), 10)
    const { isVisible } = req.body

    if (isVisible === undefined) {
      return res.status(400).json({ error: 'isVisible es requerido' })
    }

    const [existing] = await db.select().from(siteSections).where(eq(siteSections.id, id)).limit(1)
    if (!existing) return res.status(404).json({ error: 'Sección no encontrada' })

    const [updated] = await db
      .update(siteSections)
      .set({
        isVisible: Boolean(isVisible),
        updatedAt: new Date().toISOString(),
        updatedBy: req.user?.id,
      })
      .where(eq(siteSections.id, id))
      .returning()

    await logAction({
      userId: req.user?.id,
      userName: req.user?.username,
      action: 'TOGGLE',
      module: 'SECTIONS',
      entityId: id,
      details: {
        sectionKey: existing.sectionKey,
        sectionName: existing.sectionName,
        from: existing.isVisible,
        to: isVisible,
      },
    })

    return res.json(updated)
  } catch (error: any) {
    return res.status(500).json({ error: error.message })
  }
})

export default router

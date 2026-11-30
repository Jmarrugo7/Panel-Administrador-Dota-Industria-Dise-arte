import { Router, Response } from 'express'
import { db } from '../db/connection.js'
import { attentionLines } from '../db/schema.js'
import { eq, asc, and } from 'drizzle-orm'
import { requireAuth, AuthRequest } from '../middleware/auth.js'
import { logAction } from '../services/logger.js'

const router = Router()

// GET /api/attention-lines?brand=dota
router.get('/', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const brand = req.query.brand as string | undefined

    let query = db.select().from(attentionLines).$dynamic()
    if (brand) {
      query = query.where(eq(attentionLines.brand, brand))
    }

    const lines = await query.orderBy(asc(attentionLines.sortOrder), asc(attentionLines.id))
    return res.json(lines)
  } catch (error: any) {
    return res.status(500).json({ error: error.message })
  }
})

// PUT /api/attention-lines/:id
router.put('/:id', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const id = parseInt(String(req.params.id), 10)
    const { internalName, whatsappNumber, mobileNumber, formattedNumber, isActive } = req.body

    const [existing] = await db.select().from(attentionLines).where(eq(attentionLines.id, id)).limit(1)
    if (!existing) return res.status(404).json({ error: 'Línea de atención no encontrada' })

    const updateData: Partial<typeof attentionLines.$inferInsert> = {
      updatedAt: new Date().toISOString(),
    }

    if (internalName !== undefined) updateData.internalName = internalName.trim()
    if (whatsappNumber !== undefined) updateData.whatsappNumber = whatsappNumber.trim().replace(/[^0-9]/g, '')
    if (mobileNumber !== undefined) updateData.mobileNumber = mobileNumber.trim()
    if (formattedNumber !== undefined) updateData.formattedNumber = formattedNumber.trim()
    if (isActive !== undefined) updateData.isActive = Boolean(isActive)

    const [updated] = await db
      .update(attentionLines)
      .set(updateData)
      .where(eq(attentionLines.id, id))
      .returning()

    await logAction({
      userId: req.user?.id,
      userName: req.user?.username,
      action: 'UPDATE',
      module: 'ATTENTION_LINES',
      entityId: id,
      details: {
        brand: existing.brand,
        name: existing.internalName,
        changes: updateData,
      },
    })

    return res.json(updated)
  } catch (error: any) {
    return res.status(500).json({ error: error.message })
  }
})

export default router

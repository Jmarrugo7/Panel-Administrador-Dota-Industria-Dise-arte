import { Router, Response } from 'express'
import { db } from '../db/connection.js'
import { whatsappMessages } from '../db/schema.js'
import { eq, desc, and } from 'drizzle-orm'
import { requireAuth, AuthRequest } from '../middleware/auth.js'
import { logAction } from '../services/logger.js'

const router = Router()

// GET /api/whatsapp-messages?brand=dota
router.get('/', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const brand = (req.query.brand as string) || 'dota'
    const msgs = await db
      .select()
      .from(whatsappMessages)
      .where(eq(whatsappMessages.brand, brand))
      .orderBy(desc(whatsappMessages.isDefault), desc(whatsappMessages.id))

    return res.json(msgs)
  } catch (error: any) {
    return res.status(500).json({ error: error.message })
  }
})

// POST /api/whatsapp-messages
router.post('/', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const { messageText, brand = 'dota', isDefault = false } = req.body

    if (!messageText || !messageText.trim()) {
      return res.status(400).json({ error: 'El texto del mensaje es obligatorio' })
    }

    // If marked default, unset others in this brand
    if (isDefault) {
      await db
        .update(whatsappMessages)
        .set({ isDefault: false })
        .where(eq(whatsappMessages.brand, brand))
    }

    const [created] = await db
      .insert(whatsappMessages)
      .values({
        messageText: messageText.trim(),
        brand,
        isDefault: Boolean(isDefault),
        isActive: true,
        updatedAt: new Date().toISOString(),
      })
      .returning()

    await logAction({
      userId: req.user?.id,
      userName: req.user?.username,
      action: 'CREATE',
      module: 'WHATSAPP',
      entityId: created.id,
      details: { text: created.messageText, brand: created.brand, isDefault },
    })

    return res.status(201).json(created)
  } catch (error: any) {
    return res.status(500).json({ error: error.message })
  }
})

// PUT /api/whatsapp-messages/:id
router.put('/:id', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const id = parseInt(String(req.params.id), 10)
    const { messageText, isActive, isDefault } = req.body

    const [existing] = await db.select().from(whatsappMessages).where(eq(whatsappMessages.id, id)).limit(1)
    if (!existing) return res.status(404).json({ error: 'Mensaje no encontrado' })

    // If making default, unset other defaults in the same brand
    if (isDefault) {
      await db
        .update(whatsappMessages)
        .set({ isDefault: false })
        .where(eq(whatsappMessages.brand, existing.brand))
    }

    const updateData: Partial<typeof whatsappMessages.$inferInsert> = {
      updatedAt: new Date().toISOString(),
    }

    if (messageText !== undefined) updateData.messageText = messageText.trim()
    if (isActive !== undefined) updateData.isActive = Boolean(isActive)
    if (isDefault !== undefined) updateData.isDefault = Boolean(isDefault)

    const [updated] = await db
      .update(whatsappMessages)
      .set(updateData)
      .where(eq(whatsappMessages.id, id))
      .returning()

    await logAction({
      userId: req.user?.id,
      userName: req.user?.username,
      action: 'UPDATE',
      module: 'WHATSAPP',
      entityId: id,
      details: updateData,
    })

    return res.json(updated)
  } catch (error: any) {
    return res.status(500).json({ error: error.message })
  }
})

// PUT /api/whatsapp-messages/:id/set-default
router.put('/:id/set-default', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const id = parseInt(String(req.params.id), 10)
    const [existing] = await db.select().from(whatsappMessages).where(eq(whatsappMessages.id, id)).limit(1)
    if (!existing) return res.status(404).json({ error: 'Mensaje no encontrado' })

    // Unset all defaults for brand
    await db
      .update(whatsappMessages)
      .set({ isDefault: false })
      .where(eq(whatsappMessages.brand, existing.brand))

    // Set this one as default and active
    const [updated] = await db
      .update(whatsappMessages)
      .set({ isDefault: true, isActive: true, updatedAt: new Date().toISOString() })
      .where(eq(whatsappMessages.id, id))
      .returning()

    await logAction({
      userId: req.user?.id,
      userName: req.user?.username,
      action: 'UPDATE',
      module: 'WHATSAPP',
      entityId: id,
      details: { setAsDefault: true },
    })

    return res.json(updated)
  } catch (error: any) {
    return res.status(500).json({ error: error.message })
  }
})

// DELETE /api/whatsapp-messages/:id
router.delete('/:id', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const id = parseInt(String(req.params.id), 10)
    const [existing] = await db.select().from(whatsappMessages).where(eq(whatsappMessages.id, id)).limit(1)
    if (!existing) return res.status(404).json({ error: 'Mensaje no encontrado' })

    await db.delete(whatsappMessages).where(eq(whatsappMessages.id, id))

    await logAction({
      userId: req.user?.id,
      userName: req.user?.username,
      action: 'DELETE',
      module: 'WHATSAPP',
      entityId: id,
      details: { text: existing.messageText },
    })

    return res.json({ message: 'Mensaje eliminado exitosamente' })
  } catch (error: any) {
    return res.status(500).json({ error: error.message })
  }
})

export default router

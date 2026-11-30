import { Router, Response } from 'express'
import { db } from '../db/connection.js'
import { locations } from '../db/schema.js'
import { eq, desc, asc } from 'drizzle-orm'
import { requireAuth, AuthRequest } from '../middleware/auth.js'
import { logAction } from '../services/logger.js'

const router = Router()

// GET /api/locations
router.get('/', requireAuth, async (_req: AuthRequest, res: Response) => {
  try {
    const list = await db
      .select()
      .from(locations)
      .orderBy(desc(locations.isPrimary), asc(locations.id))

    return res.json(list)
  } catch (error: any) {
    return res.status(500).json({ error: error.message })
  }
})

// GET /api/locations/:id
router.get('/:id', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const id = parseInt(String(req.params.id), 10)
    const [loc] = await db.select().from(locations).where(eq(locations.id, id)).limit(1)
    if (!loc) return res.status(404).json({ error: 'Ubicación no encontrada' })
    return res.json(loc)
  } catch (error: any) {
    return res.status(500).json({ error: error.message })
  }
})

// POST /api/locations
router.post('/', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const {
      name,
      address,
      city,
      department,
      latitude,
      longitude,
      googleMapsUrl,
      embedMapUrl,
      phone,
      scheduleWeekdays,
      scheduleSaturdays,
      scheduleSundays,
      isActive = true,
      isPrimary = false,
    } = req.body

    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'El nombre de la sede es obligatorio' })
    }

    if (isPrimary) {
      await db.update(locations).set({ isPrimary: false })
    }

    // Auto-generate embed URL if coordinates provided and no custom embed
    let finalEmbedUrl = embedMapUrl
    if (!finalEmbedUrl && latitude && longitude) {
      finalEmbedUrl = `https://www.google.com/maps?q=${latitude.trim()},${longitude.trim()}&z=17&output=embed`
    }

    const [created] = await db
      .insert(locations)
      .values({
        name: name.trim(),
        address: address?.trim() || null,
        city: city?.trim() || null,
        department: department?.trim() || null,
        latitude: latitude?.trim() || null,
        longitude: longitude?.trim() || null,
        googleMapsUrl: googleMapsUrl?.trim() || null,
        embedMapUrl: finalEmbedUrl || null,
        phone: phone?.trim() || null,
        scheduleWeekdays: scheduleWeekdays?.trim() || 'Lunes a viernes: 7:00 a. m. – 5:00 p. m.',
        scheduleSaturdays: scheduleSaturdays?.trim() || 'Sábados: 7:00 a. m. – 3:00 p. m.',
        scheduleSundays: scheduleSundays?.trim() || 'Domingos: Cerrado',
        isActive: Boolean(isActive),
        isPrimary: Boolean(isPrimary),
        updatedAt: new Date().toISOString(),
      })
      .returning()

    await logAction({
      userId: req.user?.id,
      userName: req.user?.username,
      action: 'CREATE',
      module: 'LOCATIONS',
      entityId: created.id,
      details: { name: created.name, isPrimary },
    })

    return res.status(201).json(created)
  } catch (error: any) {
    return res.status(500).json({ error: error.message })
  }
})

// PUT /api/locations/:id
router.put('/:id', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const id = parseInt(String(req.params.id), 10)
    const {
      name,
      address,
      city,
      department,
      latitude,
      longitude,
      googleMapsUrl,
      embedMapUrl,
      phone,
      scheduleWeekdays,
      scheduleSaturdays,
      scheduleSundays,
      isActive,
      isPrimary,
    } = req.body

    const [existing] = await db.select().from(locations).where(eq(locations.id, id)).limit(1)
    if (!existing) return res.status(404).json({ error: 'Ubicación no encontrada' })

    if (isPrimary) {
      await db.update(locations).set({ isPrimary: false })
    }

    const updateData: Partial<typeof locations.$inferInsert> = {
      updatedAt: new Date().toISOString(),
    }

    if (name !== undefined) updateData.name = name.trim()
    if (address !== undefined) updateData.address = address?.trim() || null
    if (city !== undefined) updateData.city = city?.trim() || null
    if (department !== undefined) updateData.department = department?.trim() || null
    if (latitude !== undefined) updateData.latitude = latitude?.trim() || null
    if (longitude !== undefined) updateData.longitude = longitude?.trim() || null
    if (googleMapsUrl !== undefined) updateData.googleMapsUrl = googleMapsUrl?.trim() || null
    if (phone !== undefined) updateData.phone = phone?.trim() || null
    if (scheduleWeekdays !== undefined) updateData.scheduleWeekdays = scheduleWeekdays?.trim() || null
    if (scheduleSaturdays !== undefined) updateData.scheduleSaturdays = scheduleSaturdays?.trim() || null
    if (scheduleSundays !== undefined) updateData.scheduleSundays = scheduleSundays?.trim() || null
    if (isActive !== undefined) updateData.isActive = Boolean(isActive)
    if (isPrimary !== undefined) updateData.isPrimary = Boolean(isPrimary)

    if (embedMapUrl !== undefined) {
      updateData.embedMapUrl = embedMapUrl
    } else if (latitude || longitude) {
      const lat = latitude ?? existing.latitude
      const lng = longitude ?? existing.longitude
      if (lat && lng) {
        updateData.embedMapUrl = `https://www.google.com/maps?q=${lat.trim()},${lng.trim()}&z=17&output=embed`
      }
    }

    const [updated] = await db.update(locations).set(updateData).where(eq(locations.id, id)).returning()

    await logAction({
      userId: req.user?.id,
      userName: req.user?.username,
      action: 'UPDATE',
      module: 'LOCATIONS',
      entityId: id,
      details: updateData,
    })

    return res.json(updated)
  } catch (error: any) {
    return res.status(500).json({ error: error.message })
  }
})

// PUT /api/locations/:id/set-primary
router.put('/:id/set-primary', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const id = parseInt(String(req.params.id), 10)
    const [existing] = await db.select().from(locations).where(eq(locations.id, id)).limit(1)
    if (!existing) return res.status(404).json({ error: 'Ubicación no encontrada' })

    await db.update(locations).set({ isPrimary: false })
    const [updated] = await db
      .update(locations)
      .set({ isPrimary: true, isActive: true, updatedAt: new Date().toISOString() })
      .where(eq(locations.id, id))
      .returning()

    await logAction({
      userId: req.user?.id,
      userName: req.user?.username,
      action: 'UPDATE',
      module: 'LOCATIONS',
      entityId: id,
      details: { setAsPrimary: true },
    })

    return res.json(updated)
  } catch (error: any) {
    return res.status(500).json({ error: error.message })
  }
})

// DELETE /api/locations/:id
router.delete('/:id', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const id = parseInt(String(req.params.id), 10)
    const [existing] = await db.select().from(locations).where(eq(locations.id, id)).limit(1)
    if (!existing) return res.status(404).json({ error: 'Ubicación no encontrada' })

    await db.delete(locations).where(eq(locations.id, id))

    await logAction({
      userId: req.user?.id,
      userName: req.user?.username,
      action: 'DELETE',
      module: 'LOCATIONS',
      entityId: id,
      details: { name: existing.name },
    })

    return res.json({ message: 'Ubicación eliminada exitosamente' })
  } catch (error: any) {
    return res.status(500).json({ error: error.message })
  }
})

export default router

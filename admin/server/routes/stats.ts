import { Router, Response } from 'express'
import { db } from '../db/connection.js'
import { products, categories, heroSlides, auditLogs, siteSections } from '../db/schema.js'
import { sql, desc, eq } from 'drizzle-orm'
import { requireAuth, AuthRequest } from '../middleware/auth.js'

const router = Router()

// GET /api/stats
router.get('/', requireAuth, async (_req: AuthRequest, res: Response) => {
  try {
    const [totalProducts] = await db.select({ count: sql<number>`count(*)::int` }).from(products)
    const [activeProducts] = await db.select({ count: sql<number>`count(*)::int` }).from(products).where(eq(products.isActive, true))
    const [totalCategories] = await db.select({ count: sql<number>`count(*)::int` }).from(categories)
    const [activeCategories] = await db.select({ count: sql<number>`count(*)::int` }).from(categories).where(eq(categories.isActive, true))
    const [featuredProducts] = await db.select({ count: sql<number>`count(*)::int` }).from(products).where(eq(products.isFeatured, true))
    const [totalHeroSlides] = await db.select({ count: sql<number>`count(*)::int` }).from(heroSlides).where(eq(heroSlides.isActive, true))

    const recentLogs = await db
      .select()
      .from(auditLogs)
      .orderBy(desc(auditLogs.id))
      .limit(8)

    const sections = await db.select().from(siteSections)

    return res.json({
      totalProducts: totalProducts?.count || 0,
      activeProducts: activeProducts?.count || 0,
      totalCategories: totalCategories?.count || 0,
      activeCategories: activeCategories?.count || 0,
      featuredProducts: featuredProducts?.count || 0,
      totalHeroSlides: totalHeroSlides?.count || 0,
      recentLogs,
      sections,
    })
  } catch (error: any) {
    return res.status(500).json({ error: error.message })
  }
})

export default router

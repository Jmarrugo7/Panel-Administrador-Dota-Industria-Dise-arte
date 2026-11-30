import { Router, Response } from 'express'
import { db } from '../db/connection.js'
import { auditLogs } from '../db/schema.js'
import { desc, eq, and, sql } from 'drizzle-orm'
import { requireAuth, AuthRequest } from '../middleware/auth.js'

const router = Router()

// GET /api/logs?module=PRODUCTS&limit=50&offset=0
router.get('/', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const moduleFilter = req.query.module as string | undefined
    const limit = Math.min(parseInt((req.query.limit as string) || '50'), 100)
    const offset = parseInt((req.query.offset as string) || '0')

    let query = db.select().from(auditLogs).$dynamic()

    if (moduleFilter) {
      query = query.where(eq(auditLogs.module, moduleFilter))
    }

    const logs = await query.orderBy(desc(auditLogs.id)).limit(limit).offset(offset)

    const [totalResult] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(auditLogs)
      .where(moduleFilter ? eq(auditLogs.module, moduleFilter) : undefined)

    return res.json({
      logs,
      total: totalResult?.count || 0,
      limit,
      offset,
    })
  } catch (error: any) {
    return res.status(500).json({ error: error.message })
  }
})

export default router

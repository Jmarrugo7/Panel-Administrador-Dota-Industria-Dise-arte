import { db } from '../db/connection.js'
import { auditLogs } from '../db/schema.js'

export interface LogParams {
  userId?: number | null
  userName?: string | null
  action: 'CREATE' | 'UPDATE' | 'DELETE' | 'REORDER' | 'TOGGLE' | 'LOGIN' | 'LOGOUT'
  module: 'CATEGORIES' | 'PRODUCTS' | 'HERO' | 'SECTIONS' | 'ATTENTION_LINES' | 'WHATSAPP' | 'LOCATIONS' | 'AUTH'
  entityType?: string
  entityId?: number
  details?: Record<string, any> | string
}

export async function logAction(params: LogParams) {
  try {
    const detailsStr = typeof params.details === 'object' ? JSON.stringify(params.details) : params.details || null
    await db.insert(auditLogs).values({
      userId: params.userId ?? null,
      userName: params.userName ?? 'Sistema',
      action: params.action,
      module: params.module,
      entityType: params.entityType ?? null,
      entityId: params.entityId ?? null,
      details: detailsStr,
    })
  } catch (error) {
    console.error('Error logging audit action:', error)
  }
}

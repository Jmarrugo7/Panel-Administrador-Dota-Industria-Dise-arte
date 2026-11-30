import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import { db } from '../db/connection.js'
import { users } from '../db/schema.js'
import { eq } from 'drizzle-orm'

export const JWT_SECRET = process.env.JWT_SECRET || 'dota-industrial-secret-key-2026-vama'

export interface AuthRequest extends Request {
  user?: {
    id: number
    username: string
    email: string
    role: string
  }
}

export async function requireAuth(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No autorizado: Token no proporcionado' })
    }

    const token = authHeader.split(' ')[1]
    const decoded = jwt.verify(token, JWT_SECRET) as { id: number; username: string; email: string; role: string }

    // Verify user exists and is active in DB
    const [user] = await db.select().from(users).where(eq(users.id, decoded.id)).limit(1)
    if (!user || !user.isActive) {
      return res.status(401).json({ error: 'Usuario no válido o desactivado' })
    }

    req.user = {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
    }

    next()
  } catch (error: any) {
    return res.status(401).json({ error: 'Token inválido o expirado' })
  }
}

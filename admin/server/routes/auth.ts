import { Router, Response } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { db } from '../db/connection.js'
import { users } from '../db/schema.js'
import { eq } from 'drizzle-orm'
import { requireAuth, AuthRequest, JWT_SECRET } from '../middleware/auth.js'
import { logAction } from '../services/logger.js'

const router = Router()

// POST /api/auth/login
router.post('/login', async (req, res: Response) => {
  try {
    const { username, password } = req.body

    if (!username || !password) {
      return res.status(400).json({ error: 'Usuario y contraseña requeridos' })
    }

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.username, username.trim()))
      .limit(1)

    if (!user || !user.isActive) {
      return res.status(401).json({ error: 'Credenciales inválidas o usuario inactivo' })
    }

    const passwordMatch = await bcrypt.compare(password, user.passwordHash)
    if (!passwordMatch) {
      return res.status(401).json({ error: 'Credenciales inválidas' })
    }

    const token = jwt.sign(
      {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
      JWT_SECRET,
      { expiresIn: '7d' }
    )

    await logAction({
      userId: user.id,
      userName: user.username,
      action: 'LOGIN',
      module: 'AUTH',
      details: { ip: req.ip },
    })

    return res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
    })
  } catch (error: any) {
    console.error('Login error:', error)
    return res.status(500).json({ error: 'Error interno en el inicio de sesión' })
  }
})

// POST /api/auth/register
router.post('/register', async (req, res: Response) => {
  try {
    const { username, password } = req.body

    if (!username || !password) {
      return res.status(400).json({ error: 'Usuario y contraseña requeridos' })
    }

    const trimmedUsername = username.trim()
    if (trimmedUsername.length < 3) {
      return res.status(400).json({ error: 'El nombre de usuario debe tener al menos 3 caracteres' })
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'La contraseña debe tener al menos 6 caracteres' })
    }

    const trimmedEmail = `${trimmedUsername.toLowerCase().replace(/\s+/g, '.')}@dotaindustrial.com`

    // Verificar si el usuario ya existe
    const [existingUser] = await db
      .select()
      .from(users)
      .where(eq(users.username, trimmedUsername))
      .limit(1)

    if (existingUser) {
      return res.status(400).json({ error: 'El nombre de usuario ya está registrado' })
    }

    const [existingEmail] = await db
      .select()
      .from(users)
      .where(eq(users.email, trimmedEmail))
      .limit(1)

    if (existingEmail) {
      return res.status(400).json({ error: 'El correo electrónico ya está registrado' })
    }

    const passwordHash = await bcrypt.hash(password, 10)

    const [newUser] = await db
      .insert(users)
      .values({
        username: trimmedUsername,
        email: trimmedEmail,
        passwordHash,
        role: 'admin',
        isActive: true,
      })
      .returning()

    const token = jwt.sign(
      {
        id: newUser.id,
        username: newUser.username,
        email: newUser.email,
        role: newUser.role,
      },
      JWT_SECRET,
      { expiresIn: '7d' }
    )

    await logAction({
      userId: newUser.id,
      userName: newUser.username,
      action: 'CREATE',
      module: 'AUTH',
      details: { ip: req.ip },
    })

    return res.status(201).json({
      message: 'Usuario registrado exitosamente',
      token,
      user: {
        id: newUser.id,
        username: newUser.username,
        email: newUser.email,
        role: newUser.role,
      },
    })
  } catch (error: any) {
    console.error('Register error:', error)
    return res.status(500).json({ error: error.message || 'Error interno al registrar usuario' })
  }
})

// GET /api/auth/me
router.get('/me', requireAuth, async (req: AuthRequest, res: Response) => {
  return res.json({ user: req.user })
})

// PUT /api/auth/change-password
router.put('/change-password', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const { currentPassword, newPassword } = req.body
    if (!currentPassword || !newPassword || newPassword.length < 6) {
      return res.status(400).json({ error: 'La nueva contraseña debe tener al menos 6 caracteres' })
    }

    const [user] = await db.select().from(users).where(eq(users.id, req.user!.id)).limit(1)
    if (!user) return res.status(404).json({ error: 'Usuario no encontrado' })

    const match = await bcrypt.compare(currentPassword, user.passwordHash)
    if (!match) return res.status(400).json({ error: 'La contraseña actual no coincide' })

    const newHash = await bcrypt.hash(newPassword, 10)
    await db.update(users).set({ passwordHash: newHash, updatedAt: new Date().toISOString() }).where(eq(users.id, user.id))

    await logAction({
      userId: user.id,
      userName: user.username,
      action: 'UPDATE',
      module: 'AUTH',
      details: 'Cambio de contraseña exitoso',
    })

    return res.json({ message: 'Contraseña actualizada correctamente' })
  } catch (error: any) {
    return res.status(500).json({ error: error.message })
  }
})

export default router

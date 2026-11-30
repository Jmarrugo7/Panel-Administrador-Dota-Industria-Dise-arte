import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../api/client'
import { useAuth } from '../contexts/AuthContext'
import { useToast } from '../components/ui/Toast'
import { Input, FormGroup } from '../components/ui/Form'
import { Button } from '../components/ui/Button'
import { Lock, User as UserIcon, ShieldAlert, LogIn, UserPlus } from 'lucide-react'

export const Login: React.FC = () => {
  const [isRegister, setIsRegister] = useState(false)

  // Login state
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')

  // Register state
  const [regUsername, setRegUsername] = useState('')
  const [regPassword, setRegPassword] = useState('')
  const [regConfirmPassword, setRegConfirmPassword] = useState('')

  const [isLoading, setIsLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const { login } = useAuth()
  const { success } = useToast()
  const navigate = useNavigate()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)
    setIsLoading(true)

    try {
      const res = await api.post<{ token: string; user: any }>('/api/auth/login', {
        username: username.trim(),
        password,
      })

      login(res.token, res.user)
      success('¡Bienvenido!', `Has iniciado sesión como ${res.user.username}`)
      navigate('/')
    } catch (err: any) {
      setErrorMsg(err.message || 'Error al autenticarse. Verifica tus credenciales.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)

    if (regPassword !== regConfirmPassword) {
      setErrorMsg('Las contraseñas no coinciden. Por favor verifica.')
      return
    }

    if (regPassword.length < 6) {
      setErrorMsg('La contraseña debe tener al menos 6 caracteres.')
      return
    }

    if (regUsername.trim().length < 3) {
      setErrorMsg('El nombre de usuario debe tener al menos 3 caracteres.')
      return
    }

    setIsLoading(true)

    try {
      const res = await api.post<{ token: string; user: any; message: string }>('/api/auth/register', {
        username: regUsername.trim(),
        password: regPassword,
      })

      login(res.token, res.user)
      success('¡Registro Exitoso!', `Usuario ${res.user.username} creado correctamente. Bienvenido al panel.`)
      navigate('/')
    } catch (err: any) {
      setErrorMsg(err.message || 'Error al registrar nuevo usuario. Intenta con otro usuario o correo.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#FAF7F0] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background radial glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#FEF08A]/60 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute top-1/3 left-1/3 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-[#FEE2E2]/60 rounded-full blur-[120px] pointer-events-none" />

      <div className="w-full max-w-md relative z-10">
        {/* Card */}
        <div className="bg-[#FFFFFF] border border-[#E8E2D5] rounded-3xl p-8 sm:p-10 shadow-xl backdrop-blur-xl">
          {/* Logo / Header */}
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center gap-3 mb-4">
              <div className="w-14 h-14 rounded-2xl bg-white border border-[#E8E2D5] p-2 flex items-center justify-center shadow-md">
                <img
                  src="/assets/products/Logo%20dota%20industrial.png"
                  alt="Dota Industrial"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="w-14 h-14 rounded-2xl bg-[#1C0E3A] border border-[#D4AF37]/50 p-2 flex items-center justify-center shadow-md">
                <img
                  src="/assets/products/Logo%20diseñarte.png"
                  alt="Diseñarte"
                  className="w-full h-full rounded-full object-contain"
                />
              </div>
            </div>
            <h1 className="text-2xl font-black text-[#1E232A] tracking-tight uppercase font-['Barlow_Condensed']">
              DOTA INDUSTRIAL & DISEÑARTE
            </h1>
            <p className="text-xs text-[#B45309] font-bold tracking-widest uppercase mt-1">
              Panel Administrativo Central
            </p>
          </div>

          {/* Mode Switcher */}
          <div className="grid grid-cols-2 p-1 bg-[#F5EFE6] rounded-2xl mb-6 border border-[#E8E2D5]">
            <button
              type="button"
              onClick={() => {
                setIsRegister(false)
                setErrorMsg(null)
              }}
              className={`py-2.5 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer ${
                !isRegister
                  ? 'bg-[#FACC15] text-[#121418] shadow-sm border border-[#EAB308]'
                  : 'text-[#64748B] hover:text-[#1E232A]'
              }`}
            >
              <LogIn className="w-4 h-4" />
              Iniciar Sesión
            </button>
            <button
              type="button"
              onClick={() => {
                setIsRegister(true)
                setErrorMsg(null)
              }}
              className={`py-2.5 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer ${
                isRegister
                  ? 'bg-[#FACC15] text-[#121418] shadow-sm border border-[#EAB308]'
                  : 'text-[#64748B] hover:text-[#1E232A]'
              }`}
            >
              <UserPlus className="w-4 h-4" />
              Registrar Usuario
            </button>
          </div>

          {errorMsg && (
            <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 flex items-start gap-3 text-rose-700 text-xs leading-relaxed animate-in fade-in">
              <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {!isRegister ? (
            /* Login Form */
            <form onSubmit={handleLogin} className="space-y-5">
              <FormGroup label="Usuario Administrativo" required>
                <Input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Ingresa tu usuario"
                  leftIcon={<UserIcon className="w-4 h-4" />}
                  required
                />
              </FormGroup>

              <FormGroup label="Contraseña" required>
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  leftIcon={<Lock className="w-4 h-4" />}
                  required
                />
              </FormGroup>

              <div className="pt-2">
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  className="w-full justify-center text-base py-3"
                  isLoading={isLoading}
                >
                  Ingresar al Panel
                </Button>
              </div>

              <div className="pt-4 border-t border-[#F1EBE1] text-center">
                <p className="text-xs text-[#64748B]">
                  ¿Deseas agregar otro acceso?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setIsRegister(true)
                      setErrorMsg(null)
                    }}
                    className="text-[#B45309] font-bold hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    Registrar nuevo usuario
                  </button>
                </p>
              </div>
            </form>
          ) : (
            /* Register Form */
            <form onSubmit={handleRegister} className="space-y-4">
              <FormGroup label="Nuevo Usuario Administrativo" required>
                <Input
                  type="text"
                  value={regUsername}
                  onChange={(e) => setRegUsername(e.target.value)}
                  placeholder="Ej. supervisor / juan"
                  leftIcon={<UserIcon className="w-4 h-4" />}
                  required
                />
              </FormGroup>

              <FormGroup label="Contraseña" required>
                <Input
                  type="password"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="Mínimo 6 caracteres"
                  leftIcon={<Lock className="w-4 h-4" />}
                  required
                />
              </FormGroup>

              <FormGroup label="Confirmar Contraseña" required>
                <Input
                  type="password"
                  value={regConfirmPassword}
                  onChange={(e) => setRegConfirmPassword(e.target.value)}
                  placeholder="Repite la contraseña"
                  leftIcon={<Lock className="w-4 h-4" />}
                  required
                />
              </FormGroup>

              <div className="pt-2">
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  className="w-full justify-center text-base py-3"
                  isLoading={isLoading}
                >
                  Registrar y Acceder
                </Button>
              </div>

              <div className="pt-4 border-t border-[#F1EBE1] text-center">
                <p className="text-xs text-[#64748B]">
                  ¿Ya tienes una cuenta registrada?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setIsRegister(false)
                      setErrorMsg(null)
                    }}
                    className="text-[#B45309] font-bold hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    Iniciar sesión
                  </button>
                </p>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}

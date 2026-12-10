import React, { useState } from 'react'
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  FolderTree,
  Package,
  Sparkles,
  Sliders,
  PhoneCall,
  MessageSquare,
  MapPin,
  ClipboardList,
  LogOut,
  Menu,
  X,
  ExternalLink,
  ShieldCheck,
  Building2,
} from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { useToast } from '../components/ui/Toast'
import { useAdminBrand } from '../contexts/BrandContext'
import { BrandToggle } from '../components/ui/BrandToggle'

const DEFAULT_PUBLIC_URL =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
    ? 'http://localhost:5173'
    : 'https://dotaindustrial-disenarte.vercel.app/'

const PUBLIC_SITE_URL = (import.meta.env.VITE_LANDING_URL || DEFAULT_PUBLIC_URL).trim()

export const AdminLayout: React.FC = () => {
  const { user, logout } = useAuth()
  const { brand, isDisenarte } = useAdminBrand()
  const navigate = useNavigate()
  const location = useLocation()
  const { info } = useToast()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  const handleLogout = () => {
    logout()
    info('Sesión cerrada', 'Has cerrado sesión exitosamente')
    navigate('/login')
  }

  const navItems = [
    { to: '/', label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
    { to: '/categories', label: 'Categorías', icon: <FolderTree className="w-5 h-5" /> },
    { to: '/products', label: 'Productos', icon: <Package className="w-5 h-5" /> },
    { to: '/hero', label: 'Hero / Carrusel', icon: <Sparkles className="w-5 h-5" /> },
    { to: '/site-config', label: 'Configuración Sitio', icon: <Sliders className="w-5 h-5" /> },
    { to: '/attention-lines', label: 'Líneas de Atención', icon: <PhoneCall className="w-5 h-5" /> },
    { to: '/whatsapp-messages', label: 'Mensajes WhatsApp', icon: <MessageSquare className="w-5 h-5" /> },
    { to: '/locations', label: 'Sedes y Ubicaciones', icon: <MapPin className="w-5 h-5" /> },
    { to: '/logs', label: 'Logs de Auditoría', icon: <ClipboardList className="w-5 h-5" /> },
  ]

  const getPageTitle = () => {
    const current = navItems.find((item) =>
      item.to === '/' ? location.pathname === '/' : location.pathname.startsWith(item.to)
    )
    return current?.label || 'Panel de Administración'
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row transition-colors duration-300 bg-[#FAF7F0] text-[#1E232A]">
      {/* ─── SIDEBAR (Desktop) ─── */}
      <aside
        className={`hidden lg:flex flex-col w-72 shrink-0 sticky top-0 h-screen select-none transition-colors duration-300 ${
          isDisenarte
            ? 'bg-[#2B094C] border-r border-[#3E106A] shadow-[2px_0_18px_rgba(43,9,76,0.3)]'
            : 'bg-[#121418] border-r border-[#22272F] shadow-[2px_0_16px_rgba(0,0,0,0.3)]'
        }`}
      >
        {/* Brand Logo & Title */}
        <div
          className={`p-5 border-b flex flex-col gap-3.5 transition-colors duration-300 ${
            isDisenarte
              ? 'border-[#3E106A] bg-[#22073D]'
              : 'border-[#22272F] bg-[#0E1013]'
          }`}
        >
          <div className="flex items-center gap-3">
            {/* Real Logo based on brand */}
            <div className="w-11 h-11 flex items-center justify-center shrink-0">
              {isDisenarte ? (
                <img
                  src="/assets/products/Logo%20diseñarte.png"
                  alt="Diseñarte"
                  className="w-11 h-11 rounded-full object-contain ring-2 ring-[#D4AF37] shadow-[0_0_14px_rgba(212,175,55,0.45)]"
                />
              ) : (
                <img
                  src="/assets/products/Logo%20dota%20industrial.png"
                  alt="Dota Industrial"
                  className="w-11 h-11 object-contain drop-shadow"
                />
              )}
            </div>

            <div className="min-w-0">
              <h2
                className={`font-black text-lg tracking-tight uppercase font-['Barlow_Condensed'] leading-none truncate ${
                  isDisenarte ? 'text-white' : 'text-white'
                }`}
              >
                {isDisenarte ? 'DISEÑARTE' : 'DOTA INDUSTRIAL'}
              </h2>
              <p
                className={`text-[11px] font-bold tracking-wider uppercase mt-1 truncate ${
                  isDisenarte ? 'text-[#FACC15]' : 'text-[#FACC15]'
                }`}
              >
                {isDisenarte ? 'Bordado & Estampado' : 'Panel Administrativo'}
              </p>
            </div>
          </div>

          {/* Brand Switcher Pill */}
          <div className="pt-1">
            <BrandToggle className="w-full justify-between" />
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-4 py-5 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const isActive =
              item.to === '/'
                ? location.pathname === '/'
                : location.pathname.startsWith(item.to)

            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={`flex items-center gap-3.5 px-3.5 py-3 rounded-xl text-sm font-semibold transition-all duration-200 ${
                  isActive
                    ? isDisenarte
                      ? 'bg-[#3D0F6C] text-[#FACC15] border border-[#FACC15] shadow-xs font-bold'
                      : 'bg-[#FACC15] text-[#121418] border border-[#EAB308] shadow-sm font-bold'
                    : isDisenarte
                    ? 'text-white/80 hover:text-white hover:bg-[#380E64]'
                    : 'text-[#94A3B8] hover:text-white hover:bg-white/5'
                }`}
              >
                <span
                  className={
                    isActive
                      ? isDisenarte
                        ? 'text-[#FACC15]'
                        : 'text-[#121418]'
                      : isDisenarte
                      ? 'text-[#E9D5FF]'
                      : 'text-[#94A3B8]'
                  }
                >
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </NavLink>
            )
          })}
        </nav>

        {/* Public site link & User profile */}
        <div
          className={`p-4 border-t space-y-3 transition-colors duration-300 ${
            isDisenarte
              ? 'border-[#3E106A] bg-[#22073D]'
              : 'border-[#22272F] bg-[#0E1013]'
          }`}
        >
          <a
            href={PUBLIC_SITE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all shadow-xs ${
              isDisenarte
                ? 'text-white bg-[#380E64] border border-[#50158E] hover:border-[#FACC15] hover:text-[#FACC15]'
                : 'text-white bg-[#1A1D24] border border-[#2A303C] hover:border-[#FACC15] hover:text-[#FACC15]'
            }`}
          >
            <span className="flex items-center gap-2">
              <Building2
                className={`w-4 h-4 ${isDisenarte ? 'text-[#FACC15]' : 'text-[#FACC15]'}`}
              />
              Ver Página Web Pública
            </span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          <div
            className={`flex items-center justify-between p-3 rounded-xl shadow-xs transition-colors duration-300 ${
              isDisenarte
                ? 'bg-[#380E64] border border-[#50158E]'
                : 'bg-[#1A1D24] border border-[#2A303C]'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${
                  isDisenarte
                    ? 'bg-[#FACC15] text-[#1E232A] border border-[#EAB308]'
                    : 'bg-[#FACC15] text-[#121418] border border-[#EAB308]'
                }`}
              >
                {user?.username?.charAt(0).toUpperCase() || 'A'}
              </div>
              <div className="min-w-0">
                <p
                  className={`text-xs font-bold truncate ${
                    isDisenarte ? 'text-white' : 'text-white'
                  }`}
                >
                  {user?.username}
                </p>
                <p
                  className={`text-[10px] font-semibold truncate capitalize flex items-center gap-1 ${
                    isDisenarte ? 'text-[#FACC15]' : 'text-[#FACC15]'
                  }`}
                >
                  <ShieldCheck className="w-3 h-3 inline" /> {user?.role || 'Admin'}
                </p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              title="Cerrar sesión"
              className="text-[#94A3B8] hover:text-[#DC2626] p-1.5 rounded-lg hover:bg-rose-500/10 transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* ─── MOBILE HEADER & DRAWER ─── */}
      <div
        className={`lg:hidden flex items-center justify-between p-4 sticky top-0 z-40 shadow-xs border-b transition-colors duration-300 ${
          isDisenarte
            ? 'bg-[#180B2B] border-[#3B1C6E]'
            : 'bg-[#121418] border-[#22272F]'
        }`}
      >
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 flex items-center justify-center shrink-0">
            {isDisenarte ? (
              <img
                src="/assets/products/Logo%20diseñarte.png"
                alt="Diseñarte"
                className="w-8 h-8 rounded-full object-contain ring-1 ring-[#D4AF37]"
              />
            ) : (
              <img
                src="/assets/products/Logo%20dota%20industrial.png"
                alt="Dota"
                className="w-8 h-8 object-contain"
              />
            )}
          </div>
          <span
            className={`font-black text-sm tracking-tight font-['Barlow_Condensed'] uppercase ${
              isDisenarte ? 'text-[#F3E8FF]' : 'text-white'
            }`}
          >
            {isDisenarte ? 'DISEÑARTE ADMIN' : 'DOTA INDUSTRIAL ADMIN'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <BrandToggle compact />
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className={`p-2 rounded-lg border transition-colors ${
              isDisenarte
                ? 'bg-[#250F47] border-[#3B1C6E] text-[#F3E8FF]'
                : 'bg-[#1A1D24] border-[#2A303C] text-white'
            }`}
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isMobileMenuOpen && (
        <div
          className={`lg:hidden fixed inset-0 top-16 z-40 backdrop-blur-md p-6 overflow-y-auto flex flex-col justify-between ${
            isDisenarte ? 'bg-[#0E061A]/95 text-[#F3E8FF]' : 'bg-[#121418]/95 text-white'
          }`}
        >
          <nav className="space-y-2">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-base font-semibold ${
                  location.pathname === item.to
                    ? isDisenarte
                      ? 'bg-[#2D1256] text-[#FACC15] border border-[#D4AF37] font-bold'
                      : 'bg-[#FACC15] text-[#121418] border border-[#EAB308] font-bold'
                    : isDisenarte
                    ? 'text-[#D8B4FE] hover:text-white'
                    : 'text-[#94A3B8] hover:text-white'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
          <div
            className={`pt-6 border-t space-y-3 ${
              isDisenarte ? 'border-[#3B1C6E]' : 'border-[#22272F]'
            }`}
          >
            <a
              href={PUBLIC_SITE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold border transition-colors ${
                isDisenarte
                  ? 'text-white bg-[#380E64] border-[#50158E] hover:border-[#FACC15] hover:text-[#FACC15]'
                  : 'text-white bg-[#1A1D24] border-[#2A303C] hover:border-[#FACC15] hover:text-[#FACC15]'
              }`}
            >
              <span className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-[#FACC15]" />
                Ver Página Web Pública
              </span>
              <ExternalLink className="w-4 h-4" />
            </a>
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-rose-500/10 text-rose-500 font-semibold text-sm border border-rose-500/20"
            >
              <LogOut className="w-4 h-4" /> Cerrar Sesión
            </button>
          </div>
        </div>
      )}

      {/* ─── MAIN CONTENT AREA ─── */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Top Navbar */}
        <header className="hidden lg:flex items-center justify-between px-8 py-4 sticky top-0 z-20 backdrop-blur-sm border-b border-[#E8E2D5] bg-[#FFFFFF]/90 transition-colors duration-300">
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-[#1E232A]">
              {getPageTitle()}
            </h1>
            <p className="text-xs mt-0.5 text-[#64748B]">
              Administración de contenido corporativo para{' '}
              <strong className={isDisenarte ? 'text-[#6B21A8]' : 'text-[#B45309]'}>
                {isDisenarte ? 'Diseñarte' : 'Dota Industrial'}
              </strong>
            </p>
          </div>

          <div className="flex items-center gap-4">
            {/* Prominent Brand Switcher in Header */}
            <BrandToggle />

            {/* Status indicator */}
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold border ${
              isDisenarte
                ? 'bg-[#FEF08A] border-[#FACC15] text-[#713F12]'
                : 'bg-[#FEF08A] border-[#FACC15] text-[#713F12]'
            }`}>
              <span className="w-2 h-2 rounded-full animate-pulse bg-[#EAB308]" />
              <span>{isDisenarte ? 'Diseñarte Activo' : 'Sistema Online'}</span>
            </div>
          </div>
        </header>

        {/* Page Outlet */}
        <div className="p-4 sm:p-6 lg:p-8 flex-1">
          <Outlet />
        </div>
      </main>
    </div>
  )
}

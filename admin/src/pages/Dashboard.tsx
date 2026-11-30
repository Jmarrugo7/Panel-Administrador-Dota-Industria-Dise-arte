import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api/client'
import { useAdminBrand } from '../contexts/BrandContext'
import { StatCard } from '../components/stats/StatCard'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import {
  Package,
  FolderTree,
  Sparkles,
  Sliders,
  PlusCircle,
  ArrowRight,
  Clock,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react'

export const Dashboard: React.FC = () => {
  const { brand, isDisenarte } = useAdminBrand()
  const [stats, setStats] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)

  const fetchStats = async () => {
    try {
      setIsLoading(true)
      const data = await api.get('/api/stats')
      setStats(data)
    } catch (err) {
      console.error(err)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchStats()
  }, [brand])

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Welcome Banner */}
      <div
        className="relative overflow-hidden rounded-3xl border-2 border-[#FACC15] p-6 sm:p-8 shadow-xs transition-all duration-300 bg-[#FFFFFF] text-[#1E232A]"
      >
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-xl">
            <Badge
              variant="accent"
              className="mb-3 bg-[#FACC15] text-[#1E232A] font-extrabold border border-[#EAB308]"
            >
              <ShieldCheck className="w-3.5 h-3.5" />{' '}
              {isDisenarte ? 'Marca: Diseñarte Activa' : 'Marca: Dota Industrial Activa'}
            </Badge>
            <h2
              className="text-2xl sm:text-3xl font-extrabold tracking-tight font-['Barlow_Condensed'] uppercase text-[#1E232A]"
            >
              {isDisenarte
                ? 'Panel Administrativo — Diseñarte'
                : 'Panel Administrativo — Dota Industrial'}
            </h2>
            <p
              className="text-sm mt-2 leading-relaxed font-medium text-[#64748B]"
            >
              {isDisenarte
                ? 'Administra prendas personalizadas, bordados, estampados, diapositivas del carrusel y mensajes de WhatsApp de Diseñarte.'
                : 'Administra el catálogo de herramientas y seguridad, categorías, carrusel principal, líneas de atención y mensajes de WhatsApp de Dota Industrial.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link to="/products">
              <Button variant="primary" leftIcon={<PlusCircle className="w-4 h-4" />}>
                Gestionar Productos
              </Button>
            </Link>
            <Button
              variant="secondary"
              onClick={fetchStats}
              leftIcon={<RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />}
            >
              Actualizar
            </Button>
          </div>
        </div>
      </div>

      {/* Stats Cards Grid in Amarillo, Rojo, Verde */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <StatCard
          title="Total Productos"
          value={stats?.totalProducts ?? '...'}
          subtitle={`${stats?.activeProducts ?? '...'} activos en la web`}
          icon={<Package className="w-6 h-6" />}
          variant="yellow"
        />
        <StatCard
          title="Categorías"
          value={stats?.totalCategories ?? '...'}
          subtitle={`${stats?.activeCategories ?? '...'} visibles`}
          icon={<FolderTree className="w-6 h-6" />}
          variant="green"
        />
        <StatCard
          title="Productos Destacados"
          value={stats?.featuredProducts ?? '...'}
          subtitle="En vitrina preferencial"
          icon={<Sparkles className="w-6 h-6" />}
          variant="red"
        />
        <StatCard
          title="Slides del Hero"
          value={stats?.totalHeroSlides ?? '...'}
          subtitle="En carrusel principal"
          icon={<Sliders className="w-6 h-6" />}
          variant="yellow"
        />
      </div>

      {/* Two Column Layout: Quick Actions / Site Sections & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Site Sections Status & Quick Navigation */}
        <div className="lg:col-span-2 space-y-6">
          <div className="p-6 rounded-3xl border border-[#E8E2D5] bg-[#FFFFFF] shadow-xs">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="text-base font-bold tracking-tight text-[#1E232A]">
                  Estado de Secciones de la Página Pública
                </h3>
                <p className="text-xs mt-0.5 text-[#64748B]">
                  Módulos actualmente visibles para los visitantes
                </p>
              </div>
              <Link to="/site-config">
                <Button variant="ghost" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                  Configurar
                </Button>
              </Link>
            </div>

            {/* Colored Cards for Sections */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {stats?.sections?.map((sec: any, idx: number) => {
                const disenarteColors = [
                  'bg-[#FFFFFF] border-2 border-[#FACC15] text-[#1E232A] shadow-xs hover:border-[#EAB308]',
                  'bg-[#FFFFFF] border-2 border-[#A855F7] text-[#1E232A] shadow-xs hover:border-[#7C3AED]',
                  'bg-[#FFFFFF] border-2 border-[#FACC15] text-[#1E232A] shadow-xs hover:border-[#EAB308]',
                  'bg-[#FFFFFF] border-2 border-[#A855F7] text-[#1E232A] shadow-xs hover:border-[#7C3AED]',
                ]
                const dotaColors = [
                  'bg-[#FFFFFF] border-2 border-[#FACC15] text-[#1E232A] shadow-xs hover:border-[#EAB308]',
                  'bg-[#FFFFFF] border-2 border-[#FACC15] text-[#1E232A] shadow-xs hover:border-[#EAB308]',
                  'bg-[#FFFFFF] border-2 border-[#FACC15] text-[#1E232A] shadow-xs hover:border-[#EAB308]',
                  'bg-[#FFFFFF] border-2 border-[#FACC15] text-[#1E232A] shadow-xs hover:border-[#EAB308]',
                ]
                const colors = isDisenarte ? disenarteColors : dotaColors
                return (
                  <div
                    key={sec.id}
                    className={`flex items-center justify-between p-4 rounded-2xl border transition-all ${colors[idx % 4]}`}
                  >
                    <div>
                      <h4 className="text-sm font-bold tracking-tight text-[#1E232A]">{sec.sectionName}</h4>
                      <p className="text-[11px] text-[#64748B]">ID: #{sec.sectionKey}</p>
                    </div>
                    <Badge variant={sec.isVisible ? 'success' : 'neutral'}>
                      {sec.isVisible ? 'Visible' : 'Oculto'}
                    </Badge>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Quick Access Colored Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Link
              to="/categories"
              className={`p-5 rounded-2xl border-2 border-[#FACC15] bg-[#FFFFFF] hover:border-[#EAB308] hover:shadow-md text-[#1E232A] transition-all group`}
            >
              <FolderTree
                className={`w-7 h-7 mb-3 group-hover:scale-110 transition-transform ${
                  isDisenarte ? 'text-[#854D0E]' : 'text-[#854D0E]'
                }`}
              />
              <h4 className="text-sm font-extrabold text-[#1E232A]">
                Categorías
              </h4>
              <p className="text-xs mt-1 font-medium text-[#64748B]">
                Organizar y reordenar por drag & drop
              </p>
            </Link>

            <Link
              to="/hero"
              className={`p-5 rounded-2xl border-2 border-[#FACC15] bg-[#FFFFFF] hover:border-[#EAB308] hover:shadow-md text-[#1E232A] transition-all group`}
            >
              <Sparkles
                className={`w-7 h-7 mb-3 group-hover:scale-110 transition-transform ${
                  isDisenarte ? 'text-[#7C3AED]' : 'text-[#DC2626]'
                }`}
              />
              <h4 className="text-sm font-extrabold text-[#1E232A]">
                Hero / Carrusel
              </h4>
              <p className="text-xs mt-1 font-medium text-[#64748B]">
                Elegir productos destacados del banner
              </p>
            </Link>

            <Link
              to="/attention-lines"
              className={`p-5 rounded-2xl border-2 border-[#FACC15] bg-[#FFFFFF] hover:border-[#EAB308] hover:shadow-md text-[#1E232A] transition-all group`}
            >
              <Sliders
                className={`w-7 h-7 mb-3 group-hover:scale-110 transition-transform ${
                  isDisenarte ? 'text-[#854D0E]' : 'text-[#854D0E]'
                }`}
              />
              <h4 className="text-sm font-extrabold text-[#1E232A]">
                Líneas de Atención
              </h4>
              <p className="text-xs mt-1 font-medium text-[#64748B]">
                Configurar números de Dota y Diseñarte
              </p>
            </Link>
          </div>
        </div>

        {/* Right 1 Col: Recent Audit Activity */}
        <div className="p-6 rounded-3xl border border-[#E8E2D5] bg-[#FFFFFF] shadow-xs flex flex-col">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-base font-bold tracking-tight text-[#1E232A]">
                Actividad Reciente
              </h3>
              <p className="text-xs mt-0.5 text-[#64748B]">
                Últimos cambios auditados
              </p>
            </div>
            <Link to="/logs">
              <Button variant="ghost" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                Ver todos
              </Button>
            </Link>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto max-h-[380px]">
            {stats?.recentLogs && stats.recentLogs.length > 0 ? (
              stats.recentLogs.map((log: any) => (
                <div
                  key={log.id}
                  className="p-3 rounded-xl border border-[#E8E2D5] bg-[#FAF7F0] text-[#1E232A] flex items-start gap-3 transition-colors"
                >
                  <div className="p-1.5 rounded-lg border mt-0.5 bg-[#FEF08A] border-[#FDE047] text-[#854D0E]">
                    <Clock className="w-3.5 h-3.5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#1E232A]">
                        {log.action}
                      </span>
                      <span className="text-[10px] text-[#64748B]">
                        {log.module}
                      </span>
                    </div>
                    <p className="text-[11px] truncate mt-0.5 text-[#475569]">
                      Por:{' '}
                      <strong className="text-[#1E232A]">
                        {log.userName || 'Sistema'}
                      </strong>
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-center py-8 text-[#64748B]">
                No hay registros de auditoría recientes
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

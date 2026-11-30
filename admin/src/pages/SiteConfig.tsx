import React, { useState, useEffect } from 'react'
import { api } from '../api/client'
import { useToast } from '../components/ui/Toast'
import { useAdminBrand } from '../contexts/BrandContext'
import { Switch } from '../components/ui/Switch'
import { Badge } from '../components/ui/Badge'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import {
  Sliders,
  Sparkles,
  Layers,
  PhoneCall,
  MapPin,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react'

interface SiteSectionItem {
  id: number
  sectionKey: string
  sectionName: string
  isVisible: boolean
  updatedAt?: string
}

export const SiteConfig: React.FC = () => {
  const { isDisenarte } = useAdminBrand()
  const [sections, setSections] = useState<SiteSectionItem[]>([])
  const [isLoading, setIsLoading] = useState(true)

  // Warning modal before deactivating
  const [pendingToggle, setPendingToggle] = useState<{
    section: SiteSectionItem
    targetVisibility: boolean
  } | null>(null)
  const [isUpdating, setIsUpdating] = useState(false)

  const { success, error } = useToast()

  const fetchSections = async () => {
    try {
      setIsLoading(true)
      const data = await api.get<SiteSectionItem[]>('/api/sections')
      setSections(data)
    } catch (err: any) {
      error('Error al cargar secciones', err.message)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchSections()
  }, [])

  const handleRequestToggle = (section: SiteSectionItem, nextVal: boolean) => {
    if (!nextVal) {
      setPendingToggle({ section, targetVisibility: false })
    } else {
      executeToggle(section, true)
    }
  }

  const executeToggle = async (section: SiteSectionItem, isVisible: boolean) => {
    try {
      setIsUpdating(true)
      await api.put(`/api/sections/${section.id}`, { isVisible })

      setSections((prev) =>
        prev.map((s) => (s.id === section.id ? { ...s, isVisible } : s))
      )

      success(
        'Configuración del sitio actualizada',
        `La sección "${section.sectionName}" ahora está ${isVisible ? 'visible' : 'oculta'} para los usuarios.`
      )
      setPendingToggle(null)
    } catch (err: any) {
      error('Error al actualizar sección', err.message)
    } finally {
      setIsUpdating(false)
    }
  }

  const getSectionIcon = (key: string) => {
    switch (key) {
      case 'inicio':
        return <Sparkles className="w-6 h-6 text-[#854D0E]" />
      case 'productos':
        return <Layers className="w-6 h-6 text-[#B45309]" />
      case 'contacto':
        return <PhoneCall className="w-6 h-6 text-[#DC2626]" />
      case 'visitanos':
        return <MapPin className="w-6 h-6 text-[#B45309]" />
      default:
        return <Sliders className="w-6 h-6 text-[#854D0E]" />
    }
  }

  const getSectionDetails = (key: string) => {
    switch (key) {
      case 'inicio':
        return 'Controla la visibilidad del Hero principal, títulos y carrusel de productos destacados en la cabecera.'
      case 'productos':
        return 'Controla el catálogo principal de productos, buscador por texto y barra de filtros de categorías.'
      case 'contacto':
        return 'Controla la sección "¿Por qué elegirnos?", tarjetas de valor y canales de atención directa (WhatsApp, llamada).'
      case 'visitanos':
        return 'Controla la sección de ubicación física con horarios de atención, teléfonos y mapa interactivo de Google Maps.'
      default:
        return 'Sección de la página web principal.'
    }
  }

  // Cards styles: clean white cards with 2px Gold/Purple borders in Diseñarte
  const getSectionCardTheme = (key: string) => {
    if (isDisenarte) {
      switch (key) {
        case 'inicio':
          return {
            card: 'bg-[#FFFFFF] border-2 border-[#FACC15] text-[#1E232A] shadow-xs hover:border-[#EAB308]',
            iconBg: 'bg-[#FEF08A] text-[#854D0E] border-2 border-[#FACC15]',
          }
        case 'productos':
          return {
            card: 'bg-[#FFFFFF] border-2 border-[#A855F7] text-[#1E232A] shadow-xs hover:border-[#7C3AED]',
            iconBg: 'bg-[#F3E8FF] text-[#6B21A8] border-2 border-[#A855F7]',
          }
        case 'contacto':
          return {
            card: 'bg-[#FFFFFF] border-2 border-[#FACC15] text-[#1E232A] shadow-xs hover:border-[#EAB308]',
            iconBg: 'bg-[#FEF9C3] text-[#713F12] border-2 border-[#FACC15]',
          }
        case 'visitanos':
          return {
            card: 'bg-[#FFFFFF] border-2 border-[#A855F7] text-[#1E232A] shadow-xs hover:border-[#7C3AED]',
            iconBg: 'bg-[#F3E8FF] text-[#6B21A8] border-2 border-[#A855F7]',
          }
        default:
          return {
            card: 'bg-[#FFFFFF] border-2 border-[#FACC15] text-[#1E232A] shadow-xs',
            iconBg: 'bg-[#FEF08A] text-[#854D0E] border-2 border-[#FACC15]',
          }
      }
    }

    switch (key) {
      case 'inicio':
        return {
          card: 'bg-[#FEF9C3] border-[#FDE047] text-[#713F12]',
          iconBg: 'bg-[#FEF08A] border-[#FACC15]',
        }
      case 'productos':
        return {
          card: 'bg-[#FFFFFF] border-2 border-[#FACC15] text-[#1E232A]',
          iconBg: 'bg-[#FEF08A] border-[#FACC15]',
        }
      case 'contacto':
        return {
          card: 'bg-[#FEE2E2] border-[#FCA5A5] text-[#7F1D1D]',
          iconBg: 'bg-[#FECACA] border-[#F87171]',
        }
      case 'visitanos':
        return {
          card: 'bg-[#FEF3C7] border-[#FCD34D] text-[#78350F]',
          iconBg: 'bg-[#FDE68A] border-[#FBBF24]',
        }
      default:
        return {
          card: 'bg-[#FEF9C3] border-[#FDE047] text-[#713F12]',
          iconBg: 'bg-[#FEF08A] border-[#FACC15]',
        }
    }
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black tracking-tight flex items-center gap-2 font-['Barlow_Condensed'] uppercase text-[#1E232A]">
            <Sliders className="w-6 h-6 text-[#EAB308]" /> Configuración del Sitio
          </h2>
          <p className="text-xs mt-1 text-[#64748B]">
            Activa o desactiva las secciones principales de la página pública en tiempo real
          </p>
        </div>

        <button
          onClick={fetchSections}
          className="self-start sm:self-auto flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold shadow-xs transition-colors border bg-[#FFFFFF] border-[#E8E2D5] text-[#475569] hover:text-[#1E232A]"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          Recargar
        </button>
      </div>

      {/* Safety Notice */}
      <div className="p-5 rounded-2xl border border-amber-300 bg-amber-50 text-amber-900 flex items-start gap-3.5">
        <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5 text-amber-700" />
        <div className="text-xs leading-relaxed text-amber-900">
          <strong className="font-bold text-amber-950">Panel de Control Crítico:</strong>{' '}
          Cualquier sección que desactives aquí desaparecerá inmediatamente del menú y del scroll de la página pública para todos los clientes. Todos los cambios quedan grabados en la bitácora de auditoría con la fecha y el usuario responsable.
        </div>
      </div>

      {/* Sections Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {sections.map((sec) => {
          const theme = getSectionCardTheme(sec.sectionKey)
          return (
            <div
              key={sec.id}
              className={`p-6 rounded-3xl border transition-all duration-200 flex flex-col justify-between shadow-sm ${
                sec.isVisible
                  ? `${theme.card}`
                  : 'bg-[#F1EBE1] border-[#E2D9C8] text-[#64748B] opacity-75'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-4 mb-3">
                  <div className="flex items-center gap-3">
                    <div className={`p-3 rounded-2xl border ${theme.iconBg}`}>
                      {getSectionIcon(sec.sectionKey)}
                    </div>
                    <div>
                      <h3 className="text-base font-extrabold tracking-tight text-[#1E232A]">
                        {sec.sectionName}
                      </h3>
                      <p className="text-[11px] text-[#64748B] font-medium">ID de ancla: #{sec.sectionKey}</p>
                    </div>
                  </div>

                  <Badge variant={sec.isVisible ? 'success' : 'danger'}>
                    {sec.isVisible ? 'Activa' : 'Desactivada'}
                  </Badge>
                </div>

                <p className="text-xs leading-relaxed mb-6 font-medium text-[#475569]">
                  {getSectionDetails(sec.sectionKey)}
                </p>
              </div>

              <div className="pt-4 border-t border-black/10 flex items-center justify-between">
                <span className="text-xs font-bold text-[#1E232A]">Visibilidad de la sección</span>
                <Switch
                  checked={sec.isVisible}
                  onChange={(checked) => handleRequestToggle(sec, checked)}
                />
              </div>
            </div>
          )
        })}
      </div>

      {/* Warning Confirmation Modal */}
      <ConfirmDialog
        isOpen={!!pendingToggle}
        onClose={() => setPendingToggle(null)}
        onConfirm={() => {
          if (pendingToggle) {
            executeToggle(pendingToggle.section, pendingToggle.targetVisibility)
          }
        }}
        title="ATENCIÓN: Desactivación de Sección"
        message={
          pendingToggle ? (
            <div className="space-y-2">
              <p>
                Desactivar la sección{' '}
                <strong className="text-[#1E232A]">"{pendingToggle.section.sectionName}"</strong> puede
                afectar la navegación y experiencia de los usuarios en la página web pública.
              </p>
              <p className="text-amber-800 font-bold">¿Está seguro de continuar?</p>
            </div>
          ) : (
            ''
          )
        }
        confirmText="Sí, desactivar sección"
        cancelText="Cancelar"
        variant="warning"
        isLoading={isUpdating}
      />
    </div>
  )
}

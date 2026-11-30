import React, { useState, useEffect } from 'react'
import { api } from '../api/client'
import { useToast } from '../components/ui/Toast'
import { useAdminBrand } from '../contexts/BrandContext'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { Switch } from '../components/ui/Switch'
import { Modal } from '../components/ui/Modal'
import { Input, FormGroup } from '../components/ui/Form'
import {
  PhoneCall,
  MessageCircle,
  Smartphone,
  Edit2,
  Building2,
} from 'lucide-react'

interface AttentionLineItem {
  id: number
  brand: string
  internalName: string
  whatsappNumber: string
  mobileNumber?: string
  formattedNumber?: string
  isActive: boolean
  sortOrder: number
}

export const AttentionLines: React.FC = () => {
  const { brand, setBrand, isDisenarte } = useAdminBrand()
  const [lines, setLines] = useState<AttentionLineItem[]>([])
  const [isLoading, setIsLoading] = useState(true)

  // Edit Modal
  const [editingLine, setEditingLine] = useState<AttentionLineItem | null>(null)
  const [formName, setFormName] = useState('')
  const [formWhatsapp, setFormWhatsapp] = useState('')
  const [formMobile, setFormMobile] = useState('')
  const [formFormatted, setFormFormatted] = useState('')
  const [formActive, setFormActive] = useState(true)
  const [isSaving, setIsSaving] = useState(false)

  const { success, error, warning } = useToast()

  const fetchLines = async () => {
    try {
      setIsLoading(true)
      const data = await api.get<AttentionLineItem[]>(`/api/attention-lines?brand=${brand}`)
      setLines(data)
    } catch (err: any) {
      error('Error al cargar líneas', err.message)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchLines()
  }, [brand])

  const openEditModal = (line: AttentionLineItem) => {
    setEditingLine(line)
    setFormName(line.internalName)
    setFormWhatsapp(line.whatsappNumber || '')
    setFormMobile(line.mobileNumber || '')
    setFormFormatted(line.formattedNumber || '')
    setFormActive(line.isActive)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingLine) return

    if (!formWhatsapp.trim()) {
      warning('Campo requerido', 'El número de WhatsApp es obligatorio')
      return
    }

    try {
      setIsSaving(true)
      await api.put(`/api/attention-lines/${editingLine.id}`, {
        internalName: formName,
        whatsappNumber: formWhatsapp,
        mobileNumber: formMobile,
        formattedNumber: formFormatted || formWhatsapp,
        isActive: formActive,
      })

      success('Línea actualizada', `"${formName}" fue actualizada correctamente`)
      setEditingLine(null)
      fetchLines()
    } catch (err: any) {
      error('Error al guardar', err.message)
    } finally {
      setIsSaving(false)
    }
  }

  const handleToggleActive = async (line: AttentionLineItem, checked: boolean) => {
    try {
      await api.put(`/api/attention-lines/${line.id}`, { isActive: checked })
      setLines((prev) =>
        prev.map((l) => (l.id === line.id ? { ...l, isActive: checked } : l))
      )
      success('Estado modificado', `Línea ${checked ? 'activada' : 'desactivada'}`)
    } catch (err: any) {
      error('Error al cambiar estado', err.message)
    }
  }

  // Cards styles: Diseñarte purple & gold vs Dota amarillo, rojo, verde
  const getCardStyle = (index: number) => {
    const mod = index % 3

    if (isDisenarte) {
      if (mod === 0) {
        return {
          card: 'bg-[#FFFFFF] border-2 border-[#FACC15] text-[#1E232A] shadow-xs hover:border-[#EAB308]',
          numberBox: 'bg-[#FAF7F0] border border-[#E8E2D5] text-[#1E232A]',
          badgeBox: 'bg-[#FEF08A] text-[#854D0E] border-2 border-[#FACC15]',
          accentText: 'text-[#854D0E]',
        }
      } else if (mod === 1) {
        return {
          card: 'bg-[#FFFFFF] border-2 border-[#A855F7] text-[#1E232A] shadow-xs hover:border-[#7C3AED]',
          numberBox: 'bg-[#FAF7F0] border border-[#E8E2D5] text-[#1E232A]',
          badgeBox: 'bg-[#F3E8FF] text-[#6B21A8] border-2 border-[#A855F7]',
          accentText: 'text-[#6B21A8]',
        }
      } else {
        return {
          card: 'bg-[#FFFFFF] border-2 border-[#F59E0B] text-[#1E232A] shadow-xs hover:border-[#D97706]',
          numberBox: 'bg-[#FAF7F0] border border-[#E8E2D5] text-[#1E232A]',
          badgeBox: 'bg-[#FEF9C3] text-[#713F12] border-2 border-[#EAB308]',
          accentText: 'text-[#713F12]',
        }
      }
    }

    if (mod === 0) {
      return {
        card: 'bg-[#FEF9C3] border-[#FDE047] text-[#713F12]',
        numberBox: 'bg-[#FFFFFF]/80 border-[#FDE047]',
        badgeBox: 'bg-[#FEF08A] text-[#854D0E] border-[#FACC15]',
        accentText: 'text-[#854D0E]',
      }
    } else if (mod === 1) {
      return {
        card: 'bg-[#FEE2E2] border-[#FCA5A5] text-[#7F1D1D]',
        numberBox: 'bg-[#FFFFFF]/80 border-[#FCA5A5]',
        badgeBox: 'bg-[#FECACA] text-[#DC2626] border-[#F87171]',
        accentText: 'text-[#991B1B]',
      }
    } else {
      return {
        card: 'bg-[#FFFFFF] border-2 border-[#FACC15] text-[#1E232A]',
        numberBox: 'bg-[#FEF9C3]/60 border-[#FACC15]',
        badgeBox: 'bg-[#FEF08A] text-[#713F12] border-[#EAB308]',
        accentText: 'text-[#854D0E]',
      }
    }
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black tracking-tight flex items-center gap-2 font-['Barlow_Condensed'] uppercase text-[#1E232A]">
            <PhoneCall className="w-6 h-6 text-[#EAB308]" /> Gestión de Líneas de Atención
          </h2>
          <p className="text-xs mt-1 text-[#64748B]">
            Administra los números de WhatsApp y contacto telefónico directo de cada marca
          </p>
        </div>

        {/* Brand Tabs */}
        <div className="flex items-center p-1 rounded-xl shadow-xs bg-[#FFFFFF] border border-[#E8E2D5]">
          <button
            onClick={() => setBrand('dota')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              brand === 'dota'
                ? 'bg-[#FACC15] text-[#1E232A] shadow-xs'
                : 'text-[#64748B] hover:text-[#1E232A]'
            }`}
          >
            Dota Industrial (4 Líneas)
          </button>
          <button
            onClick={() => setBrand('disenarte')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              brand === 'disenarte'
                ? 'bg-[#FACC15] text-[#1E232A] shadow-xs font-extrabold'
                : 'text-[#64748B] hover:text-[#1E232A]'
            }`}
          >
            Diseñarte (Línea Única)
          </button>
        </div>
      </div>

      {/* Description Info Banner */}
      <div className="p-4 rounded-2xl border border-[#E8E2D5] bg-[#FFFFFF] text-xs flex items-center gap-3 shadow-xs text-[#475569]">
        <Building2 className="w-5 h-5 shrink-0 text-[#EAB308]" />
        <span className="font-medium">
          {brand === 'dota'
            ? 'Dota Industrial cuenta con 4 líneas de atención independientes para distribuir la atención a clientes industriales.'
            : 'Diseñarte cuenta con una línea de atención central para cotizaciones personalizadas de bordados y estampados.'}
        </span>
      </div>

      {/* Lines Grid in Amarillo, Rojo, Verde */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {lines.map((line, idx) => {
          const style = getCardStyle(idx)
          return (
            <div
              key={line.id}
              className={`p-6 rounded-3xl border shadow-sm flex flex-col justify-between transition-all ${style.card}`}
            >
              <div>
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-xl border flex items-center justify-center font-black text-sm ${style.badgeBox}`}
                    >
                      {brand === 'dota' ? idx + 1 : <PhoneCall className="w-5 h-5" />}
                    </div>
                    <div>
                      <h3 className="text-base font-extrabold tracking-tight">{line.internalName}</h3>
                      <p className={`text-[11px] capitalize font-medium ${style.accentText}`}>
                        {line.brand} Industrial
                      </p>
                    </div>
                  </div>

                  <Badge variant={line.isActive ? 'success' : 'neutral'}>
                    {line.isActive ? 'Activa' : 'Inactiva'}
                  </Badge>
                </div>

                {/* Numbers detail */}
                <div className={`space-y-2.5 my-4 p-4 rounded-2xl border ${style.numberBox}`}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5 font-bold opacity-80">
                      <MessageCircle className="w-4 h-4 text-[#854D0E]" /> WhatsApp Directo:
                    </span>
                    <strong className="font-mono text-sm">{line.whatsappNumber || 'No asignado'}</strong>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5 font-bold opacity-80">
                      <Smartphone className="w-4 h-4 text-sky-600" /> Formato Visual:
                    </span>
                    <strong className="text-sm">
                      {line.formattedNumber || line.whatsappNumber || '—'}
                    </strong>
                  </div>

                  {line.mobileNumber && (
                    <div className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-1.5 font-bold opacity-80">
                        <PhoneCall className="w-4 h-4 text-amber-600" /> Teléfono Móvil:
                      </span>
                      <strong className="text-sm">{line.mobileNumber}</strong>
                    </div>
                  )}
                </div>
              </div>

              {/* Footer controls */}
              <div className="pt-4 border-t border-black/10 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Switch
                    checked={line.isActive}
                    onChange={(checked) => handleToggleActive(line, checked)}
                    size="sm"
                  />
                  <span className="text-xs font-semibold opacity-80">
                    {line.isActive ? 'Visible al cliente' : 'Oculta'}
                  </span>
                </div>

                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => openEditModal(line)}
                  leftIcon={<Edit2 className="w-3.5 h-3.5" />}
                >
                  Editar Línea
                </Button>
              </div>
            </div>
          )
        })}
      </div>

      {/* Edit Modal */}
      <Modal
        isOpen={!!editingLine}
        onClose={() => setEditingLine(null)}
        title={`Editar: ${editingLine?.internalName}`}
        description={`Configuración de línea para ${brand === 'dota' ? 'Dota Industrial' : 'Diseñarte'}`}
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditingLine(null)} disabled={isSaving}>
              Cancelar
            </Button>
            <Button variant="primary" onClick={handleSave} isLoading={isSaving}>
              Guardar Cambios
            </Button>
          </>
        }
      >
        <form onSubmit={handleSave} className="space-y-4">
          <FormGroup label="Nombre Interno de la Línea" required>
            <Input
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              placeholder="Ej. Línea de Atención 1"
              required
            />
          </FormGroup>

          <FormGroup
            label="Número de WhatsApp (con código de país sin +)"
            description="Ejemplo: 573126572895 (57 para Colombia + 10 dígitos)"
            required
          >
            <Input
              value={formWhatsapp}
              onChange={(e) => setFormWhatsapp(e.target.value)}
              placeholder="573126572895"
              required
            />
          </FormGroup>

          <FormGroup
            label="Número Formateado para Mostrar al Público"
            description="Ejemplo: 312 657 2895"
          >
            <Input
              value={formFormatted}
              onChange={(e) => setFormFormatted(e.target.value)}
              placeholder="312 657 2895"
            />
          </FormGroup>

          <FormGroup label="Número de Llamada Móvil (Opcional)">
            <Input
              value={formMobile}
              onChange={(e) => setFormMobile(e.target.value)}
              placeholder="3126572895"
            />
          </FormGroup>

          <div className="pt-2">
            <Switch
              checked={formActive}
              onChange={setFormActive}
              label="Línea Activa"
              description="Si está desactivada, no se mostrará en el modal ni en los botones de WhatsApp de la web"
            />
          </div>
        </form>
      </Modal>
    </div>
  )
}

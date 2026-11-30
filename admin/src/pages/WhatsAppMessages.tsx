import { api } from '../api/client'
import React, { useState, useEffect } from 'react'
import { useToast } from '../components/ui/Toast'
import { useAdminBrand } from '../contexts/BrandContext'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { Modal } from '../components/ui/Modal'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { Textarea, FormGroup } from '../components/ui/Form'
import {
  MessageSquare,
  PlusCircle,
  Edit2,
  Trash2,
  Star,
  CheckCircle2,
} from 'lucide-react'

interface WhatsAppMsgItem {
  id: number
  messageText: string
  brand: string
  isDefault: boolean
  isActive: boolean
  createdAt?: string
}

export const WhatsAppMessages: React.FC = () => {
  const { brand, setBrand, isDisenarte } = useAdminBrand()
  const [messages, setMessages] = useState<WhatsAppMsgItem[]>([])
  const [isLoading, setIsLoading] = useState(true)

  // Create / Edit modal
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingMsg, setEditingMsg] = useState<WhatsAppMsgItem | null>(null)
  const [formText, setFormText] = useState('')
  const [formDefault, setFormDefault] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  // Confirm delete
  const [deleteCandidate, setDeleteCandidate] = useState<WhatsAppMsgItem | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const { success, error, warning } = useToast()

  const fetchMessages = async () => {
    try {
      setIsLoading(true)
      const data = await api.get<WhatsAppMsgItem[]>(`/api/whatsapp-messages?brand=${brand}`)
      setMessages(data)
    } catch (err: any) {
      error('Error al cargar mensajes', err.message)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchMessages()
  }, [brand])

  const openCreateModal = () => {
    setEditingMsg(null)
    setFormText('')
    setFormDefault(messages.length === 0)
    setIsModalOpen(true)
  }

  const openEditModal = (m: WhatsAppMsgItem) => {
    setEditingMsg(m)
    setFormText(m.messageText)
    setFormDefault(m.isDefault)
    setIsModalOpen(true)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formText.trim()) {
      warning('Campo requerido', 'El texto del mensaje no puede estar vacío')
      return
    }

    try {
      setIsSaving(true)
      if (editingMsg) {
        await api.put(`/api/whatsapp-messages/${editingMsg.id}`, {
          messageText: formText,
          isDefault: formDefault,
          brand,
        })
        success('Mensaje actualizado', 'El mensaje fue guardado exitosamente')
      } else {
        await api.post('/api/whatsapp-messages', {
          messageText: formText,
          isDefault: formDefault,
          brand,
        })
        success('Mensaje creado', 'Nuevo mensaje predeterminado registrado')
      }
      setIsModalOpen(false)
      fetchMessages()
    } catch (err: any) {
      error('Error al guardar', err.message)
    } finally {
      setIsSaving(false)
    }
  }

  const handleSetDefault = async (msg: WhatsAppMsgItem) => {
    try {
      await api.put(`/api/whatsapp-messages/${msg.id}/set-default`)
      setMessages((prev) =>
        prev.map((m) => ({
          ...m,
          isDefault: m.id === msg.id,
        }))
      )
      success(
        'Mensaje predeterminado activado',
        'Ahora este mensaje se usará automáticamente en los botones de WhatsApp de la página web'
      )
    } catch (err: any) {
      error('Error al configurar predeterminado', err.message)
    }
  }

  const handleDelete = async () => {
    if (!deleteCandidate) return
    try {
      setIsDeleting(true)
      await api.delete(`/api/whatsapp-messages/${deleteCandidate.id}`)
      success('Mensaje eliminado', 'El mensaje fue eliminado de la lista')
      setDeleteCandidate(null)
      fetchMessages()
    } catch (err: any) {
      error('Error al eliminar', err.message)
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black tracking-tight flex items-center gap-2 font-['Barlow_Condensed'] uppercase text-[#1E232A]">
            <MessageSquare className="w-6 h-6 text-[#EAB308]" /> Mensajes Predeterminados de WhatsApp
          </h2>
          <p className="text-xs mt-1 text-[#64748B]">
            Configura los textos automáticos con los que los clientes inician la conversación
          </p>
        </div>

        {/* Brand Tabs & Action */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center p-1 rounded-xl shadow-xs bg-[#FFFFFF] border border-[#E8E2D5]">
            <button
              onClick={() => setBrand('dota')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${brand === 'dota'
                  ? 'bg-[#FACC15] text-[#1E232A] shadow-xs'
                  : 'text-[#64748B] hover:text-[#1E232A]'
                }`}
            >
              Dota Industrial
            </button>
            <button
              onClick={() => setBrand('disenarte')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${brand === 'disenarte'
                  ? 'bg-[#FACC15] text-[#1E232A] shadow-xs font-extrabold'
                  : 'text-[#64748B] hover:text-[#1E232A]'
                }`}
            >
              Diseñarte
            </button>
          </div>

          <Button
            variant="primary"
            onClick={openCreateModal}
            leftIcon={<PlusCircle className="w-4 h-4" />}
          >
            Nuevo Mensaje
          </Button>
        </div>
      </div>

      {/* Messages List Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {messages.map((m, idx) => {
          const mod = idx % 3
          let cardStyle = ''

          if (isDisenarte) {
            cardStyle = m.isDefault
              ? 'border-2 border-[#FACC15] bg-[#FFFFFF] text-[#1E232A] shadow-xs hover:border-[#EAB308]'
              : mod === 1
                ? 'border-2 border-[#A855F7] bg-[#FFFFFF] text-[#1E232A] shadow-xs hover:border-[#7C3AED]'
                : 'border-2 border-[#F59E0B] bg-[#FFFFFF] text-[#1E232A] shadow-xs hover:border-[#D97706]'
          } else {
            cardStyle = m.isDefault
              ? 'border-2 border-[#FACC15] bg-[#FEF9C3] text-[#713F12] shadow-sm'
              : 'border-2 border-[#FACC15] bg-[#FFFFFF] text-[#1E232A] hover:border-[#EAB308]'
          }

          return (
            <div
              key={m.id}
              className={`p-6 rounded-3xl border shadow-sm transition-all duration-200 flex flex-col justify-between ${cardStyle}`}
            >
              <div>
                <div className="flex items-center justify-between gap-3 mb-3">
                  <span className="text-xs font-bold uppercase tracking-wider opacity-80">
                    Plantilla de Mensaje
                  </span>
                  {m.isDefault ? (
                    <Badge variant="accent">
                      <Star className="w-3 h-3 fill-current" /> Mensaje Predeterminado Actual
                    </Badge>
                  ) : (
                    <Badge variant="neutral">Opcional</Badge>
                  )}
                </div>

                {/* Chat bubble simulation */}
                <div className="p-4 rounded-2xl rounded-tl-sm text-sm font-medium leading-relaxed my-3 shadow-2xs border border-[#E8E2D5] bg-[#FAF7F0] text-[#1E232A]">
                  "{m.messageText}"
                </div>
              </div>

              <div className="pt-4 border-t border-black/10 flex items-center justify-between gap-2">
                {!m.isDefault ? (
                  <button
                    onClick={() => handleSetDefault(m)}
                    className="text-xs font-bold hover:underline flex items-center gap-1.5 text-[#854D0E]"
                  >
                    <Star className="w-3.5 h-3.5" /> Establecer como Predeterminado
                  </button>
                ) : (
                  <span className="text-xs font-bold flex items-center gap-1 text-[#B45309]">
                    <CheckCircle2 className="w-4 h-4" /> Activo en la web
                  </span>
                )}

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => openEditModal(m)}
                    className="p-1.5 rounded-lg text-[#64748B] hover:text-[#1E232A] hover:bg-[#F4EFE6] transition-colors"
                    title="Editar mensaje"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  {!m.isDefault && (
                    <button
                      onClick={() => setDeleteCandidate(m)}
                      className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 transition-colors"
                      title="Eliminar mensaje"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {messages.length === 0 && !isLoading && (
        <div className="py-12 text-center rounded-3xl border border-[#E8E2D5] bg-[#FFFFFF] text-[#64748B]">
          <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-40" />
          <p className="text-sm font-semibold">No hay mensajes registrados para esta marca.</p>
        </div>
      )}

      {/* Modal Create/Edit */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingMsg ? 'Editar Mensaje de WhatsApp' : 'Nuevo Mensaje de WhatsApp'}
        description={`Marca: ${brand === 'dota' ? 'Dota Industrial' : 'Diseñarte'}`}
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsModalOpen(false)} disabled={isSaving}>
              Cancelar
            </Button>
            <Button variant="primary" onClick={handleSave} isLoading={isSaving}>
              Guardar Mensaje
            </Button>
          </>
        }
      >
        <form onSubmit={handleSave} className="space-y-4">
          <FormGroup
            label="Texto del Mensaje"
            description="Este texto aparecerá pre-escrito en el WhatsApp del cliente al pulsar el botón de contacto."
            required
          >
            <Textarea
              value={formText}
              onChange={(e) => setFormText(e.target.value)}
              placeholder="Ej. ¡Hola! Me comunico desde la página web y quisiera solicitar más información..."
              rows={4}
              required
              autoFocus
            />
          </FormGroup>

          <div className="pt-2">
            <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-[#1E232A]">
              <input
                type="checkbox"
                checked={formDefault}
                onChange={(e) => setFormDefault(e.target.checked)}
                className="rounded accent-[#EAB308]"
              />
              <span>Establecer como mensaje predeterminado activo en la página web</span>
            </label>
          </div>
        </form>
      </Modal>

      {/* Confirm Delete */}
      <ConfirmDialog
        isOpen={!!deleteCandidate}
        onClose={() => setDeleteCandidate(null)}
        onConfirm={handleDelete}
        title="¿Eliminar mensaje?"
        message="¿Estás seguro de que deseas eliminar este mensaje predeterminado?"
        confirmText="Eliminar"
        variant="danger"
        isLoading={isDeleting}
      />
    </div>
  )
}

import React, { useState, useEffect } from 'react'
import { api } from '../api/client'
import { useToast } from '../components/ui/Toast'
import { useAdminBrand } from '../contexts/BrandContext'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { Switch } from '../components/ui/Switch'
import { Modal } from '../components/ui/Modal'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { Input, FormGroup } from '../components/ui/Form'
import {
  MapPin,
  PlusCircle,
  Edit2,
  Trash2,
  Star,
  ExternalLink,
  Phone,
  Clock,
  Navigation,
} from 'lucide-react'

interface LocationItem {
  id: number
  name: string
  address?: string
  city?: string
  department?: string
  latitude?: string
  longitude?: string
  googleMapsUrl?: string
  embedMapUrl?: string
  phone?: string
  scheduleWeekdays?: string
  scheduleSaturdays?: string
  scheduleSundays?: string
  isActive: boolean
  isPrimary: boolean
}

export const Locations: React.FC = () => {
  const { isDisenarte } = useAdminBrand()
  const [locations, setLocations] = useState<LocationItem[]>([])
  const [isLoading, setIsLoading] = useState(true)

  // Modal Create / Edit
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingLoc, setEditingLoc] = useState<LocationItem | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  // Form Fields
  const [formName, setFormName] = useState('')
  const [formAddress, setFormAddress] = useState('')
  const [formCity, setFormCity] = useState('')
  const [formDepartment, setFormDepartment] = useState('')
  const [formLat, setFormLat] = useState('')
  const [formLng, setFormLng] = useState('')
  const [formMapsUrl, setFormMapsUrl] = useState('')
  const [formPhone, setFormPhone] = useState('')
  const [formWeekdays, setFormWeekdays] = useState('')
  const [formSaturdays, setFormSaturdays] = useState('')
  const [formSundays, setFormSundays] = useState('')
  const [formActive, setFormActive] = useState(true)
  const [formPrimary, setFormPrimary] = useState(false)

  // Confirm delete
  const [deleteCandidate, setDeleteCandidate] = useState<LocationItem | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const { success, error, warning } = useToast()

  const fetchLocations = async () => {
    try {
      setIsLoading(true)
      const data = await api.get<LocationItem[]>('/api/locations')
      setLocations(data)
    } catch (err: any) {
      error('Error al cargar ubicaciones', err.message)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchLocations()
  }, [])

  const openCreateModal = () => {
    setEditingLoc(null)
    setFormName('')
    setFormAddress('')
    setFormCity('Cartagena de Indias')
    setFormDepartment('Bolívar')
    setFormLat('10.3736781')
    setFormLng('-75.5013732')
    setFormMapsUrl('')
    setFormPhone('312 657 2895')
    setFormWeekdays('7:00 a. m. – 5:00 p. m.')
    setFormSaturdays('7:00 a. m. – 3:00 p. m.')
    setFormSundays('Cerrado')
    setFormActive(true)
    setFormPrimary(locations.length === 0)
    setIsModalOpen(true)
  }

  const openEditModal = (loc: LocationItem) => {
    setEditingLoc(loc)
    setFormName(loc.name)
    setFormAddress(loc.address || '')
    setFormCity(loc.city || '')
    setFormDepartment(loc.department || '')
    setFormLat(loc.latitude || '')
    setFormLng(loc.longitude || '')
    setFormMapsUrl(loc.googleMapsUrl || '')
    setFormPhone(loc.phone || '')
    setFormWeekdays(loc.scheduleWeekdays || '')
    setFormSaturdays(loc.scheduleSaturdays || '')
    setFormSundays(loc.scheduleSundays || '')
    setFormActive(loc.isActive)
    setFormPrimary(loc.isPrimary)
    setIsModalOpen(true)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formName.trim()) {
      warning('Campo requerido', 'El nombre de la sede es obligatorio')
      return
    }

    try {
      setIsSaving(true)
      const payload = {
        name: formName,
        address: formAddress,
        city: formCity,
        department: formDepartment,
        latitude: formLat,
        longitude: formLng,
        googleMapsUrl: formMapsUrl,
        phone: formPhone,
        scheduleWeekdays: formWeekdays,
        scheduleSaturdays: formSaturdays,
        scheduleSundays: formSundays,
        isActive: formActive,
        isPrimary: formPrimary,
      }

      if (editingLoc) {
        await api.put(`/api/locations/${editingLoc.id}`, payload)
        success('Sede actualizada', `"${formName}" fue actualizada correctamente`)
      } else {
        await api.post('/api/locations', payload)
        success('Sede registrada', `"${formName}" fue creada exitosamente`)
      }

      setIsModalOpen(false)
      fetchLocations()
    } catch (err: any) {
      error('Error al guardar', err.message)
    } finally {
      setIsSaving(false)
    }
  }

  const handleSetPrimary = async (loc: LocationItem) => {
    try {
      await api.put(`/api/locations/${loc.id}/set-primary`)
      setLocations((prev) =>
        prev.map((l) => ({
          ...l,
          isPrimary: l.id === loc.id,
        }))
      )
      success(
        'Sede principal asignada',
        `"${loc.name}" ahora es la sede principal mostrada en la página web`
      )
    } catch (err: any) {
      error('Error al asignar sede principal', err.message)
    }
  }

  const handleToggleActive = async (loc: LocationItem, checked: boolean) => {
    try {
      await api.put(`/api/locations/${loc.id}`, { isActive: checked })
      setLocations((prev) =>
        prev.map((l) => (l.id === loc.id ? { ...l, isActive: checked } : l))
      )
      success('Estado modificado', `Sede ${checked ? 'activada' : 'desactivada'}`)
    } catch (err: any) {
      error('Error al cambiar estado', err.message)
    }
  }

  const handleDelete = async () => {
    if (!deleteCandidate) return
    try {
      setIsDeleting(true)
      await api.delete(`/api/locations/${deleteCandidate.id}`)
      success('Sede eliminada', `"${deleteCandidate.name}" fue eliminada`)
      setDeleteCandidate(null)
      fetchLocations()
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
            <MapPin className="w-6 h-6 text-[#EAB308]" /> Sedes y Ubicaciones ("Visítanos")
          </h2>
          <p className="text-xs mt-1 text-[#64748B]">
            Administra sedes físicas, mapas interactivos, teléfonos y horarios de atención al cliente
          </p>
        </div>

        <Button
          variant="primary"
          onClick={openCreateModal}
          leftIcon={<PlusCircle className="w-4 h-4" />}
        >
          Nueva Sede
        </Button>
      </div>

      {/* Locations List */}
      <div className="space-y-5">
        {locations.map((loc, idx) => {
          const mod = idx % 3
          let themeCard = ''

          if (isDisenarte) {
            themeCard = loc.isPrimary
              ? 'border-2 border-[#FACC15] bg-[#FFFFFF] text-[#1E232A] shadow-xs hover:border-[#EAB308]'
              : mod === 1
              ? 'border-2 border-[#A855F7] bg-[#FFFFFF] text-[#1E232A] shadow-xs hover:border-[#7C3AED]'
              : 'border-2 border-[#F59E0B] bg-[#FFFFFF] text-[#1E232A] shadow-xs hover:border-[#D97706]'
          } else {
            themeCard = loc.isPrimary
              ? 'border-[#FDE047] bg-[#FEF9C3] text-[#713F12]'
              : mod === 1
              ? 'border-[#FCA5A5] bg-[#FEE2E2] text-[#7F1D1D]'
              : 'border-2 border-[#FACC15] bg-[#FFFFFF] text-[#1E232A]'
          }

          return (
            <div
              key={loc.id}
              className={`p-6 rounded-3xl border shadow-sm transition-all duration-200 flex flex-col lg:flex-row gap-6 justify-between ${themeCard}`}
            >
              {/* Info Column */}
              <div className="space-y-4 flex-1">
                <div className="flex flex-wrap items-center gap-3">
                  <h3 className="text-xl font-extrabold tracking-tight text-[#1E232A]">{loc.name}</h3>
                  {loc.isPrimary ? (
                    <Badge variant="accent">
                      <Star className="w-3.5 h-3.5 fill-current" /> Sede Principal en la Web
                    </Badge>
                  ) : (
                    <Badge variant={loc.isActive ? 'success' : 'neutral'}>
                      {loc.isActive ? 'Activa' : 'Inactiva'}
                    </Badge>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3.5 rounded-2xl border border-[#E8E2D5] bg-[#FAF7F0] text-[#1E232A]">
                    <p className="font-bold mb-1 flex items-center gap-1.5 text-[#64748B]">
                      <MapPin className="w-4 h-4 text-amber-700" /> Dirección
                    </p>
                    <p className="font-semibold text-sm text-[#1E232A]">
                      {loc.address || '—'}, {loc.city || ''} {loc.department ? `(${loc.department})` : ''}
                    </p>
                  </div>

                  <div className="p-3.5 rounded-2xl border border-[#E8E2D5] bg-[#FAF7F0] text-[#1E232A]">
                    <p className="font-bold mb-1 flex items-center gap-1.5 text-[#64748B]">
                      <Phone className="w-4 h-4 text-amber-700" /> Teléfono
                    </p>
                    <p className="font-semibold text-sm">{loc.phone || '—'}</p>
                  </div>

                  <div className="p-3.5 rounded-2xl border border-[#E8E2D5] bg-[#FAF7F0] text-[#1E232A] sm:col-span-2">
                    <p className="font-bold mb-1 flex items-center gap-1.5 text-[#64748B]">
                      <Clock className="w-4 h-4 text-sky-700" /> Horarios de Atención
                    </p>
                    <p className="font-semibold text-[#1E232A]">
                      L-V: {loc.scheduleWeekdays || '—'} | Sáb: {loc.scheduleSaturdays || '—'} | Dom:{' '}
                      {loc.scheduleSundays || '—'}
                    </p>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap items-center gap-4 pt-2">
                  {!loc.isPrimary && (
                    <button
                      onClick={() => handleSetPrimary(loc)}
                      className="text-xs font-bold hover:underline flex items-center gap-1.5 text-[#854D0E]"
                    >
                      <Star className="w-3.5 h-3.5" /> Establecer como Sede Principal
                    </button>
                  )}

                  <div className="flex items-center gap-2">
                    <Switch
                      checked={loc.isActive}
                      onChange={(checked) => handleToggleActive(loc, checked)}
                      size="sm"
                    />
                    <span className="text-xs font-bold text-[#64748B]">
                      {loc.isActive ? 'Visible' : 'Oculta'}
                    </span>
                  </div>

                  <div className="flex items-center gap-1 ml-auto">
                    {loc.googleMapsUrl && (
                      <a
                        href={loc.googleMapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 rounded-xl transition-colors shadow-2xs bg-white/70 hover:bg-white text-[#64748B] hover:text-[#1E232A] border border-[#E8E2D5]"
                        title="Abrir en Google Maps"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    )}
                    <button
                      onClick={() => openEditModal(loc)}
                      className="p-2 rounded-xl transition-colors shadow-2xs bg-white/70 hover:bg-white text-[#64748B] hover:text-[#1E232A] border border-[#E8E2D5]"
                      title="Editar sede"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    {!loc.isPrimary && (
                      <button
                        onClick={() => setDeleteCandidate(loc)}
                        className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 transition-colors shadow-2xs"
                        title="Eliminar sede"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Embedded Map Column */}
              <div className="w-full lg:w-72 h-48 lg:h-auto rounded-2xl border border-[#E8E2D5] overflow-hidden shrink-0 relative shadow-xs bg-white">
                {loc.embedMapUrl ? (
                  <iframe
                    title={`Mapa de ${loc.name}`}
                    src={loc.embedMapUrl}
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    loading="lazy"
                    className="w-full h-full"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center text-[#64748B]">
                    <Navigation className="w-8 h-8 mb-2 opacity-40" />
                    <p className="text-xs font-semibold">Sin mapa configurado</p>
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Modal Create/Edit */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingLoc ? 'Editar Sede' : 'Registrar Nueva Sede'}
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsModalOpen(false)} disabled={isSaving}>
              Cancelar
            </Button>
            <Button variant="primary" onClick={handleSave} isLoading={isSaving}>
              Guardar Sede
            </Button>
          </>
        }
      >
        <form onSubmit={handleSave} className="space-y-4">
          <FormGroup label="Nombre de la Sede" required>
            <Input
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              placeholder="Ej. Sede Principal - Dota Industrial"
              required
              autoFocus
            />
          </FormGroup>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <FormGroup label="Dirección Física">
              <Input
                value={formAddress}
                onChange={(e) => setFormAddress(e.target.value)}
                placeholder="20 de Julio"
              />
            </FormGroup>

            <FormGroup label="Ciudad">
              <Input
                value={formCity}
                onChange={(e) => setFormCity(e.target.value)}
                placeholder="Cartagena de Indias"
              />
            </FormGroup>

            <FormGroup label="Departamento">
              <Input
                value={formDepartment}
                onChange={(e) => setFormDepartment(e.target.value)}
                placeholder="Bolívar"
              />
            </FormGroup>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <FormGroup label="Coordenada Latitud">
              <Input
                value={formLat}
                onChange={(e) => setFormLat(e.target.value)}
                placeholder="10.3736781"
              />
            </FormGroup>

            <FormGroup label="Coordenada Longitud">
              <Input
                value={formLng}
                onChange={(e) => setFormLng(e.target.value)}
                placeholder="-75.5013732"
              />
            </FormGroup>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <FormGroup label="Teléfono de Contacto">
              <Input
                value={formPhone}
                onChange={(e) => setFormPhone(e.target.value)}
                placeholder="312 657 2895"
              />
            </FormGroup>

            <FormGroup label="Enlace Google Maps (Para botón «Cómo llegar»)">
              <Input
                value={formMapsUrl}
                onChange={(e) => setFormMapsUrl(e.target.value)}
                placeholder="https://maps.google.com/..."
              />
            </FormGroup>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <FormGroup label="Lunes a Viernes">
              <Input
                value={formWeekdays}
                onChange={(e) => setFormWeekdays(e.target.value)}
                placeholder="7:00 a. m. – 5:00 p. m."
              />
            </FormGroup>

            <FormGroup label="Sábados">
              <Input
                value={formSaturdays}
                onChange={(e) => setFormSaturdays(e.target.value)}
                placeholder="7:00 a. m. – 3:00 p. m."
              />
            </FormGroup>

            <FormGroup label="Domingos">
              <Input
                value={formSundays}
                onChange={(e) => setFormSundays(e.target.value)}
                placeholder="Cerrado"
              />
            </FormGroup>
          </div>

          <div className="pt-2 flex flex-wrap gap-6 border-t border-[#E8E2D5]">
            <Switch
              checked={formActive}
              onChange={setFormActive}
              label="Sede Activa"
              description="Visible en la sección de Visítanos"
            />
            <Switch
              checked={formPrimary}
              onChange={setFormPrimary}
              label="Sede Principal"
              description="Se mostrará por defecto en el mapa y encabezado"
            />
          </div>
        </form>
      </Modal>

      {/* Confirm Delete */}
      <ConfirmDialog
        isOpen={!!deleteCandidate}
        onClose={() => setDeleteCandidate(null)}
        onConfirm={handleDelete}
        title="¿Eliminar sede?"
        message={
          deleteCandidate ? (
            <span>
              ¿Estás seguro de que deseas eliminar permanentemente la sede{' '}
              <strong className="text-[#1E232A]">"{deleteCandidate.name}"</strong>?
            </span>
          ) : (
            ''
          )
        }
        confirmText="Eliminar"
        variant="danger"
        isLoading={isDeleting}
      />
    </div>
  )
}

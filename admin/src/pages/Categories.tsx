import React, { useState, useEffect } from 'react'
import { api } from '../api/client'
import { useToast } from '../components/ui/Toast'
import { useAdminBrand } from '../contexts/BrandContext'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { Switch } from '../components/ui/Switch'
import { Modal } from '../components/ui/Modal'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { Input, Textarea, FormGroup } from '../components/ui/Form'
import { DragDropList } from '../components/ui/DragDropList'
import {
  FolderPlus,
  Edit2,
  Trash2,
  Package,
  Layers,
  ArrowUpDown,
  RefreshCw,
} from 'lucide-react'

interface CategoryItem {
  id: number
  name: string
  description?: string
  brand: string
  isActive: boolean
  sortOrder: number
  productCount: number
  createdAt?: string
}

export const Categories: React.FC = () => {
  const { brand, setBrand, isDisenarte } = useAdminBrand()
  const [categories, setCategories] = useState<CategoryItem[]>([])
  const [isLoading, setIsLoading] = useState(true)

  // Modal create/edit
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState<CategoryItem | null>(null)
  const [formName, setFormName] = useState('')
  const [formDesc, setFormDesc] = useState('')
  const [formActive, setFormActive] = useState(true)
  const [isSaving, setIsSaving] = useState(false)

  // Confirm delete
  const [deleteCandidate, setDeleteCandidate] = useState<CategoryItem | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const { success, error, warning } = useToast()

  const fetchCategories = async () => {
    try {
      setIsLoading(true)
      const data = await api.get<CategoryItem[]>(`/api/categories?brand=${brand}`)
      setCategories(data)
    } catch (err: any) {
      error('Error al cargar categorías', err.message)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchCategories()
  }, [brand])

  const openCreateModal = () => {
    setEditingCategory(null)
    setFormName('')
    setFormDesc('')
    setFormActive(true)
    setIsModalOpen(true)
  }

  const openEditModal = (cat: CategoryItem) => {
    setEditingCategory(cat)
    setFormName(cat.name)
    setFormDesc(cat.description || '')
    setFormActive(cat.isActive)
    setIsModalOpen(true)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formName.trim()) {
      warning('Campo requerido', 'El nombre de la categoría es obligatorio')
      return
    }

    try {
      setIsSaving(true)
      if (editingCategory) {
        // Update
        await api.put(`/api/categories/${editingCategory.id}`, {
          name: formName,
          description: formDesc,
          isActive: formActive,
          brand,
        })
        success('Categoría actualizada', `"${formName}" fue modificada exitosamente`)
      } else {
        // Create
        await api.post('/api/categories', {
          name: formName,
          description: formDesc,
          isActive: formActive,
          brand,
        })
        success('Categoría creada', `"${formName}" fue creada exitosamente`)
      }
      setIsModalOpen(false)
      fetchCategories()
    } catch (err: any) {
      error('Error al guardar', err.message)
    } finally {
      setIsSaving(false)
    }
  }

  const handleToggleActive = async (cat: CategoryItem, checked: boolean) => {
    try {
      await api.put(`/api/categories/${cat.id}`, { isActive: checked })
      setCategories((prev) =>
        prev.map((item) => (item.id === cat.id ? { ...item, isActive: checked } : item))
      )
      success('Estado modificado', `Categoría ${checked ? 'activada' : 'desactivada'}`)
    } catch (err: any) {
      error('Error al cambiar estado', err.message)
    }
  }

  const handleReorder = async (newOrder: CategoryItem[]) => {
    setCategories(newOrder)
    try {
      const orderedIds = newOrder.map((it) => it.id)
      await api.put('/api/categories/batch/reorder', { orderedIds })
      success('Orden guardado', 'El orden de las categorías ha sido actualizado')
    } catch (err: any) {
      error('Error al reordenar', err.message)
      fetchCategories()
    }
  }

  const handleDelete = async () => {
    if (!deleteCandidate) return
    try {
      setIsDeleting(true)
      await api.delete(`/api/categories/${deleteCandidate.id}`)
      success('Categoría eliminada', `"${deleteCandidate.name}" fue eliminada`)
      setDeleteCandidate(null)
      fetchCategories()
    } catch (err: any) {
      error('No se pudo eliminar', err.message)
    } finally {
      setIsDeleting(false)
    }
  }

  // Cards styles: Gold border white cards for both brands (amarrillo para bordes, sin verde)
  const getCardTheme = (_index: number) => {
    if (isDisenarte) {
      return {
        card: 'bg-[#FFFFFF] border-2 border-[#FACC15] hover:border-[#EAB308] text-[#1E232A] shadow-xs',
        title: 'text-[#1E232A] font-extrabold',
        desc: 'text-[#64748B]',
        badgeBox: 'bg-[#FEF9C3] text-[#713F12] border border-[#FDE047] font-bold',
        iconColor: 'text-[#7C3AED]',
        actionBtn: 'text-[#64748B] hover:text-[#1E232A] hover:bg-[#F4EFE6]',
      }
    }

    // Dota Industrial: Tarjetas blancas con borde amarillo de 2px
    return {
      card: 'bg-[#FFFFFF] border-2 border-[#FACC15] hover:border-[#EAB308] text-[#1E232A] shadow-xs',
      title: 'text-[#1E232A] font-extrabold',
      desc: 'text-[#64748B]',
      badgeBox: 'bg-[#FEF9C3] text-[#713F12] border border-[#FACC15] font-bold',
      iconColor: 'text-[#854D0E]',
      actionBtn: 'text-[#854D0E] hover:text-[#422006] hover:bg-[#FEF08A]',
    }
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-[#1E232A] tracking-tight flex items-center gap-2 font-['Barlow_Condensed'] uppercase">
            <Layers className="w-6 h-6 text-[#EAB308]" /> Gestión de Categorías
          </h2>
          <p className="text-xs text-[#64748B] mt-1">
            Organiza, crea y ordena las categorías visibles en el catálogo de{' '}
            <strong className={isDisenarte ? 'text-[#6B21A8]' : 'text-[#1E232A]'}>
              {isDisenarte ? 'Diseñarte' : 'Dota Industrial'}
            </strong>
          </p>
        </div>

        {/* Brand Tabs & Action */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center p-1 rounded-xl bg-[#FFFFFF] border border-[#E8E2D5] shadow-xs">
            <button
              onClick={() => setBrand('dota')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                brand === 'dota'
                  ? isDisenarte
                    ? 'bg-[#2B094C] text-white shadow-xs'
                    : 'bg-[#FACC15] text-[#1E232A] shadow-xs'
                  : 'text-[#64748B] hover:text-[#1E232A]'
              }`}
            >
              Dota Industrial
            </button>
            <button
              onClick={() => setBrand('disenarte')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                brand === 'disenarte'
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
            leftIcon={<FolderPlus className="w-4 h-4" />}
          >
            Nueva Categoría
          </Button>
        </div>
      </div>

      {/* Drag & Drop Sortable List Container */}
      <div className="rounded-3xl border border-[#E8E2D5] bg-[#FFFFFF] p-5 sm:p-7 shadow-sm">
        <div className="flex items-center justify-between mb-5 pb-3 border-b border-[#F1EBE1]">
          <div className="flex items-center gap-2 text-xs font-medium text-[#64748B]">
            <ArrowUpDown className="w-4 h-4 text-[#F59E0B]" />
            <span>
              Arrastra desde el ícono lateral para reordenar las categorías (el orden se refleja en vivo en la web).
            </span>
          </div>
          <span
            className={`text-xs font-bold px-3 py-1 rounded-full border-2 ${
              isDisenarte
                ? 'bg-[#FEF9C3] text-[#713F12] border-[#FACC15]'
                : 'text-[#1E232A] bg-[#FAF7F0] border-[#E8E2D5]'
            }`}
          >
            {categories.length} categorías
          </span>
        </div>

        {isLoading ? (
          <div className="py-12 flex flex-col items-center justify-center gap-2 text-[#64748B]">
            <RefreshCw className="w-6 h-6 animate-spin text-[#B45309]" />
            <p className="text-xs font-semibold">Cargando categorías...</p>
          </div>
        ) : categories.length === 0 ? (
          <div className="py-12 text-center text-[#64748B]">
            <Layers className="w-8 h-8 mx-auto mb-2 opacity-40 text-[#64748B]" />
            <p className="text-sm font-semibold">No hay categorías registradas para esta marca.</p>
          </div>
        ) : (
          <DragDropList
            items={categories}
            onReorder={handleReorder}
            renderItem={(cat, index) => {
              const theme = getCardTheme(index)
              return (
                <div
                  className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 w-full p-3.5 rounded-xl border transition-all ${theme.card}`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2.5">
                      <h4 className={`text-base font-extrabold tracking-tight ${theme.title}`}>
                        {cat.name}
                      </h4>
                      <Badge variant={cat.isActive ? 'success' : 'neutral'} size="sm">
                        {cat.isActive ? 'Activa' : 'Inactiva'}
                      </Badge>
                    </div>
                    {cat.description && (
                      <p className={`text-xs truncate mt-0.5 font-medium ${theme.desc}`}>
                        {cat.description}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-4 self-end sm:self-center shrink-0">
                    {/* Product counter badge */}
                    <div
                      className={`flex items-center gap-1.5 px-3 py-1 rounded-lg border text-xs font-bold ${theme.badgeBox}`}
                    >
                      <Package className="w-3.5 h-3.5" />
                      <span>{cat.productCount}</span>
                      <span className="opacity-80">productos</span>
                    </div>

                    {/* Switch active */}
                    <Switch
                      checked={cat.isActive}
                      onChange={(checked) => handleToggleActive(cat, checked)}
                      size="sm"
                    />

                    {/* Actions */}
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => openEditModal(cat)}
                        className={`p-1.5 rounded-lg transition-colors ${theme.actionBtn}`}
                        title="Editar categoría"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setDeleteCandidate(cat)}
                        className="p-1.5 rounded-lg text-rose-600 hover:text-rose-800 hover:bg-rose-100 transition-colors"
                        title="Eliminar categoría"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              )
            }}
          />
        )}
      </div>

      {/* Modal Create/Edit */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingCategory ? 'Editar Categoría' : 'Nueva Categoría'}
        description={`Categoría para ${brand === 'dota' ? 'Dota Industrial' : 'Diseñarte'}`}
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsModalOpen(false)} disabled={isSaving}>
              Cancelar
            </Button>
            <Button variant="primary" onClick={handleSave} isLoading={isSaving}>
              {editingCategory ? 'Guardar Cambios' : 'Crear Categoría'}
            </Button>
          </>
        }
      >
        <form onSubmit={handleSave} className="space-y-4">
          <FormGroup label="Nombre de la Categoría" required>
            <Input
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              placeholder="Ej. Herramientas, Soldadura, Bordados..."
              required
              autoFocus
            />
          </FormGroup>

          <FormGroup label="Descripción (Opcional)">
            <Textarea
              value={formDesc}
              onChange={(e) => setFormDesc(e.target.value)}
              placeholder="Breve detalle sobre los productos de esta categoría"
              rows={3}
            />
          </FormGroup>

          <div className="pt-2">
            <Switch
              checked={formActive}
              onChange={setFormActive}
              label="Categoría Activa"
              description="Las categorías inactivas no se muestran en la barra de filtros del catálogo web"
            />
          </div>
        </form>
      </Modal>

      {/* Confirm Delete Dialog */}
      <ConfirmDialog
        isOpen={!!deleteCandidate}
        onClose={() => setDeleteCandidate(null)}
        onConfirm={handleDelete}
        title="¿Eliminar categoría?"
        message={
          deleteCandidate ? (
            deleteCandidate.productCount > 0 ? (
              <span>
                Esta categoría tiene{' '}
                <strong className="text-[#1E232A]">{deleteCandidate.productCount} productos</strong>{' '}
                asociados. Debes reasignar o eliminar los productos antes de poder borrar la categoría,
                o simplemente desactívala.
              </span>
            ) : (
              <span>
                ¿Estás seguro de que deseas eliminar permanentemente la categoría{' '}
                <strong className="text-[#1E232A]">"{deleteCandidate.name}"</strong>? Esta acción no se
                puede deshacer.
              </span>
            )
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

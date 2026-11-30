import React, { useState, useEffect } from 'react'
import { api } from '../api/client'
import { useToast } from '../components/ui/Toast'
import { useAdminBrand } from '../contexts/BrandContext'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { Switch } from '../components/ui/Switch'
import { Modal } from '../components/ui/Modal'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { Input } from '../components/ui/Form'
import { DragDropList } from '../components/ui/DragDropList'
import {
  Sparkles,
  PlusCircle,
  Trash2,
  Eye,
  ArrowUpDown,
  Search,
  Package,
  RefreshCw,
  Check,
} from 'lucide-react'

interface HeroSlideItem {
  id: number
  productId: number
  brand: string
  sortOrder: number
  isActive: boolean
  productName: string
  productSlug: string
  productImage?: string
  productCategory?: string
  productActive: boolean
}

interface ProductCandidate {
  id: number
  name: string
  slug: string
  categoryName?: string
  imageUrl?: string
}

export const Hero: React.FC = () => {
  const { brand, setBrand, isDisenarte } = useAdminBrand()
  const [slides, setSlides] = useState<HeroSlideItem[]>([])
  const [isLoading, setIsLoading] = useState(true)

  // Add Product to Hero Modal
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [candidates, setCandidates] = useState<ProductCandidate[]>([])
  const [searchCandidate, setSearchCandidate] = useState('')
  const [isAdding, setIsAdding] = useState(false)

  // Confirm delete
  const [deleteCandidate, setDeleteCandidate] = useState<HeroSlideItem | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const { success, error } = useToast()

  const fetchSlides = async () => {
    try {
      setIsLoading(true)
      const data = await api.get<HeroSlideItem[]>(`/api/hero?brand=${brand}`)
      setSlides(data)
    } catch (err: any) {
      error('Error al cargar slides', err.message)
    } finally {
      setIsLoading(false)
    }
  }

  const fetchCandidates = async () => {
    try {
      const data = await api.get<any[]>(`/api/products?brand=${brand}`)
      const existingProductIds = new Set(slides.map((s) => s.productId))
      const available = data
        .filter((p) => !existingProductIds.has(p.id) && p.isActive)
        .map((p) => ({
          id: p.id,
          name: p.name,
          slug: p.slug,
          categoryName: p.categoryName,
          imageUrl: p.imageUrl,
        }))
      setCandidates(available)
    } catch (err) {
      console.error(err)
    }
  }

  useEffect(() => {
    fetchSlides()
  }, [brand])

  const openAddModal = () => {
    fetchCandidates()
    setSearchCandidate('')
    setIsModalOpen(true)
  }

  const handleAddSlide = async (productId: number) => {
    try {
      setIsAdding(true)
      await api.post('/api/hero', { productId, brand })
      success('Slide agregado', 'El producto fue añadido al carrusel principal')
      setIsModalOpen(false)
      fetchSlides()
    } catch (err: any) {
      error('Error al agregar', err.message)
    } finally {
      setIsAdding(false)
    }
  }

  const handleToggleActive = async (slide: HeroSlideItem, checked: boolean) => {
    try {
      await api.put(`/api/hero/${slide.id}`, { isActive: checked })
      setSlides((prev) =>
        prev.map((s) => (s.id === slide.id ? { ...s, isActive: checked } : s))
      )
      success('Estado modificado', `Slide ${checked ? 'activado' : 'desactivado'}`)
    } catch (err: any) {
      error('Error al cambiar estado', err.message)
    }
  }

  const handleReorder = async (newOrder: HeroSlideItem[]) => {
    setSlides(newOrder)
    try {
      const orderedIds = newOrder.map((it) => it.id)
      await api.put('/api/hero/batch/reorder', { orderedIds })
      success('Orden guardado', 'El orden de aparición del Hero fue actualizado')
    } catch (err: any) {
      error('Error al reordenar', err.message)
      fetchSlides()
    }
  }

  const handleDelete = async () => {
    if (!deleteCandidate) return
    try {
      setIsDeleting(true)
      await api.delete(`/api/hero/${deleteCandidate.id}`)
      success('Slide removido', 'El producto fue quitado del Hero')
      setDeleteCandidate(null)
      fetchSlides()
    } catch (err: any) {
      error('Error al remover', err.message)
    } finally {
      setIsDeleting(false)
    }
  }

  const filteredCandidates = candidates.filter((c) =>
    c.name.toLowerCase().includes(searchCandidate.toLowerCase())
  )

  const getSlideTheme = (index: number) => {
    if (isDisenarte) {
      if (index % 2 === 0) {
        // Slide Dorado con degradado profesional
        return 'bg-gradient-to-b from-[#F59E0B] via-[#EAB308] to-[#CA8A04] text-white shadow-md border-0'
      } else {
        // Slide Morado con degradado profesional
        return 'bg-gradient-to-b from-[#6D28D9] via-[#581C87] to-[#3B0764] text-white shadow-md border-0'
      }
    }

    // Dota Industrial: Tarjetas blancas con borde amarillo de 2px
    return 'bg-[#FFFFFF] border-2 border-[#FACC15] text-[#1E232A] shadow-xs'
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-[#1E232A] tracking-tight flex items-center gap-2 font-['Barlow_Condensed'] uppercase">
            <Sparkles className="w-6 h-6 text-[#EAB308]" /> Administrador del Hero / Carrusel
          </h2>
          <p className="text-xs text-[#64748B] mt-1">
            Selecciona qué productos aparecen en el escenario principal de{' '}
            <strong className={isDisenarte ? 'text-[#6B21A8]' : 'text-[#1E232A]'}>
              {isDisenarte ? 'Diseñarte' : 'Dota Industrial'}
            </strong>
          </p>
        </div>

        {/* Brand tabs & Action */}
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
            onClick={openAddModal}
            leftIcon={<PlusCircle className="w-4 h-4" />}
          >
            Agregar Producto al Hero
          </Button>
        </div>
      </div>

      {/* Visual Live Carousel Preview */}
      <div className="p-6 rounded-3xl border border-[#E8E2D5] bg-[#FFFFFF] shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Eye
              className={`w-4 h-4 ${isDisenarte ? 'text-[#6B21A8]' : 'text-[#B45309]'}`}
            />
            <h3 className="text-sm font-bold text-[#1E232A]">
              Vista Previa de Rotación ({slides.filter((s) => s.isActive).length} activos)
            </h3>
          </div>
          <span
            className={`text-xs ${isDisenarte ? 'text-[#6B21A8] font-medium' : 'text-[#64748B]'}`}
          >
            Recomendado: entre 4 y 8 productos para un carrusel dinámico y liviano
          </span>
        </div>

        {/* Preview track */}
        <div className="flex items-center gap-4 overflow-x-auto pb-4 pt-2">
          {slides.map((s, idx) => {
            const cardColor = getSlideTheme(idx)
            return (
              <div
                key={s.id}
                className={`flex-shrink-0 w-44 rounded-2xl p-3.5 flex flex-col items-center text-center transition-all ${
                  s.isActive
                    ? `${cardColor}`
                    : 'bg-[#F1EBE1] border-[#E2D9C8] text-[#94A3B8] opacity-60'
                }`}
              >
                <span
                  className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full mb-2 ${
                    isDisenarte
                      ? 'bg-black/25 text-white border border-white/30'
                      : 'bg-[#FACC15] text-[#1E232A] border border-[#EAB308]'
                  }`}
                >
                  Slide #{idx + 1}
                </span>

                <div
                  className={`w-20 h-20 rounded-xl flex items-center justify-center p-1.5 mb-2 ${
                    isDisenarte
                      ? 'bg-black/10 backdrop-blur-xs'
                      : 'bg-[#FEF08A] border border-[#FACC15]/60 shadow-2xs'
                  }`}
                >
                  {s.productImage ? (
                    <img
                      src={s.productImage}
                      alt={s.productName}
                      className="max-h-full max-w-full object-contain filter drop-shadow-md"
                    />
                  ) : (
                    <Package
                      className={`w-6 h-6 ${isDisenarte ? 'text-white/80' : 'text-[#854D0E]'}`}
                    />
                  )}
                </div>

                <h5
                  className={`text-xs font-black line-clamp-1 w-full ${
                    isDisenarte ? 'text-white' : 'text-[#1E232A]'
                  }`}
                >
                  {s.productName}
                </h5>
                <p
                  className={`text-[10px] font-medium mt-0.5 ${
                    isDisenarte ? 'text-white/85' : 'text-[#64748B]'
                  }`}
                >
                  {s.productCategory || 'General'}
                </p>
              </div>
            )
          })}

          {slides.length === 0 && !isLoading && (
            <p className="text-xs text-[#64748B] py-8 text-center w-full">
              No hay productos agregados al carrusel del Hero para esta marca.
            </p>
          )}
        </div>

        {/* Progress scroll bar accent */}
        <div className="w-full bg-[#E5E7EB] h-1.5 rounded-full overflow-hidden mt-4">
          <div
            className={`h-full w-2/5 rounded-full ${
              isDisenarte
                ? 'bg-gradient-to-r from-[#581C87] via-[#8B5CF6] to-[#EAB308]'
                : 'bg-gradient-to-r from-[#EAB308] to-[#CA8A04]'
            }`}
          />
        </div>
      </div>

      {/* Reorderable List */}
      <div className="rounded-3xl border border-[#E8E2D5] bg-[#FFFFFF] p-5 sm:p-7 shadow-sm">
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#F1EBE1]">
          <div className="flex items-center gap-2 text-xs font-medium text-[#64748B]">
            <ArrowUpDown className="w-4 h-4 text-[#F59E0B]" />
            <span>
              Arrastra para cambiar el orden de rotación en el carrusel de la página de inicio.
            </span>
          </div>
          <span
            className={`text-xs font-bold px-3 py-1 rounded-full border-2 ${
              isDisenarte
                ? 'bg-[#FEF9C3] text-[#713F12] border-[#FACC15]'
                : 'text-[#1E232A] bg-[#FAF7F0] border-[#E8E2D5]'
            }`}
          >
            {slides.length} slides
          </span>
        </div>

        {isLoading ? (
          <div className="py-12 flex flex-col items-center justify-center gap-2 text-[#64748B]">
            <RefreshCw className="w-6 h-6 animate-spin text-[#B45309]" />
            <p className="text-xs font-semibold">Cargando diapositivas...</p>
          </div>
        ) : (
          <DragDropList
            items={slides}
            onReorder={handleReorder}
            renderItem={(slide, index) => {
              return (
                <div
                  className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 w-full p-3.5 rounded-2xl border-2 transition-all border-[#FACC15] bg-[#FFFFFF] hover:border-[#EAB308]`}
                >
                  <div className="flex items-center gap-3.5 min-w-0 flex-1">
                    <div
                      className={`w-7 h-7 rounded-lg font-bold text-xs flex items-center justify-center shrink-0 border-2 border-[#FACC15] bg-[#FEF08A] text-[#1E232A]`}
                    >
                      {index + 1}
                    </div>

                    <div className="w-12 h-12 rounded-xl border border-[#FACC15] flex items-center justify-center p-1 bg-[#FEF08A] shrink-0 shadow-2xs">
                      {slide.productImage ? (
                        <img
                          src={slide.productImage}
                          alt={slide.productName}
                          className="max-h-full max-w-full object-contain"
                        />
                      ) : (
                        <Package className="w-5 h-5 text-[#854D0E]" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <h4 className="text-sm font-extrabold text-[#1E232A] tracking-tight truncate">
                        {slide.productName}
                      </h4>
                      <p className="text-xs text-[#64748B] truncate mt-0.5 font-medium">
                        Categoría: {slide.productCategory || 'General'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 self-end sm:self-center shrink-0">
                    <Switch
                      checked={slide.isActive}
                      onChange={(checked) => handleToggleActive(slide, checked)}
                      size="sm"
                    />

                    <button
                      onClick={() => setDeleteCandidate(slide)}
                      className="p-1.5 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 transition-colors"
                      title="Quitar del hero"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )
            }}
          />
        )}
      </div>

      {/* Modal Add Product to Hero */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Agregar Producto al Hero"
        description="Selecciona un producto activo del catálogo para añadirlo a la rotación del carrusel"
        size="md"
      >
        <div className="space-y-4">
          <Input
            value={searchCandidate}
            onChange={(e) => setSearchCandidate(e.target.value)}
            placeholder="Buscar producto por nombre..."
            leftIcon={<Search className="w-4 h-4" />}
            autoFocus
          />

          <div className="max-h-[360px] overflow-y-auto space-y-2 pr-1">
            {filteredCandidates.map((c) => (
              <div
                key={c.id}
                className={`flex items-center justify-between p-3 rounded-2xl border transition-colors ${
                  isDisenarte
                    ? 'border-[#FACC15] bg-[#FFFFFF] hover:border-[#EAB308] hover:bg-[#FEF9C3]/20 shadow-xs'
                    : 'border-[#E8E2D5] bg-[#FAF7F0] hover:border-[#FACC15] hover:bg-[#FEF9C3]/40'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="w-10 h-10 rounded-xl bg-white border border-[#E8E2D5] flex items-center justify-center p-1 shrink-0 shadow-2xs">
                    {c.imageUrl ? (
                      <img src={c.imageUrl} alt={c.name} className="max-h-full max-w-full object-contain" />
                    ) : (
                      <Package className="w-4 h-4 text-[#64748B]" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h5 className="text-xs font-bold text-[#1E232A] truncate">
                      {c.name}
                    </h5>
                    <p className="text-[11px] text-[#64748B]">
                      {c.categoryName || 'General'}
                    </p>
                  </div>
                </div>

                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => handleAddSlide(c.id)}
                  isLoading={isAdding}
                  leftIcon={<Check className="w-3.5 h-3.5" />}
                >
                  Agregar
                </Button>
              </div>
            ))}

            {filteredCandidates.length === 0 && (
              <p className="text-xs text-[#64748B] text-center py-6">
                No hay productos disponibles para agregar que coincidan con la búsqueda.
              </p>
            )}
          </div>
        </div>
      </Modal>

      {/* Confirm Delete */}
      <ConfirmDialog
        isOpen={!!deleteCandidate}
        onClose={() => setDeleteCandidate(null)}
        onConfirm={handleDelete}
        title="¿Quitar del Hero?"
        message={
          deleteCandidate ? (
            <span>
              ¿Estás seguro de que deseas quitar el producto{' '}
              <strong className="text-[#1E232A]">"{deleteCandidate.productName}"</strong> del carrusel
              principal? El producto seguirá existiendo en el catálogo.
            </span>
          ) : (
            ''
          )
        }
        confirmText="Quitar del Hero"
        variant="warning"
        isLoading={isDeleting}
      />
    </div>
  )
}

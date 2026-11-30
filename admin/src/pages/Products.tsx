import React, { useState, useEffect } from 'react'
import { api } from '../api/client'
import { useToast } from '../components/ui/Toast'
import { useAdminBrand } from '../contexts/BrandContext'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { Switch } from '../components/ui/Switch'
import { Modal } from '../components/ui/Modal'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { Input, Textarea, Select, FormGroup } from '../components/ui/Form'
import { ImageUpload } from '../components/ui/ImageUpload'
import { Table, TableColumn } from '../components/ui/Table'
import {
  Package,
  PlusCircle,
  Search,
  Edit2,
  Trash2,
  Star,
  Tag,
  Plus,
  X,
  LayoutGrid,
  List,
} from 'lucide-react'

interface ProductItem {
  id: number
  slug: string
  name: string
  shortDescription?: string
  categoryId?: number | null
  categoryName?: string
  brand: string
  isActive: boolean
  isFeatured: boolean
  isOnSale: boolean
  imageUrl?: string
  imageOriginalUrl?: string
  sortOrder: number
  price: number
  altText?: string
  model3d?: string
  features?: string[]
}

interface CategoryOption {
  id: number
  name: string
}

export const Products: React.FC = () => {
  const { brand, setBrand, isDisenarte } = useAdminBrand()
  const [products, setProducts] = useState<ProductItem[]>([])
  const [categories, setCategories] = useState<CategoryOption[]>([])
  const [isLoading, setIsLoading] = useState(true)

  // Filters
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid')

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<ProductItem | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  // Form Fields
  const [formName, setFormName] = useState('')
  const [formDesc, setFormDesc] = useState('')
  const [formCategory, setFormCategory] = useState<string>('')
  const [formPrice, setFormPrice] = useState<number>(0)
  const [formActive, setFormActive] = useState(true)
  const [formFeatured, setFormFeatured] = useState(false)
  const [formOnSale, setFormOnSale] = useState(false)
  const [formImageUrl, setFormImageUrl] = useState('')
  const [formImageOriginalUrl, setFormImageOriginalUrl] = useState('')
  const [formAltText, setFormAltText] = useState('')
  const [formFeatures, setFormFeatures] = useState<string[]>(['', '', ''])

  // Confirm delete
  const [deleteCandidate, setDeleteCandidate] = useState<ProductItem | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const { success, error, warning } = useToast()

  const fetchCategories = async () => {
    try {
      const data = await api.get<CategoryOption[]>(`/api/categories?brand=${brand}`)
      setCategories(data)
    } catch (err) {
      console.error(err)
    }
  }

  const fetchProducts = async () => {
    try {
      setIsLoading(true)
      let url = `/api/products?brand=${brand}`
      if (selectedCategory !== 'all') {
        url += `&category=${selectedCategory}`
      }
      if (searchQuery.trim()) {
        url += `&search=${encodeURIComponent(searchQuery.trim())}`
      }
      const data = await api.get<ProductItem[]>(url)
      setProducts(data)
    } catch (err: any) {
      error('Error al cargar productos', err.message)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchCategories()
    setSelectedCategory('all')
  }, [brand])

  useEffect(() => {
    fetchProducts()
  }, [brand, selectedCategory, searchQuery])

  const openCreateModal = () => {
    setEditingProduct(null)
    setFormName('')
    setFormDesc('')
    setFormCategory(categories[0]?.id ? String(categories[0].id) : '')
    setFormPrice(0)
    setFormActive(true)
    setFormFeatured(false)
    setFormOnSale(false)
    setFormImageUrl('')
    setFormImageOriginalUrl('')
    setFormAltText('')
    setFormFeatures(['', '', ''])
    setIsModalOpen(true)
  }

  const openEditModal = async (prod: ProductItem) => {
    try {
      const full = await api.get<ProductItem>(`/api/products/${prod.id}`)
      setEditingProduct(full)
      setFormName(full.name)
      setFormDesc(full.shortDescription || '')
      setFormCategory(full.categoryId ? String(full.categoryId) : '')
      setFormPrice(full.price || 0)
      setFormActive(full.isActive)
      setFormFeatured(full.isFeatured)
      setFormOnSale(full.isOnSale)
      setFormImageUrl(full.imageUrl || '')
      setFormImageOriginalUrl(full.imageOriginalUrl || '')
      setFormAltText(full.altText || '')
      setFormFeatures(
        full.features && full.features.length > 0 ? full.features : ['', '', '']
      )
      setIsModalOpen(true)
    } catch (err: any) {
      error('Error al abrir producto', err.message)
    }
  }

  const handleFeatureChange = (index: number, val: string) => {
    const updated = [...formFeatures]
    updated[index] = val
    setFormFeatures(updated)
  }

  const addFeatureField = () => {
    setFormFeatures([...formFeatures, ''])
  }

  const removeFeatureField = (index: number) => {
    setFormFeatures(formFeatures.filter((_, i) => i !== index))
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formName.trim()) {
      warning('Campo requerido', 'El nombre del producto es obligatorio')
      return
    }
    if (!formCategory) {
      warning('Campo requerido', 'Debes seleccionar una categoría')
      return
    }

    try {
      setIsSaving(true)
      const payload = {
        name: formName,
        shortDescription: formDesc,
        categoryId: Number(formCategory),
        brand,
        isActive: formActive,
        isFeatured: formFeatured,
        isOnSale: formOnSale,
        imageUrl: formImageUrl,
        imageOriginalUrl: formImageOriginalUrl,
        price: Number(formPrice) || 0,
        altText: formAltText || formName,
        features: formFeatures.filter((f) => f.trim().length > 0),
      }

      if (editingProduct) {
        await api.put(`/api/products/${editingProduct.id}`, payload)
        success('Producto actualizado', `"${formName}" fue guardado exitosamente`)
      } else {
        await api.post('/api/products', payload)
        success('Producto creado', `"${formName}" fue agregado al catálogo`)
      }

      setIsModalOpen(false)
      fetchProducts()
    } catch (err: any) {
      error('Error al guardar producto', err.message)
    } finally {
      setIsSaving(false)
    }
  }

  const handleToggleActive = async (prod: ProductItem, checked: boolean) => {
    try {
      await api.put(`/api/products/${prod.id}`, { isActive: checked })
      setProducts((prev) =>
        prev.map((p) => (p.id === prod.id ? { ...p, isActive: checked } : p))
      )
      success('Estado modificado', `Producto ${checked ? 'activado' : 'desactivado'}`)
    } catch (err: any) {
      error('Error al cambiar estado', err.message)
    }
  }

  const handleDelete = async () => {
    if (!deleteCandidate) return
    try {
      setIsDeleting(true)
      await api.delete(`/api/products/${deleteCandidate.id}`)
      success('Producto eliminado', `"${deleteCandidate.name}" fue eliminado`)
      setDeleteCandidate(null)
      fetchProducts()
    } catch (err: any) {
      error('Error al eliminar', err.message)
    } finally {
      setIsDeleting(false)
    }
  }

  const columns: TableColumn<ProductItem>[] = [
    {
      key: 'image',
      header: 'Imagen',
      width: '80px',
      render: (p) => (
        <div
          className={`w-12 h-12 rounded-xl border flex items-center justify-center p-1 shadow-2xs relative overflow-hidden ${
            isDisenarte ? 'border-[#3B1C6E] bg-[#1A0B2E]' : 'border-[#E8E2D5] bg-[#FFFFFF]'
          }`}
          style={
            isDisenarte
              ? {
                  backgroundImage:
                    'linear-gradient(45deg, #240F47 25%, transparent 25%), linear-gradient(-45deg, #240F47 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #240F47 75%), linear-gradient(-45deg, transparent 75%, #240F47 75%)',
                  backgroundSize: '8px 8px',
                  backgroundColor: '#1A0B2E',
                }
              : {
                  backgroundImage:
                    'linear-gradient(45deg, #F4EFE6 25%, transparent 25%), linear-gradient(-45deg, #F4EFE6 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #F4EFE6 75%), linear-gradient(-45deg, transparent 75%, #F4EFE6 75%)',
                  backgroundSize: '8px 8px',
                }
          }
        >
          {p.imageUrl ? (
            <img
              src={p.imageUrl}
              alt={p.name}
              className="max-h-full max-w-full object-contain"
              onError={(e) => {
                ;(e.target as HTMLElement).style.display = 'none'
              }}
            />
          ) : (
            <Package className="w-5 h-5 text-[#94A3B8]" />
          )}
        </div>
      ),
    },
    {
      key: 'name',
      header: 'Producto',
      render: (p) => (
        <div>
          <h4 className="font-bold text-[#1E232A] tracking-tight">{p.name}</h4>
          <p className="text-xs text-[#64748B] line-clamp-1 mt-0.5">{p.shortDescription || 'Sin descripción'}</p>
        </div>
      ),
    },
    {
      key: 'categoryName',
      header: 'Categoría',
      render: (p) => (
        <Badge variant="neutral" size="sm">
          {p.categoryName || 'Sin categoría'}
        </Badge>
      ),
    },
    {
      key: 'badges',
      header: 'Etiquetas',
      render: (p) => (
        <div className="flex flex-wrap gap-1.5">
          {p.isFeatured && (
            <Badge variant="warning" size="sm">
              <Star className="w-3 h-3 fill-current" /> Destacado
            </Badge>
          )}
          {p.isOnSale && (
            <Badge variant="danger" size="sm">
              <Tag className="w-3 h-3" /> En Oferta
            </Badge>
          )}
          {!p.isFeatured && !p.isOnSale && (
            <span className="text-xs text-[#94A3B8]">—</span>
          )}
        </div>
      ),
    },
    {
      key: 'price',
      header: 'Precio',
      render: (p) => (
        <span className="text-xs font-bold text-[#1E232A]">
          {p.price > 0 ? `$${p.price.toLocaleString('es-CO')}` : 'Consultar'}
        </span>
      ),
    },
    {
      key: 'isActive',
      header: 'Estado',
      width: '110px',
      render: (p) => (
        <div className="flex items-center gap-2">
          <Switch
            checked={p.isActive}
            onChange={(checked) => handleToggleActive(p, checked)}
            size="sm"
          />
          <span className="text-xs font-medium text-[#64748B]">{p.isActive ? 'Activo' : 'Inactivo'}</span>
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Acciones',
      width: '90px',
      render: (p) => (
        <div className="flex items-center gap-1">
          <button
            onClick={() => openEditModal(p)}
            className="p-1.5 rounded-lg text-[#64748B] hover:text-[#1E232A] hover:bg-[#F4EFE6] transition-colors"
            title="Editar producto"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => setDeleteCandidate(p)}
            className="p-1.5 rounded-lg text-[#DC2626] hover:text-[#991B1B] hover:bg-rose-50 transition-colors"
            title="Eliminar producto"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ]

  // Cards styles in Amarillo, Rojo, Verde (Dota) or Morado y Dorado (Diseñarte)
  const getProductCardTheme = (index: number) => {
    const mod = index % 3

    if (isDisenarte) {
      if (mod === 0) {
        // Gold border card
        return {
          card: 'bg-[#FFFFFF] border-2 border-[#FACC15] text-[#1E232A] hover:border-[#EAB308] shadow-xs',
          title: 'text-[#1E232A]',
          desc: 'text-[#64748B]',
          badgeBox: 'bg-[#FEF9C3] text-[#854D0E] border border-[#FACC15]',
          imgBox: 'bg-[#FAF7F0] border border-[#E8E2D5]',
          btnHover: 'hover:bg-[#FEF9C3] text-[#854D0E]',
        }
      } else if (mod === 1) {
        // Royal purple border card
        return {
          card: 'bg-[#FFFFFF] border-2 border-[#A855F7] text-[#1E232A] hover:border-[#7C3AED] shadow-xs',
          title: 'text-[#1E232A]',
          desc: 'text-[#64748B]',
          badgeBox: 'bg-[#F3E8FF] text-[#6B21A8] border border-[#C084FC]',
          imgBox: 'bg-[#FAF7F0] border border-[#E8E2D5]',
          btnHover: 'hover:bg-[#F3E8FF] text-[#6B21A8]',
        }
      } else {
        // Amber gold border card
        return {
          card: 'bg-[#FFFFFF] border-2 border-[#F59E0B] text-[#1E232A] hover:border-[#D97706] shadow-xs',
          title: 'text-[#1E232A]',
          desc: 'text-[#64748B]',
          badgeBox: 'bg-[#FEF08A] text-[#713F12] border border-[#EAB308]',
          imgBox: 'bg-[#FAF7F0] border border-[#E8E2D5]',
          btnHover: 'hover:bg-[#FEF08A] text-[#713F12]',
        }
      }
    }

    // Dota Industrial: Tarjetas blancas con borde amarillo de 2px, caja de imagen con fondo amarillo (como la imagen de referencia)
    return {
      card: 'bg-[#FFFFFF] border-2 border-[#FACC15] text-[#1E232A] hover:border-[#EAB308] shadow-sm',
      title: 'text-[#1E232A]',
      desc: 'text-[#64748B]',
      badgeBox: 'bg-[#FACC15] text-[#1E232A] border border-[#EAB308] font-bold shadow-2xs',
      imgBox: 'bg-gradient-to-b from-[#FEF08A] to-[#FDE047] border border-[#FACC15]',
      btnHover: 'hover:bg-[#FEF08A] text-[#854D0E]',
    }
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black tracking-tight flex items-center gap-2 font-['Barlow_Condensed'] uppercase text-[#1E232A]">
            <Package className="w-6 h-6 text-[#EAB308]" /> Catálogo de Productos
          </h2>
          <p className="text-xs mt-1 text-[#64748B]">
            Administra precios, características, imágenes transparentes y etiquetas de{' '}
            <strong>{isDisenarte ? 'Diseñarte' : 'Dota Industrial'}</strong>
          </p>
        </div>

        {/* Brand tabs & Action */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center p-1 rounded-xl shadow-xs bg-[#FFFFFF] border border-[#E8E2D5]">
            <button
              onClick={() => setBrand('dota')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                brand === 'dota'
                  ? 'bg-[#FACC15] text-[#1E232A] shadow-xs'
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
            leftIcon={<PlusCircle className="w-4 h-4" />}
          >
            Nuevo Producto
          </Button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="p-4 rounded-3xl border border-[#E8E2D5] bg-[#FFFFFF] shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex flex-1 flex-col sm:flex-row items-center gap-3 w-full">
          {/* Search Input */}
          <div className="w-full sm:max-w-xs">
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar por nombre, código..."
              leftIcon={<Search className="w-4 h-4" />}
            />
          </div>

          {/* Category Dropdown Filter */}
          <div className="w-full sm:max-w-[220px]">
            <Select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="all">Todas las Categorías</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="text-xs font-medium text-[#64748B]">
            Mostrando{' '}
            <strong className="text-[#1E232A]">
              {products.length}
            </strong>{' '}
            productos
          </div>

          {/* View Toggle */}
          <div className="flex items-center p-1 rounded-xl border border-[#E8E2D5] bg-[#FAF7F0]">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg transition-all ${
                viewMode === 'grid'
                  ? 'bg-[#FFFFFF] text-[#1E232A] shadow-xs'
                  : 'text-[#64748B] hover:text-[#1E232A]'
              }`}
              title="Vista en Tarjetas"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-lg transition-all ${
                viewMode === 'table'
                  ? 'bg-[#FFFFFF] text-[#1E232A] shadow-xs'
                  : 'text-[#64748B] hover:text-[#1E232A]'
              }`}
              title="Vista en Tabla"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Products Content: Grid or Table */}
      {viewMode === 'grid' ? (
        isLoading ? (
          <div className="py-20 text-center text-sm text-[#64748B]">
            Cargando catálogo de productos...
          </div>
        ) : products.length === 0 ? (
          <div className="py-16 text-center rounded-3xl border border-[#E8E2D5] bg-[#FFFFFF] p-8">
            <Package className="w-10 h-10 mx-auto mb-3 text-[#94A3B8]" />
            <p className="text-sm font-semibold text-[#1E232A]">
              No se encontraron productos
            </p>
            <p className="text-xs mt-1 text-[#64748B]">
              Prueba cambiando los filtros o agrega un nuevo producto.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {products.map((p, idx) => {
              const theme = getProductCardTheme(idx)
              return (
                <div
                  key={p.id}
                  className={`p-5 rounded-3xl border shadow-sm transition-all duration-200 flex flex-col justify-between ${theme.card}`}
                >
                  <div>
                    {/* Header: Category & Badges */}
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${theme.badgeBox}`}>
                        {p.categoryName || 'General'}
                      </span>
                      <div className="flex items-center gap-1">
                        {p.isFeatured && (
                          <span
                            className={`p-1 rounded-md ${
                              isDisenarte
                                ? 'bg-amber-400/20 text-[#FACC15]'
                                : 'bg-amber-400/20 text-amber-800'
                            }`}
                            title="Destacado"
                          >
                            <Star className="w-3.5 h-3.5 fill-current" />
                          </span>
                        )}
                        {p.isOnSale && (
                          <span
                            className={`p-1 rounded-md ${
                              isDisenarte
                                ? 'bg-purple-100 text-purple-700'
                                : 'bg-rose-400/20 text-rose-800'
                            }`}
                            title="En Oferta"
                          >
                            <Tag className="w-3.5 h-3.5" />
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Image Preview Box */}
                    <div
                      className={`w-full h-40 rounded-2xl border flex items-center justify-center p-3 mb-4 overflow-hidden relative shadow-2xs ${theme.imgBox}`}
                      style={
                        isDisenarte
                          ? {
                              backgroundImage:
                                'linear-gradient(45deg, #F4EFE6 25%, transparent 25%), linear-gradient(-45deg, #F4EFE6 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #F4EFE6 75%), linear-gradient(-45deg, transparent 75%, #F4EFE6 75%)',
                              backgroundSize: '10px 10px',
                              backgroundColor: '#FAF7F0',
                            }
                          : {
                              backgroundColor: '#FEF08A',
                            }
                      }
                    >
                      {p.imageUrl ? (
                        <img
                          src={p.imageUrl}
                          alt={p.name}
                          className="max-h-full max-w-full object-contain transition-transform duration-300 hover:scale-105"
                          onError={(e) => {
                            ;(e.target as HTMLElement).style.display = 'none'
                          }}
                        />
                      ) : (
                        <Package
                          className={`w-8 h-8 ${isDisenarte ? 'text-[#D4AF37]' : 'text-[#94A3B8]'}`}
                        />
                      )}
                    </div>

                    {/* Name & Short Description */}
                    <h3 className={`font-extrabold text-base tracking-tight line-clamp-2 mb-1 ${theme.title}`}>
                      {p.name}
                    </h3>
                    <p className={`text-xs line-clamp-2 mb-3 leading-relaxed opacity-90 ${theme.desc}`}>
                      {p.shortDescription || 'Sin descripción'}
                    </p>
                  </div>

                  {/* Footer: Price, Toggle & Actions */}
                  <div className="pt-3 border-t border-black/5 flex items-center justify-between gap-2 mt-auto">
                    <div>
                      <span className="text-[10px] uppercase font-bold opacity-70 block">Precio</span>
                      <span className={`text-sm font-black ${theme.title}`}>
                        {p.price > 0 ? `$${p.price.toLocaleString('es-CO')}` : 'Consultar'}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Switch
                        checked={p.isActive}
                        onChange={(checked) => handleToggleActive(p, checked)}
                        size="sm"
                      />
                      <button
                        onClick={() => openEditModal(p)}
                        className={`p-1.5 rounded-lg transition-colors ${theme.btnHover}`}
                        title="Editar"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setDeleteCandidate(p)}
                        className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-100 transition-colors"
                        title="Eliminar"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )
      ) : (
        /* Products Table */
        <Table
          columns={columns}
          data={products}
          isLoading={isLoading}
          emptyMessage="No se encontraron productos con los filtros seleccionados."
        />
      )}

      {/* Product Create / Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingProduct ? 'Editar Producto' : 'Nuevo Producto'}
        description={`Marca: ${brand === 'dota' ? 'Dota Industrial' : 'Diseñarte'}`}
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsModalOpen(false)} disabled={isSaving}>
              Cancelar
            </Button>
            <Button variant="primary" onClick={handleSave} isLoading={isSaving}>
              {editingProduct ? 'Guardar Cambios' : 'Crear Producto'}
            </Button>
          </>
        }
      >
        <form onSubmit={handleSave} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormGroup label="Nombre del Producto" required>
              <Input
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                placeholder="Ej. Pulidora Inalámbrica 20V Ranger Pro"
                required
              />
            </FormGroup>

            <FormGroup label="Categoría" required>
              <Select
                value={formCategory}
                onChange={(e) => setFormCategory(e.target.value)}
                required
              >
                <option value="">-- Seleccionar Categoría --</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </FormGroup>
          </div>

          <FormGroup label="Descripción Corta">
            <Textarea
              value={formDesc}
              onChange={(e) => setFormDesc(e.target.value)}
              placeholder="Descripción breve que describe el producto y su utilidad..."
              rows={2}
            />
          </FormGroup>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormGroup label="Precio en COP (0 = Consultar precio)">
              <Input
                type="number"
                min="0"
                value={formPrice}
                onChange={(e) => setFormPrice(Number(e.target.value))}
                placeholder="0"
              />
            </FormGroup>

            <FormGroup label="Texto Alternativo de Imagen (Alt)">
              <Input
                value={formAltText}
                onChange={(e) => setFormAltText(e.target.value)}
                placeholder="Descripción para accesibilidad SEO..."
              />
            </FormGroup>
          </div>

          {/* Dynamic Features List */}
          <div className="space-y-2.5 p-4 rounded-2xl border border-[#E8E2D5] bg-[#FAF7F0]">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-[#475569] uppercase tracking-wider">
                Características Destacadas (Bullet Points)
              </label>
              <button
                type="button"
                onClick={addFeatureField}
                className="text-xs text-[#B45309] hover:underline flex items-center gap-1 font-bold"
              >
                <Plus className="w-3.5 h-3.5" /> Agregar Característica
              </button>
            </div>

            {formFeatures.map((feat, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <Input
                  value={feat}
                  onChange={(e) => handleFeatureChange(idx, e.target.value)}
                  placeholder={`Característica ${idx + 1} (ej. Motor de 1800W, Acero resistente...)`}
                />
                {formFeatures.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeFeatureField(idx)}
                    className="p-2 text-[#94A3B8] hover:text-[#DC2626] transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Image Upload with Background Removal */}
          <div className="p-4 rounded-2xl border border-[#E8E2D5] bg-[#FAF7F0]">
            <ImageUpload
              value={formImageUrl}
              originalValue={formImageOriginalUrl}
              onChange={(processedUrl, origUrl) => {
                setFormImageUrl(processedUrl)
                setFormImageOriginalUrl(origUrl)
              }}
            />
          </div>

          {/* Badges / Switches */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-[#E8E2D5]">
            <Switch
              checked={formActive}
              onChange={setFormActive}
              label="Producto Activo"
              description="Visible en la página pública"
            />
            <Switch
              checked={formFeatured}
              onChange={setFormFeatured}
              label="Destacado"
              description="Insignia dorada de producto estrella"
            />
            <Switch
              checked={formOnSale}
              onChange={setFormOnSale}
              label="En Oferta"
              description="Insignia roja de promoción"
            />
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!deleteCandidate}
        onClose={() => setDeleteCandidate(null)}
        onConfirm={handleDelete}
        title="¿Eliminar producto?"
        message={
          deleteCandidate ? (
            <span>
              ¿Estás seguro de que deseas eliminar permanentemente el producto{' '}
              <strong className="text-[#1E232A]">"{deleteCandidate.name}"</strong>? También se
              eliminará de las diapositivas del Hero si estuviera en él.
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

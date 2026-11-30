import React, { useState, useRef } from 'react'
import { UploadCloud, CheckCircle, AlertTriangle, RefreshCw } from 'lucide-react'
import { api } from '../../api/client'
import { Badge } from './Badge'
import { useAdminBrand } from '../../contexts/BrandContext'

export interface ImageUploadProps {
  value?: string
  originalValue?: string
  onChange: (processedUrl: string, originalUrl: string) => void
  label?: string
}

export const ImageUpload: React.FC<ImageUploadProps> = ({
  value,
  originalValue,
  onChange,
  label = 'Imagen del Producto (PNG Transparente)',
}) => {
  const { isDisenarte } = useAdminBrand()
  const [isUploading, setIsUploading] = useState(false)
  const [bgRemoved, setBgRemoved] = useState<boolean | null>(null)
  const [warningMsg, setWarningMsg] = useState<string | null>(null)
  const [useOriginal, setUseOriginal] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileChange = async (file: File) => {
    try {
      setIsUploading(true)
      setWarningMsg(null)

      const formData = new FormData()
      formData.append('image', file)

      const res = await api.upload<{
        success: boolean
        imageUrl: string
        imageOriginalUrl: string
        bgRemoved: boolean
        warning: string | null
      }>('/api/products/upload-image', formData)

      setBgRemoved(res.bgRemoved)
      if (res.warning) {
        setWarningMsg(res.warning)
      }
      setUseOriginal(false)
      onChange(res.imageUrl, res.imageOriginalUrl)
    } catch (err: any) {
      console.error(err)
      setWarningMsg('Error al procesar o subir la imagen')
    } finally {
      setIsUploading(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0])
    }
  }

  const currentDisplayedUrl = useOriginal && originalValue ? originalValue : value

  return (
    <div className="space-y-3">
      {label && (
        <label className="block text-xs font-bold uppercase tracking-wider text-[#1E232A]">
          {label}
        </label>
      )}

      {/* Upload Box */}
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`relative border-2 border-dashed rounded-2xl p-6 text-center transition-all cursor-pointer group ${
          isUploading
            ? 'border-[#FACC15] bg-[#FEF9C3]/50'
            : isDisenarte
            ? 'border-[#D8D0C0] hover:border-[#FACC15] hover:bg-[#FEF9C3]/20 bg-[#FFFFFF]'
            : 'border-[#D8D0C0] hover:border-[#EAB308] hover:bg-[#FAF7F0] bg-[#FFFFFF]'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            if (e.target.files && e.target.files[0]) {
              handleFileChange(e.target.files[0])
            }
          }}
        />

        <div className="flex flex-col items-center justify-center gap-2">
          {isUploading ? (
            <div className="flex flex-col items-center gap-3">
              <RefreshCw
                className={`w-8 h-8 animate-spin ${
                  isDisenarte ? 'text-[#D4AF37]' : 'text-[#B45309]'
                }`}
              />
              <div>
                <p className="text-sm font-bold text-[#1E232A]">
                  Procesando imagen con IA...
                </p>
                <p className="text-xs mt-0.5 text-[#64748B]">
                  Eliminando fondo automáticamente y optimizando PNG...
                </p>
              </div>
            </div>
          ) : (
            <>
              <div
                className={`p-3.5 rounded-full border group-hover:scale-110 transition-transform ${
                  isDisenarte
                    ? 'bg-[#FEF08A] border-[#FACC15] text-[#854D0E]'
                    : 'bg-[#FEF9C3] border-[#FDE047] text-[#854D0E]'
                }`}
              >
                <UploadCloud className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-bold text-[#1E232A]">
                  Haz clic para subir o arrastra una imagen aquí
                </p>
                <p className="text-xs mt-1 text-[#64748B]">
                  Formatos permitidos: JPG, PNG, WEBP. Fondo blanco será eliminado automáticamente.
                </p>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Processing Status & Preview */}
      {currentDisplayedUrl && (
        <div className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-2xl border border-[#E8E2D5] bg-[#FFFFFF] shadow-xs transition-colors">
          {/* Transparent Grid Preview Box */}
          <div
            className="w-24 h-24 rounded-xl border border-[#D8D0C0] shrink-0 flex items-center justify-center p-2 relative overflow-hidden"
            style={{
              backgroundImage:
                'linear-gradient(45deg, #E8E2D5 25%, transparent 25%), linear-gradient(-45deg, #E8E2D5 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #E8E2D5 75%), linear-gradient(-45deg, transparent 75%, #E8E2D5 75%)',
              backgroundSize: '14px 14px',
              backgroundColor: '#FFFFFF',
            }}
          >
            <img
              src={currentDisplayedUrl}
              alt="Preview"
              className="max-h-full max-w-full object-contain filter drop-shadow-sm"
            />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              {bgRemoved ? (
                <Badge variant="success">
                  <CheckCircle className="w-3.5 h-3.5" /> Fondo Eliminado
                </Badge>
              ) : bgRemoved === false ? (
                <Badge variant="warning">
                  <AlertTriangle className="w-3.5 h-3.5" /> Fondo Original
                </Badge>
              ) : null}

              {useOriginal ? (
                <Badge variant="neutral">Versión Original</Badge>
              ) : (
                <Badge variant="accent">Versión PNG Transparente</Badge>
              )}
            </div>

            <p className="text-xs truncate text-[#64748B]">
              Ruta:{' '}
              <span className="font-medium text-[#1E232A]">
                {currentDisplayedUrl}
              </span>
            </p>

            {warningMsg && <p className="text-xs text-amber-500 mt-1">{warningMsg}</p>}

            {/* Toggle between processed and original if both exist */}
            {originalValue && value && originalValue !== value && (
              <div className="mt-2.5 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    const next = !useOriginal
                    setUseOriginal(next)
                    onChange(next ? originalValue : value, originalValue)
                  }}
                  className={`text-xs hover:underline flex items-center gap-1 font-bold ${
                    isDisenarte ? 'text-[#B45309]' : 'text-[#B45309]'
                  }`}
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  {useOriginal ? 'Usar versión con fondo eliminado' : 'Usar imagen original'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

import React from 'react'
import { Modal } from './Modal'
import { Button } from './Button'
import { AlertTriangle, AlertCircle, Info } from 'lucide-react'
import { useAdminBrand } from '../../contexts/BrandContext'

export interface ConfirmDialogProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  title: string
  message: React.ReactNode
  confirmText?: string
  cancelText?: string
  variant?: 'danger' | 'warning' | 'info'
  isLoading?: boolean
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirmar',
  cancelText = 'Cancelar',
  variant = 'danger',
  isLoading = false,
}) => {
  const { isDisenarte } = useAdminBrand()

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isLoading}>
            {cancelText}
          </Button>
          <Button
            variant={variant === 'danger' ? 'danger' : 'primary'}
            onClick={onConfirm}
            isLoading={isLoading}
          >
            {confirmText}
          </Button>
        </>
      }
    >
      <div className="flex items-start gap-4">
        <div
          className={`shrink-0 p-3 rounded-2xl ${
            variant === 'danger'
              ? 'bg-rose-50 text-rose-600 border border-rose-200'
              : variant === 'warning'
              ? 'bg-amber-50 text-amber-700 border border-amber-200'
              : 'bg-sky-50 text-sky-700 border border-sky-200'
          }`}
        >
          {variant === 'danger' ? (
            <AlertCircle className="w-6 h-6" />
          ) : variant === 'warning' ? (
            <AlertTriangle className="w-6 h-6" />
          ) : (
            <Info className="w-6 h-6" />
          )}
        </div>
        <div className="flex-1">
          <h4 className="text-base font-bold mb-1.5 text-[#1E232A]">
            {title}
          </h4>
          <div className="text-sm leading-relaxed text-[#475569]">
            {message}
          </div>
        </div>
      </div>
    </Modal>
  )
}

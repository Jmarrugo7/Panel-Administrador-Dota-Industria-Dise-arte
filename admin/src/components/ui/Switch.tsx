import React from 'react'
import { useAdminBrand } from '../../contexts/BrandContext'

export interface SwitchProps {
  checked: boolean
  onChange: (checked: boolean) => void
  disabled?: boolean
  label?: string
  description?: string
  size?: 'sm' | 'md'
  className?: string
}

export const Switch: React.FC<SwitchProps> = ({
  checked,
  onChange,
  disabled = false,
  label,
  description,
  size = 'md',
  className = '',
}) => {
  const { isDisenarte } = useAdminBrand()

  const switchWidth = size === 'sm' ? 'w-8 h-4' : 'w-11 h-6'
  const toggleSize = size === 'sm' ? 'w-3 h-3' : 'w-5 h-5'
  const translate = size === 'sm' ? 'translate-x-4' : 'translate-x-5'

  const activeColor = isDisenarte
    ? 'bg-[#581C87] border-[#4C1D95]'
    : 'bg-[#EAB308] border-[#CA8A04]'

  return (
    <label
      className={`inline-flex items-center gap-3 cursor-pointer select-none ${
        disabled ? 'opacity-50 cursor-not-allowed' : ''
      } ${className}`}
    >
      <div className="relative">
        <input
          type="checkbox"
          className="sr-only"
          checked={checked}
          disabled={disabled}
          onChange={(e) => onChange(e.target.checked)}
        />
        <div
          className={`block ${switchWidth} rounded-full transition-colors duration-200 border ${
            checked
              ? activeColor
              : 'bg-[#E2D9C8] border-[#D8D0C0]'
          }`}
        />
        <div
          className={`absolute left-0.5 top-0.5 ${toggleSize} bg-white rounded-full transition-transform duration-200 shadow-md ${
            checked ? `${translate}` : ''
          }`}
        />
      </div>
      {(label || description) && (
        <div className="text-left">
          {label && <div className="text-sm font-semibold text-[#1E232A]">{label}</div>}
          {description && <div className="text-xs text-[#64748B]">{description}</div>}
        </div>
      )}
    </label>
  )
}

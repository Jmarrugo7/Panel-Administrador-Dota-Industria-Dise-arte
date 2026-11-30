import React from 'react'
import { useAdminBrand } from '../../contexts/BrandContext'

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: string
  leftIcon?: React.ReactNode
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className = '', error, leftIcon, ...props }, ref) => {
    const { isDisenarte } = useAdminBrand()

    return (
      <div className="relative w-full">
        {leftIcon && (
          <div className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-[#94A3B8]">
            {leftIcon}
          </div>
        )}
        <input
          ref={ref}
          className={`w-full border rounded-xl py-2.5 px-3.5 text-sm transition-all duration-200 outline-none shadow-2xs ${
            leftIcon ? 'pl-10' : ''
          } ${
            isDisenarte
              ? error
                ? 'bg-[#FFFFFF] border-rose-400 text-[#1E232A] placeholder-[#94A3B8] focus:border-rose-500 focus:ring-2 focus:ring-rose-100'
                : 'bg-[#FFFFFF] border-2 border-[#E8E2D5] text-[#1E232A] placeholder-[#94A3B8] focus:border-[#FACC15] focus:ring-2 focus:ring-[#FEF08A]/50'
              : error
              ? 'bg-[#FFFFFF] border-rose-400 text-[#1E232A] placeholder-[#94A3B8] focus:border-rose-500 focus:ring-2 focus:ring-rose-100'
              : 'bg-[#FFFFFF] border-[#D8D0C0] text-[#1E232A] placeholder-[#94A3B8] focus:border-[#EAB308] focus:ring-2 focus:ring-[#FEF08A]/50'
          } ${className}`}
          {...props}
        />
        {error && <p className="text-xs text-rose-500 mt-1.5">{error}</p>}
      </div>
    )
  }
)
Input.displayName = 'Input'

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: string
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className = '', error, rows = 3, ...props }, ref) => {
    const { isDisenarte } = useAdminBrand()

    return (
      <div className="w-full">
        <textarea
          ref={ref}
          rows={rows}
          className={`w-full border rounded-xl py-2.5 px-3.5 text-sm transition-all duration-200 outline-none resize-y shadow-2xs ${
            isDisenarte
              ? error
                ? 'bg-[#FFFFFF] border-rose-400 text-[#1E232A] placeholder-[#94A3B8] focus:border-rose-500 focus:ring-2 focus:ring-rose-100'
                : 'bg-[#FFFFFF] border-2 border-[#E8E2D5] text-[#1E232A] placeholder-[#94A3B8] focus:border-[#FACC15] focus:ring-2 focus:ring-[#FEF08A]/50'
              : error
              ? 'bg-[#FFFFFF] border-rose-400 text-[#1E232A] placeholder-[#94A3B8] focus:border-rose-500 focus:ring-2 focus:ring-rose-100'
              : 'bg-[#FFFFFF] border-[#D8D0C0] text-[#1E232A] placeholder-[#94A3B8] focus:border-[#EAB308] focus:ring-2 focus:ring-[#FEF08A]/50'
          } ${className}`}
          {...props}
        />
        {error && <p className="text-xs text-rose-500 mt-1.5">{error}</p>}
      </div>
    )
  }
)
Textarea.displayName = 'Textarea'

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  error?: string
  options?: { value: string | number; label: string }[]
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className = '', error, options, children, ...props }, ref) => {
    const { isDisenarte } = useAdminBrand()

    return (
      <div className="w-full">
        <select
          ref={ref}
          className={`w-full border rounded-xl py-2.5 px-3.5 text-sm transition-all duration-200 outline-none cursor-pointer shadow-2xs ${
            isDisenarte
              ? error
                ? 'bg-[#FFFFFF] border-rose-400 text-[#1E232A] focus:border-rose-500 focus:ring-2 focus:ring-rose-100'
                : 'bg-[#FFFFFF] border-2 border-[#E8E2D5] text-[#1E232A] focus:border-[#FACC15] focus:ring-2 focus:ring-[#FEF08A]/50'
              : error
              ? 'bg-[#FFFFFF] border-rose-400 text-[#1E232A] focus:border-rose-500 focus:ring-2 focus:ring-rose-100'
              : 'bg-[#FFFFFF] border-[#D8D0C0] text-[#1E232A] focus:border-[#EAB308] focus:ring-2 focus:ring-[#FEF08A]/50'
          } ${className}`}
          {...props}
        >
          {options
            ? options.map((opt) => (
                <option
                  key={opt.value}
                  value={opt.value}
                  className="bg-white text-[#1E232A]"
                >
                  {opt.label}
                </option>
              ))
            : children}
        </select>
        {error && <p className="text-xs text-rose-500 mt-1.5">{error}</p>}
      </div>
    )
  }
)
Select.displayName = 'Select'

export const FormGroup: React.FC<{
  label?: string
  required?: boolean
  description?: string
  children: React.ReactNode
  className?: string
}> = ({ label, required, description, children, className = '' }) => {
  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label className="block text-xs font-bold uppercase tracking-wider text-[#1E232A]">
          {label} {required && <span className="text-[#DC2626]">*</span>}
        </label>
      )}
      {children}
      {description && (
        <p className="text-xs text-[#64748B]">
          {description}
        </p>
      )}
    </div>
  )
}

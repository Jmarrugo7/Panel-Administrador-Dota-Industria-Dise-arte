import React from 'react'
import { Loader2 } from 'lucide-react'
import { useAdminBrand } from '../../contexts/BrandContext'

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'outline'
  size?: 'sm' | 'md' | 'lg'
  isLoading?: boolean
  leftIcon?: React.ReactNode
  rightIcon?: React.ReactNode
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  leftIcon,
  rightIcon,
  className = '',
  disabled,
  ...props
}) => {
  const { isDisenarte } = useAdminBrand()

  const baseStyles =
    'inline-flex items-center justify-center font-semibold rounded-xl transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed select-none focus:outline-none focus:ring-2 focus:ring-offset-2'

  const sizeStyles = {
    sm: 'px-3 py-1.5 text-xs gap-1.5',
    md: 'px-4 py-2 text-sm gap-2',
    lg: 'px-6 py-2.5 text-base gap-2.5',
  }

  const disenarteVariants = {
    primary:
      'bg-[#FACC15] text-[#1E232A] font-extrabold hover:bg-[#EAB308] active:bg-[#CA8A04] shadow-xs focus:ring-[#FACC15] border border-[#EAB308]',
    secondary:
      'bg-[#FFFFFF] text-[#1E232A] font-bold border border-[#E8E2D5] hover:bg-[#FAF7F0] hover:border-[#D8D0C0] active:bg-[#ECE5D8] focus:ring-[#D4AF37] shadow-xs',
    danger:
      'bg-[#EF4444] text-white font-bold hover:bg-[#DC2626] active:bg-[#B91C1C] shadow-[0_2px_12px_rgba(239,68,68,0.35)] focus:ring-[#EF4444]',
    ghost:
      'bg-transparent text-[#64748B] hover:text-[#1E232A] hover:bg-[#F4EFE6] active:bg-[#ECE5D8] focus:ring-[#E8E2D5]',
    outline:
      'bg-transparent text-[#1E232A] font-bold border-2 border-[#FACC15] hover:bg-[#FEF9C3] hover:border-[#EAB308] active:bg-[#FEF08A] focus:ring-[#FACC15]',
  }

  const dotaVariants = {
    primary:
      'bg-[#FACC15] text-[#1E232A] font-bold hover:bg-[#EAB308] active:bg-[#CA8A04] shadow-sm hover:shadow-[0_2px_12px_rgba(250,204,21,0.4)] focus:ring-[#EAB308] border border-[#EAB308]',
    secondary:
      'bg-[#FFFFFF] text-[#1E232A] border border-[#E8E2D5] hover:bg-[#F4EFE6] hover:border-[#D8D0C0] active:bg-[#ECE5D8] focus:ring-[#D8D0C0] shadow-xs',
    danger:
      'bg-[#EF4444] text-white font-bold hover:bg-[#DC2626] active:bg-[#B91C1C] shadow-sm hover:shadow-[0_2px_12px_rgba(239,68,68,0.35)] focus:ring-[#EF4444]',
    ghost:
      'bg-transparent text-[#64748B] hover:text-[#1E232A] hover:bg-[#F4EFE6] active:bg-[#ECE5D8] focus:ring-[#E8E2D5]',
    outline:
      'bg-transparent text-[#B45309] border border-[#FACC15] hover:bg-[#FEF9C3] hover:border-[#EAB308] active:bg-[#FEF08A] focus:ring-[#FACC15]',
  }

  const variantStyles = isDisenarte ? disenarteVariants : dotaVariants

  return (
    <button
      className={`${baseStyles} ${sizeStyles[size]} ${variantStyles[variant]} ${
        isDisenarte ? 'focus:ring-offset-[#0E061A]' : 'focus:ring-offset-[#FAF7F0]'
      } ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="w-4 h-4 animate-spin text-current" />
      ) : (
        leftIcon && <span className="shrink-0">{leftIcon}</span>
      )}
      <span>{children}</span>
      {!isLoading && rightIcon && <span className="shrink-0">{rightIcon}</span>}
    </button>
  )
}

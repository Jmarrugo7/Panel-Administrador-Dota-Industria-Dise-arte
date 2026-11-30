import React from 'react'

export interface BadgeProps {
  children: React.ReactNode
  variant?: 'success' | 'danger' | 'warning' | 'info' | 'neutral' | 'accent'
  size?: 'sm' | 'md'
  className?: string
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'neutral',
  size = 'md',
  className = '',
}) => {
  const sizeStyles = {
    sm: 'px-2 py-0.5 text-[11px]',
    md: 'px-2.5 py-1 text-xs',
  }

  const variantStyles = {
    success: 'bg-[#DCFCE7] text-[#166534] border border-[#86EFAC] font-semibold',
    danger: 'bg-[#FEE2E2] text-[#991B1B] border border-[#FCA5A5] font-semibold',
    warning: 'bg-[#FEF9C3] text-[#854D0E] border border-[#FDE047] font-semibold',
    info: 'bg-[#EFF6FF] text-[#1E40AF] border border-[#BFDBFE] font-semibold',
    neutral: 'bg-[#F1EBE1] text-[#475569] border border-[#E2D9C8] font-medium',
    accent: 'bg-[#FEF08A] text-[#713F12] border border-[#FACC15] font-bold',
  }

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full tracking-wide ${sizeStyles[size]} ${variantStyles[variant]} ${className}`}
    >
      {children}
    </span>
  )
}

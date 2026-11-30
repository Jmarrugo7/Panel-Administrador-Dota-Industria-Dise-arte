import React from 'react'
import { useAdminBrand } from '../../contexts/BrandContext'

export interface StatCardProps {
  title: string
  value: string | number
  subtitle?: string
  icon: React.ReactNode
  variant?: 'yellow' | 'red' | 'blue' | 'green'
  trend?: {
    value: string
    isPositive?: boolean
  }
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon,
  variant = 'yellow',
  trend,
}) => {
  const { isDisenarte } = useAdminBrand()

  // Diseñarte dynamic palette: Clean white cards with rich 2px Gold and Purple borders!
  const disenarteThemes = {
    yellow: {
      card: 'bg-[#FFFFFF] border-2 border-[#FACC15] text-[#1E232A] shadow-xs hover:border-[#EAB308]',
      title: 'text-[#854D0E]',
      value: 'text-[#1E232A]',
      sub: 'text-[#64748B]',
      iconBox: 'bg-[#FEF08A] text-[#854D0E] border-2 border-[#FACC15]',
    },
    red: {
      card: 'bg-[#FFFFFF] border-2 border-[#A855F7] text-[#1E232A] shadow-xs hover:border-[#7C3AED]',
      title: 'text-[#6B21A8]',
      value: 'text-[#1E232A]',
      sub: 'text-[#64748B]',
      iconBox: 'bg-[#F3E8FF] text-[#6B21A8] border-2 border-[#A855F7]',
    },
    green: {
      card: 'bg-[#FFFFFF] border-2 border-[#FACC15] text-[#1E232A] shadow-xs hover:border-[#EAB308]',
      title: 'text-[#854D0E]',
      value: 'text-[#1E232A]',
      sub: 'text-[#64748B]',
      iconBox: 'bg-[#FEF9C3] text-[#854D0E] border-2 border-[#FACC15]',
    },
    blue: {
      card: 'bg-[#FFFFFF] border-2 border-[#C084FC] text-[#1E232A] shadow-xs hover:border-[#9333EA]',
      title: 'text-[#7E22CE]',
      value: 'text-[#1E232A]',
      sub: 'text-[#64748B]',
      iconBox: 'bg-[#FAF5FF] text-[#7E22CE] border-2 border-[#C084FC]',
    },
  }

  // Dota Industrial: Tarjetas con fondo blanco y borde amarillo de 2px
  const dotaThemes = {
    yellow: {
      card: 'bg-[#FFFFFF] border-2 border-[#FACC15] text-[#1E232A] shadow-xs hover:border-[#EAB308] hover:shadow-md',
      title: 'text-[#64748B]',
      value: 'text-[#1E232A]',
      sub: 'text-[#64748B]',
      iconBox: 'bg-[#FEF08A] text-[#854D0E] border-2 border-[#FACC15]',
    },
    red: {
      card: 'bg-[#FFFFFF] border-2 border-[#FACC15] text-[#1E232A] shadow-xs hover:border-[#EAB308] hover:shadow-md',
      title: 'text-[#64748B]',
      value: 'text-[#1E232A]',
      sub: 'text-[#64748B]',
      iconBox: 'bg-rose-50 text-[#DC2626] border-2 border-rose-200',
    },
    green: {
      card: 'bg-[#FFFFFF] border-2 border-[#FACC15] text-[#1E232A] shadow-xs hover:border-[#EAB308] hover:shadow-md',
      title: 'text-[#64748B]',
      value: 'text-[#1E232A]',
      sub: 'text-[#64748B]',
      iconBox: 'bg-[#FEF08A] text-[#854D0E] border-2 border-[#FACC15]',
    },
    blue: {
      card: 'bg-[#FFFFFF] border-2 border-[#FACC15] text-[#1E232A] shadow-xs hover:border-[#EAB308] hover:shadow-md',
      title: 'text-[#64748B]',
      value: 'text-[#1E232A]',
      sub: 'text-[#64748B]',
      iconBox: 'bg-[#FEF08A] text-[#854D0E] border-2 border-[#FACC15]',
    },
  }

  const theme = isDisenarte ? disenarteThemes[variant] : dotaThemes[variant]

  return (
    <div
      className={`relative overflow-hidden p-6 rounded-2xl border transition-all duration-200 hover:-translate-y-0.5 ${theme.card}`}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className={`text-xs font-bold uppercase tracking-wider ${theme.title}`}>{title}</p>
          <h3 className={`text-3xl font-extrabold mt-2 tracking-tight ${theme.value}`}>{value}</h3>
          {subtitle && <p className={`text-xs font-medium mt-1.5 ${theme.sub}`}>{subtitle}</p>}
          {trend && (
            <div className="flex items-center gap-1.5 mt-2.5 text-xs font-semibold">
              <span className={trend.isPositive ? 'text-emerald-700' : 'text-rose-700'}>
                {trend.value}
              </span>
              <span className="opacity-75">vs periodo anterior</span>
            </div>
          )}
        </div>
        <div className={`p-3.5 rounded-2xl border ${theme.iconBox}`}>{icon}</div>
      </div>
    </div>
  )
}

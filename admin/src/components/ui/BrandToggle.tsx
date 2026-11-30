import React from 'react'
import { useAdminBrand } from '../../contexts/BrandContext'

interface BrandToggleProps {
  compact?: boolean
  className?: string
}

export const BrandToggle: React.FC<BrandToggleProps> = ({ compact = false, className = '' }) => {
  const { brand, setBrand, toggleBrand, isDisenarte } = useAdminBrand()

  return (
    <div
      className={`inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full select-none transition-all duration-300 shadow-md ${
        isDisenarte
          ? 'bg-[#180B2B] border border-[#581C87] shadow-[0_4px_16px_rgba(88,28,135,0.3)]'
          : 'bg-[#111317] border border-white/10 shadow-[0_4px_16px_rgba(0,0,0,0.25)]'
      } ${className}`}
    >
      {/* Dota Brand (Left) */}
      <button
        type="button"
        onClick={() => setBrand('dota')}
        className={`flex items-center gap-1.5 transition-all cursor-pointer ${
          !isDisenarte
            ? 'opacity-100 scale-102'
            : 'opacity-55 hover:opacity-85'
        }`}
        title="Administrar Dota Industrial"
      >
        <span className="w-5 h-5 flex items-center justify-center shrink-0">
          <img
            src="/assets/products/Logo%20dota%20industrial.png"
            alt="Dota Industrial"
            className="w-5 h-5 object-contain"
          />
        </span>
        {!compact && (
          <span
            className={`text-xs font-black tracking-wider uppercase font-['Barlow_Condensed'] ${
              !isDisenarte ? 'text-[#FACC15]' : 'text-zinc-400'
            }`}
          >
            DOTA
          </span>
        )}
      </button>

      {/* Switch Button (Center) */}
      <button
        type="button"
        role="switch"
        aria-checked={isDisenarte}
        aria-label={`Cambiar a ${isDisenarte ? 'Dota Industrial' : 'Diseñarte'}`}
        onClick={toggleBrand}
        className={`w-11 h-6 rounded-full transition-all duration-300 relative p-0.5 cursor-pointer shrink-0 focus:outline-hidden ${
          isDisenarte
            ? 'bg-gradient-to-r from-[#D4AF37] to-[#E5C158] shadow-[0_0_12px_rgba(212,175,55,0.6)]'
            : 'bg-gradient-to-r from-[#FACC15] to-[#EAB308] shadow-[0_0_12px_rgba(250,204,21,0.6)]'
        }`}
      >
        <div
          className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform duration-300 ease-out flex items-center justify-center ${
            isDisenarte ? 'translate-x-5' : 'translate-x-0'
          }`}
        >
          <div
            className={`w-1.5 h-1.5 rounded-full ${
              isDisenarte ? 'bg-[#7E22CE]' : 'bg-[#CA8A04]'
            }`}
          />
        </div>
      </button>

      {/* Diseñarte Brand (Right) */}
      <button
        type="button"
        onClick={() => setBrand('disenarte')}
        className={`flex items-center gap-1.5 transition-all cursor-pointer ${
          isDisenarte
            ? 'opacity-100 scale-102'
            : 'opacity-55 hover:opacity-85'
        }`}
        title="Administrar Diseñarte"
      >
        {!compact && (
          <span
            className={`text-xs font-black tracking-wider uppercase font-['Barlow_Condensed'] ${
              isDisenarte ? 'text-[#D4AF37]' : 'text-zinc-400'
            }`}
          >
            DISEÑARTE
          </span>
        )}
        <span className="w-5 h-5 flex items-center justify-center shrink-0">
          <img
            src="/assets/products/Logo%20diseñarte.png"
            alt="Diseñarte"
            className="w-5 h-5 rounded-full object-contain ring-1 ring-[#D4AF37]/60"
          />
        </span>
      </button>
    </div>
  )
}

import React, { createContext, useContext, useState, useCallback } from 'react'

export type AdminBrand = 'dota' | 'disenarte'

interface BrandContextType {
  brand: AdminBrand
  setBrand: (brand: AdminBrand) => void
  toggleBrand: () => void
  isDisenarte: boolean
}

const BrandContext = createContext<BrandContextType | undefined>(undefined)

export const BrandProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [brand, setBrandState] = useState<AdminBrand>(() => {
    const saved = localStorage.getItem('dota_admin_selected_brand')
    return saved === 'disenarte' ? 'disenarte' : 'dota'
  })

  const setBrand = useCallback((newBrand: AdminBrand) => {
    setBrandState(newBrand)
    localStorage.setItem('dota_admin_selected_brand', newBrand)
  }, [])

  const toggleBrand = useCallback(() => {
    setBrandState((prev) => {
      const next = prev === 'dota' ? 'disenarte' : 'dota'
      localStorage.setItem('dota_admin_selected_brand', next)
      return next
    })
  }, [])

  const isDisenarte = brand === 'disenarte'

  return (
    <BrandContext.Provider value={{ brand, setBrand, toggleBrand, isDisenarte }}>
      {children}
    </BrandContext.Provider>
  )
}

export const useAdminBrand = () => {
  const context = useContext(BrandContext)
  if (!context) {
    throw new Error('useAdminBrand must be used within a BrandProvider')
  }
  return context
}

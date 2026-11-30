import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './contexts/AuthContext'
import { AdminLayout } from './layouts/AdminLayout'
import { Login } from './pages/Login'
import { Dashboard } from './pages/Dashboard'
import { Categories } from './pages/Categories'
import { Products } from './pages/Products'
import { Hero } from './pages/Hero'
import { SiteConfig } from './pages/SiteConfig'
import { AttentionLines } from './pages/AttentionLines'
import { WhatsAppMessages } from './pages/WhatsAppMessages'
import { Locations } from './pages/Locations'
import { Logs } from './pages/Logs'

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth()

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#07080a] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#ffc400] border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return <>{children}</>
}

export const App: React.FC = () => {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route
        path="/"
        element={
          <ProtectedRoute>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="categories" element={<Categories />} />
        <Route path="products" element={<Products />} />
        <Route path="hero" element={<Hero />} />
        <Route path="site-config" element={<SiteConfig />} />
        <Route path="attention-lines" element={<AttentionLines />} />
        <Route path="whatsapp-messages" element={<WhatsAppMessages />} />
        <Route path="locations" element={<Locations />} />
        <Route path="logs" element={<Logs />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App

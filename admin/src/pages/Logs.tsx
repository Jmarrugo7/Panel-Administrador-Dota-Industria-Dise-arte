import React, { useState, useEffect } from 'react'
import { api } from '../api/client'
import { useToast } from '../components/ui/Toast'
import { useAdminBrand } from '../contexts/BrandContext'
import { Badge } from '../components/ui/Badge'
import { Select } from '../components/ui/Form'
import { Table, TableColumn } from '../components/ui/Table'
import {
  ClipboardList,
  Clock,
  User as UserIcon,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'

interface AuditLogItem {
  id: number
  userId?: number
  userName?: string
  action: string
  module: string
  entityType?: string
  entityId?: number
  details?: string
  createdAt: string
}

export const Logs: React.FC = () => {
  const { isDisenarte } = useAdminBrand()
  const [logs, setLogs] = useState<AuditLogItem[]>([])
  const [total, setTotal] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [selectedModule, setSelectedModule] = useState<string>('all')
  const [page, setPage] = useState(0)
  const pageSize = 20

  const { error } = useToast()

  const fetchLogs = async () => {
    try {
      setIsLoading(true)
      let url = `/api/logs?limit=${pageSize}&offset=${page * pageSize}`
      if (selectedModule !== 'all') {
        url += `&module=${selectedModule}`
      }
      const data = await api.get<{ logs: AuditLogItem[]; total: number }>(url)
      setLogs(data.logs)
      setTotal(data.total)
    } catch (err: any) {
      error('Error al cargar logs', err.message)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchLogs()
  }, [selectedModule, page])

  const getActionBadge = (action: string) => {
    switch (action) {
      case 'CREATE':
        return <Badge variant="success">CREAR</Badge>
      case 'UPDATE':
        return <Badge variant="accent">ACTUALIZAR</Badge>
      case 'DELETE':
        return <Badge variant="danger">ELIMINAR</Badge>
      case 'TOGGLE':
        return <Badge variant="warning">CONMUTAR</Badge>
      case 'REORDER':
        return <Badge variant="info">REORDENAR</Badge>
      case 'LOGIN':
        return <Badge variant="neutral">LOGIN</Badge>
      default:
        return <Badge variant="neutral">{action}</Badge>
    }
  }

  const columns: TableColumn<AuditLogItem>[] = [
    {
      key: 'createdAt',
      header: 'Fecha y Hora',
      width: '180px',
      render: (log) => (
        <div className="flex items-center gap-2 text-xs text-[#64748B]">
          <Clock className="w-3.5 h-3.5 text-[#B45309] shrink-0" />
          <span className="font-medium text-[#1E232A]">
            {new Date(log.createdAt).toLocaleString('es-CO')}
          </span>
        </div>
      ),
    },
    {
      key: 'userName',
      header: 'Usuario',
      width: '140px',
      render: (log) => (
        <div className="flex items-center gap-1.5 text-xs font-bold text-[#1E232A]">
          <UserIcon className="w-3.5 h-3.5 text-[#94A3B8]" />
          <span>{log.userName || 'Sistema'}</span>
        </div>
      ),
    },
    {
      key: 'action',
      header: 'Acción',
      width: '120px',
      render: (log) => getActionBadge(log.action),
    },
    {
      key: 'module',
      header: 'Módulo Afectado',
      width: '160px',
      render: (log) => (
        <span className="text-xs font-bold text-[#B45309] tracking-wide">{log.module}</span>
      ),
    },
    {
      key: 'details',
      header: 'Detalles del Cambio',
      render: (log) => {
        let formatted = log.details
        try {
          if (log.details && log.details.startsWith('{')) {
            const obj = JSON.parse(log.details)
            formatted = Object.entries(obj)
              .map(([k, v]) => `${k}: ${typeof v === 'object' ? JSON.stringify(v) : v}`)
              .join(' | ')
          }
        } catch { }
        return (
          <span className="text-xs text-[#475569] font-mono break-all line-clamp-2">
            {formatted || '—'}
          </span>
        )
      },
    },
  ]

  const totalPages = Math.ceil(total / pageSize)

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2
            className={`text-2xl font-black tracking-tight flex items-center gap-2 font-['Barlow_Condensed'] uppercase text-[#1E232A]`}
          >
            <ClipboardList
              className={`w-6 h-6 text-[#EAB308]`}
            />{' '}
            Logs de Auditoría y Seguridad
          </h2>
          <p
            className={`text-xs mt-1 text-[#64748B]`}
          >
            Registro inmutable de todas las acciones, usuarios y modificaciones realizadas
          </p>
        </div>

        {/* Filter */}
        <div className="flex items-center gap-3">
          <div className="w-48">
            <Select
              value={selectedModule}
              onChange={(e) => {
                setSelectedModule(e.target.value)
                setPage(0)
              }}
            >
              <option value="all">Todos los Módulos</option>
              <option value="CATEGORIES">Categorías</option>
              <option value="PRODUCTS">Productos</option>
              <option value="HERO">Hero / Carrusel</option>
              <option value="SECTIONS">Configuración Sitio</option>
              <option value="ATTENTION_LINES">Líneas de Atención</option>
              <option value="WHATSAPP">WhatsApp</option>
              <option value="LOCATIONS">Ubicaciones</option>
              <option value="AUTH">Autenticación</option>
            </Select>
          </div>

          <button
            onClick={fetchLogs}
            className={`p-2.5 rounded-xl border transition-colors shadow-xs bg-[#FFFFFF] border-[#E8E2D5] text-[#64748B] hover:text-[#1E232A]`}
            title="Recargar logs"
          >
            <RefreshCw
              className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`}
            />
          </button>
        </div>
      </div>

      {/* Table */}
      <Table
        columns={columns}
        data={logs}
        isLoading={isLoading}
        emptyMessage="No se encontraron registros de auditoría."
      />

      {/* Pagination Bar */}
      {totalPages > 1 && (
        <div
          className={`flex items-center justify-between p-4 rounded-2xl border text-xs shadow-xs transition-colors border-[#E8E2D5] bg-[#FFFFFF] text-[#64748B]`}
        >
          <span>
            Mostrando página{' '}
            <strong className="text-[#1E232A]">
              {page + 1}
            </strong>{' '}
            de{' '}
            <strong className="text-[#1E232A]">
              {totalPages}
            </strong>{' '}
            ({total} registros totales)
          </span>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(p - 1, 0))}
              disabled={page === 0}
              className={`p-1.5 rounded-lg border transition-colors disabled:opacity-30 disabled:cursor-not-allowed border-[#E8E2D5] bg-[#FAF7F0] text-[#1E232A] hover:bg-[#F4EFE6]`}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setPage((p) => Math.min(p + 1, totalPages - 1))}
              disabled={page >= totalPages - 1}
              className={`p-1.5 rounded-lg border transition-colors disabled:opacity-30 disabled:cursor-not-allowed border-[#E8E2D5] bg-[#FAF7F0] text-[#1E232A] hover:bg-[#F4EFE6]`}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

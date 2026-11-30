import React from 'react'
import { useAdminBrand } from '../../contexts/BrandContext'

export interface TableColumn<T> {
  key: string
  header: React.ReactNode
  render?: (row: T, index: number) => React.ReactNode
  className?: string
  width?: string
}

export interface TableProps<T> {
  columns: TableColumn<T>[]
  data: T[]
  isLoading?: boolean
  emptyMessage?: string
  onRowClick?: (row: T) => void
  keyExtractor?: (row: T, index: number) => string | number
}

export function Table<T extends Record<string, any>>({
  columns,
  data,
  isLoading = false,
  emptyMessage = 'No hay datos disponibles',
  onRowClick,
  keyExtractor = (row, idx) => row.id || idx,
}: TableProps<T>) {
  const { isDisenarte } = useAdminBrand()

  return (
    <div className="w-full overflow-hidden border border-[#E8E2D5] bg-[#FFFFFF] rounded-2xl shadow-xs transition-colors">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#E8E2D5] bg-[#FAF7F0]">
              {columns.map((col) => (
                <th
                  key={col.key}
                  style={col.width ? { width: col.width } : undefined}
                  className={`py-3.5 px-4 text-xs font-bold uppercase tracking-wider select-none text-[#64748B] ${col.className || ''}`}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F1EBE1]">
            {isLoading ? (
              // Loading Skeleton
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i} className="animate-pulse">
                  {columns.map((col) => (
                    <td key={col.key} className="py-4 px-4">
                      <div className="h-4 rounded-md w-3/4 bg-[#F4EFE6]" />
                    </td>
                  ))}
                </tr>
              ))
            ) : data.length === 0 ? (
              // Empty State
              <tr>
                <td
                  colSpan={columns.length}
                  className="py-12 px-4 text-center text-[#64748B]"
                >
                  <p className="text-sm">{emptyMessage}</p>
                </td>
              </tr>
            ) : (
              // Data Rows
              data.map((row, index) => (
                <tr
                  key={keyExtractor(row, index)}
                  onClick={() => onRowClick?.(row)}
                  className={`group transition-colors duration-150 ${
                    onRowClick ? 'cursor-pointer hover:bg-[#FAF7F0]' : 'hover:bg-[#FAF7F0]/60'
                  }`}
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={`py-3.5 px-4 text-sm align-middle ${
                        'text-[#1E232A]'
                      } ${col.className || ''}`}
                    >
                      {col.render ? col.render(row, index) : row[col.key]}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

import React from 'react'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { GripVertical } from 'lucide-react'
import { useAdminBrand } from '../../contexts/BrandContext'

export interface DragDropItemProps {
  id: string | number
  children: React.ReactNode
  className?: string
}

export const SortableItem: React.FC<DragDropItemProps> = ({ id, children, className = '' }) => {
  const { isDisenarte } = useAdminBrand()
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id,
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : 1,
    opacity: isDragging ? 0.75 : 1,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex items-center gap-3 p-3.5 rounded-2xl border transition-all ${
        isDragging
          ? 'border-[#FACC15] bg-[#FEF9C3] shadow-[0_12px_28px_rgba(0,0,0,0.12)] scale-[1.01]'
          : 'border-[#E8E2D5] bg-[#FFFFFF] hover:border-[#D8D0C0] hover:shadow-xs'
      } ${className}`}
    >
      <div
        {...attributes}
        {...listeners}
        className={`p-1.5 cursor-grab active:cursor-grabbing rounded-lg transition-colors ${
          isDisenarte
            ? 'text-[#7C3AED] hover:text-[#581C87]'
            : 'text-[#94A3B8] hover:text-[#B45309]'
        }`}
      >
        <GripVertical className="w-5 h-5" />
      </div>
      <div className="flex-1 min-w-0">{children}</div>
    </div>
  )
}

export interface DragDropListProps<T extends { id: string | number }> {
  items: T[]
  onReorder: (newItems: T[]) => void
  renderItem: (item: T, index: number) => React.ReactNode
  className?: string
}

export function DragDropList<T extends { id: string | number }>({
  items,
  onReorder,
  renderItem,
  className = '',
}: DragDropListProps<T>) {
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event

    if (over && active.id !== over.id) {
      const oldIndex = items.findIndex((item) => item.id === active.id)
      const newIndex = items.findIndex((item) => item.id === over.id)
      const reordered = arrayMove(items, oldIndex, newIndex)
      onReorder(reordered)
    }
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={items.map((it) => it.id)} strategy={verticalListSortingStrategy}>
        <div className={`space-y-3 ${className}`}>
          {items.map((item, index) => (
            <SortableItem key={item.id} id={item.id}>
              {renderItem(item, index)}
            </SortableItem>
          ))}
        </div>
      </SortableContext>
    </DndContext>
  )
}

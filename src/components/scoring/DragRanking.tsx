'use client'

import { useState, useCallback } from 'react'
import {
  DndContext, closestCenter, KeyboardSensor, PointerSensor,
  useSensor, useSensors, DragEndEvent,
} from '@dnd-kit/core'
import {
  arrayMove, SortableContext, sortableKeyboardCoordinates,
  useSortable, verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { GripVertical, Medal } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/lib/utils'
import type { Person, Category } from '@/types'

interface RankItem {
  id: string
  person: Person
  rank: number
}

interface Props {
  people: Person[]
  category: Category
  initialRanks?: Record<string, number>
  onChange: (ranks: Record<string, number>) => void
}

function SortableRow({ item }: { item: RankItem }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: item.id })
  const style = { transform: CSS.Transform.toString(transform), transition }
  const initials = item.person.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)

  const RANK_ICONS: Record<number, string> = { 1: '🥇', 2: '🥈', 3: '🥉' }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        'flex items-center gap-3 p-3 rounded-xl border bg-[hsl(var(--surface-2))] transition-all duration-150',
        isDragging && 'opacity-50 shadow-2xl scale-[1.02] z-50 ring-2 ring-brand-500'
      )}
    >
      <button
        {...attributes}
        {...listeners}
        className="text-muted hover:text-secondary cursor-grab active:cursor-grabbing flex-shrink-0"
      >
        <GripVertical size={16} />
      </button>

      <div className="flex items-center gap-2.5 flex-1 min-w-0">
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
          style={{ background: item.person.color }}
        >
          {initials}
        </div>
        <span className="font-medium text-sm text-primary truncate">{item.person.name}</span>
      </div>

      <div className="flex-shrink-0 flex items-center gap-2">
        <span className="text-lg">{RANK_ICONS[item.rank] ?? ''}</span>
        <div className={cn(
          'w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold',
          item.rank === 1 ? 'bg-amber-500 text-white' :
          item.rank === 2 ? 'bg-slate-400 text-white' :
          item.rank === 3 ? 'bg-amber-700 text-white' :
          'bg-[hsl(var(--surface-3))] text-secondary'
        )}>
          {item.rank}
        </div>
      </div>
    </div>
  )
}

export function DragRanking({ people, category, initialRanks, onChange }: Props) {
  const [items, setItems] = useState<RankItem[]>(() =>
    [...people]
      .sort((a, b) => (initialRanks?.[a.id] ?? 999) - (initialRanks?.[b.id] ?? 999))
      .map((person, i) => ({ id: person.id, person, rank: (initialRanks?.[person.id] ?? i + 1) }))
  )

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  const handleDragEnd = useCallback((event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return

    setItems(prev => {
      const oldIndex = prev.findIndex(i => i.id === active.id)
      const newIndex = prev.findIndex(i => i.id === over.id)
      const reordered = arrayMove(prev, oldIndex, newIndex).map((item, idx) => ({
        ...item,
        rank: idx + 1,
      }))
      // Notify parent
      const ranks: Record<string, number> = {}
      reordered.forEach(item => { ranks[item.person.id] = item.rank })
      onChange(ranks)
      return reordered
    })
  }, [onChange])

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full" style={{ background: category.color }} />
          <span className="text-sm font-semibold text-primary">{category.name}</span>
          {category.weight !== 1 && (
            <span className="text-xs text-muted bg-surface-2 px-1.5 py-0.5 rounded">×{category.weight}</span>
          )}
        </div>
        <span className="text-xs text-muted">Drag to rank</span>
      </div>

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={items.map(i => i.id)} strategy={verticalListSortingStrategy}>
          <AnimatePresence>
            {items.map(item => (
              <motion.div key={item.id} layout>
                <SortableRow item={item} />
              </motion.div>
            ))}
          </AnimatePresence>
        </SortableContext>
      </DndContext>
    </div>
  )
}

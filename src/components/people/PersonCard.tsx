'use client'

import { motion } from 'framer-motion'
import { Edit2, Trash2, CheckCircle2, Eye } from 'lucide-react'
import Image from 'next/image'
import { cn, truncate } from '@/lib/utils'
import { Badge } from '@/components/ui/Badge'
import type { Person } from '@/types'

interface Props {
  person: Person
  selected?: boolean
  rank?: number
  score?: number
  onSelect?: () => void
  onView?: () => void
  onEdit?: () => void
  onDelete?: () => void
  showActions?: boolean
}

export function PersonCard({ person, selected, rank, score, onSelect, onView, onEdit, onDelete, showActions = true }: Props) {
  const initials = person.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      onClick={onSelect ?? onView}
      className={cn(
        'card relative overflow-hidden transition-all duration-200 group',
        (onSelect || onView) && 'cursor-pointer hover:-translate-y-0.5',
        selected && 'ring-2 ring-brand-500 bg-brand-500/5',
      )}
    >
      {rank && (
        <div className="absolute top-3 left-3 z-10">
          <div className={cn(
            'w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white shadow-lg',
            rank === 1 ? 'bg-amber-500' : rank === 2 ? 'bg-slate-400' : rank === 3 ? 'bg-amber-700' : 'bg-slate-600'
          )}>{rank}</div>
        </div>
      )}

      {selected && (
        <div className="absolute top-3 right-3 z-10">
          <CheckCircle2 size={18} className="text-brand-500" />
        </div>
      )}

      <div className="flex items-start gap-3 pt-1">
        <div className="relative flex-shrink-0">
          {person.avatar ? (
            <div className="w-12 h-12 rounded-xl overflow-hidden">
              <Image src={person.avatar} alt={person.name} width={48} height={48} className="object-cover w-full h-full" unoptimized />
            </div>
          ) : (
            <div className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-sm" style={{ background: person.color }}>
              {initials}
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-primary text-sm truncate">{person.name}</h3>
          {person.description && (
            <p className="text-xs text-secondary mt-0.5 leading-relaxed">{truncate(person.description, 80)}</p>
          )}
          {person.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {person.tags.slice(0, 3).map(tag => (
                <Badge key={tag} variant="muted" className="text-[10px] px-1.5 py-0.5">{tag}</Badge>
              ))}
            </div>
          )}
        </div>
      </div>

      {score !== undefined && (
        <div className="mt-3 pt-3 border-t border-default flex items-center justify-between">
          <span className="text-xs text-muted">Score</span>
          <span className="text-sm font-bold text-primary">{score.toFixed(2)}</span>
        </div>
      )}

      {showActions && (
        <div className="absolute bottom-3 right-3 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {onView && (
            <button onClick={e => { e.stopPropagation(); onView() }}
              className="p-1.5 rounded-lg bg-brand-500/10 hover:bg-brand-500/20 text-brand-500 transition-all" title="View profile">
              <Eye size={13} />
            </button>
          )}
          {onEdit && (
            <button onClick={e => { e.stopPropagation(); onEdit() }}
              className="p-1.5 rounded-lg bg-surface-2 hover:bg-surface-3 text-muted hover:text-primary transition-all" title="Edit">
              <Edit2 size={13} />
            </button>
          )}
          {onDelete && (
            <button onClick={e => { e.stopPropagation(); onDelete() }}
              className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-500 transition-all" title="Delete">
              <Trash2 size={13} />
            </button>
          )}
        </div>
      )}
    </motion.div>
  )
}

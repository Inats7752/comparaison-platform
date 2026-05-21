'use client'

import { useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import { Save, RefreshCw } from 'lucide-react'
import toast from 'react-hot-toast'
import type { Person, Category } from '@/types'
import { DragRanking } from './DragRanking'
import { cn, getRankLabel } from '@/lib/utils'

interface Props {
  people: Person[]
  categories: Category[]
  initialScores?: Array<{ personId: string; categoryId: string; rank?: number | null }>
  onSave: (scores: Array<{ personId: string; categoryId: string; rank: number }>) => void | Promise<void>
}

export function ScoreMatrix({ people, categories, initialScores = [], onSave }: Props) {
  const [ranks, setRanks] = useState<Record<string, Record<string, number>>>(() => {
    const init: Record<string, Record<string, number>> = {}
    for (const cat of categories) {
      init[cat.id] = {}
      for (let i = 0; i < people.length; i++) {
        const found = initialScores.find(s => s.categoryId === cat.id && s.personId === people[i].id)
        init[cat.id][people[i].id] = found?.rank ?? i + 1
      }
    }
    return init
  })
  const [saving, setSaving] = useState(false)
  const [activeCategory, setActiveCategory] = useState(categories[0]?.id ?? '')

  const handleCategoryRanksChange = useCallback((categoryId: string, catRanks: Record<string, number>) => {
    setRanks(prev => ({ ...prev, [categoryId]: catRanks }))
  }, [])

  async function handleSave() {
    setSaving(true)
    try {
      const scores: Array<{ personId: string; categoryId: string; rank: number }> = []
      for (const [categoryId, personRanks] of Object.entries(ranks)) {
        for (const [personId, rank] of Object.entries(personRanks)) {
          scores.push({ personId, categoryId, rank })
        }
      }
      await onSave(scores)
      toast.success('Rankings saved!')
    } catch {
      toast.error('Failed to save rankings')
    } finally {
      setSaving(false)
    }
  }

  const activeCat = categories.find(c => c.id === activeCategory)

  return (
    <div className="space-y-4">
      {/* Category tabs */}
      <div className="flex gap-1 overflow-x-auto pb-1 scrollbar-hide">
        {categories.map(cat => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all flex-shrink-0',
              activeCategory === cat.id
                ? 'text-white shadow-sm'
                : 'bg-surface-2 text-secondary hover:bg-surface-3 hover:text-primary'
            )}
            style={activeCategory === cat.id ? { background: cat.color } : {}}
          >
            <div
              className="w-1.5 h-1.5 rounded-full bg-current opacity-60"
              style={activeCategory === cat.id ? {} : { background: cat.color }}
            />
            {cat.name}
          </button>
        ))}
      </div>

      {/* Active category ranking */}
      {activeCat && (
        <motion.div
          key={activeCat.id}
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          className="card"
        >
          <DragRanking
            people={people}
            category={activeCat}
            initialRanks={ranks[activeCat.id]}
            onChange={catRanks => handleCategoryRanksChange(activeCat.id, catRanks)}
          />
        </motion.div>
      )}

      {/* Quick overview table */}
      <div className="card overflow-hidden">
        <h3 className="text-sm font-semibold text-primary mb-3">Rankings Overview</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-default">
                <th className="text-left py-2 px-2 text-muted font-medium">Category</th>
                {people.map(p => (
                  <th key={p.id} className="py-2 px-3 text-center text-secondary font-medium">
                    {p.name.split(' ')[0]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {categories.slice(0, 8).map(cat => (
                <tr
                  key={cat.id}
                  className={cn('border-b border-default cursor-pointer transition-colors hover:bg-surface-2',
                    activeCategory === cat.id && 'bg-surface-2')}
                  onClick={() => setActiveCategory(cat.id)}
                >
                  <td className="py-1.5 px-2 text-secondary">{cat.name}</td>
                  {people.map(p => {
                    const rank = ranks[cat.id]?.[p.id] ?? '-'
                    return (
                      <td key={p.id} className="py-1.5 px-3 text-center">
                        <span className={cn(
                          'font-semibold',
                          rank === 1 ? 'text-amber-500' : rank === 2 ? 'text-slate-400' : 'text-secondary'
                        )}>
                          {rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : `#${rank}`}
                        </span>
                      </td>
                    )
                  })}
                </tr>
              ))}
              {categories.length > 8 && (
                <tr>
                  <td colSpan={people.length + 1} className="py-2 px-2 text-center text-xs text-muted">
                    + {categories.length - 8} more categories
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <button
        onClick={handleSave}
        disabled={saving}
        className="btn-primary w-full"
      >
        {saving ? <><RefreshCw size={15} className="animate-spin" />Saving...</> : <><Save size={15} />Save All Rankings</>}
      </button>
    </div>
  )
}

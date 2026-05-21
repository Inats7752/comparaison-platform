'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Edit2, Save, Tag, TrendingUp, TrendingDown, ChevronUp, ChevronDown, Loader2 } from 'lucide-react'
import Image from 'next/image'
import toast from 'react-hot-toast'
import { Modal } from '@/components/ui/Modal'
import { PersonForm } from '@/components/people/PersonForm'
import { useDataStore } from '@/store/data'
import { computeRankings } from '@/lib/scoring'
import type { Person, Category } from '@/types'
import { cn } from '@/lib/utils'

interface Props {
  person: Person | null
  onClose: () => void
}

export function ProfileSheet({ person, onClose }: Props) {
  const { people, categories, scores, updatePerson, upsertScores } = useDataStore()

  const [localRanks, setLocalRanks] = useState<Record<string, number>>({})
  const [dirty, setDirty] = useState(false)
  const [saving, setSaving] = useState(false)
  const [editOpen, setEditOpen] = useState(false)

  const activeCats = categories.filter(c => c.active).sort((a, b) => a.order - b.order)
  const totalPeople = people.length

  // Compute current ranking result
  const result = people.length >= 2
    ? computeRankings(people, activeCats, scores)
    : null

  const ranking = result?.rankings.find(r => r.person.id === person?.id)

  // Sync ranks from store whenever person changes
  useEffect(() => {
    if (!person) return
    const init: Record<string, number> = {}
    for (const cat of activeCats) {
      const score = scores.find(s => s.personId === person.id && s.categoryId === cat.id)
      init[cat.id] = score?.rank ?? totalPeople
    }
    setLocalRanks(init)
    setDirty(false)
  }, [person?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  function setRank(catId: string, value: number) {
    const clamped = Math.max(1, Math.min(totalPeople || 10, value))
    setLocalRanks(prev => ({ ...prev, [catId]: clamped }))
    setDirty(true)
  }

  async function saveRankings() {
    if (!person) return
    setSaving(true)
    try {
      const entries = Object.entries(localRanks).map(([categoryId, rank]) => ({
        personId: person.id, categoryId, rank,
      }))
      upsertScores(entries)
      toast.success('Rankings saved!')
      setDirty(false)
    } catch {
      toast.error('Failed to save')
    } finally {
      setSaving(false)
    }
  }

  async function handleProfileUpdate(data: Partial<Person>) {
    if (!person) return
    updatePerson(person.id, data)
    toast.success('Profile updated!')
    setEditOpen(false)
  }

  if (!person) return null

  const initials = person.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
  const sortedCats = [...activeCats].sort((a, b) => (localRanks[a.id] ?? 99) - (localRanks[b.id] ?? 99))

  return (
    <>
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
      />

      {/* Sheet */}
      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 28, stiffness: 280 }}
        className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-md bg-[hsl(var(--surface-1))] border-l border-default shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-default flex-shrink-0">
          <h2 className="font-semibold text-primary">Profile</h2>
          <div className="flex items-center gap-2">
            {dirty && (
              <span className="text-xs text-amber-500 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                Unsaved
              </span>
            )}
            <button
              onClick={() => setEditOpen(true)}
              className="btn-secondary text-xs px-2.5 py-1.5"
            >
              <Edit2 size={13} /> Edit
            </button>
            <button
              onClick={saveRankings}
              disabled={saving || !dirty}
              className={cn('btn-primary text-xs px-2.5 py-1.5', !dirty && 'opacity-40')}
            >
              {saving ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
              Save
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-surface-2 text-muted hover:text-primary transition-colors"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {/* Person header */}
          <div className="px-5 py-4 border-b border-default">
            <div className="flex items-start gap-4">
              <div className="relative flex-shrink-0">
                {person.avatar ? (
                  <Image
                    src={person.avatar}
                    alt={person.name}
                    width={64}
                    height={64}
                    className="w-16 h-16 rounded-2xl object-cover"
                    unoptimized
                  />
                ) : (
                  <div
                    className="w-16 h-16 rounded-2xl flex items-center justify-center text-white text-xl font-bold"
                    style={{ background: person.color }}
                  >
                    {initials}
                  </div>
                )}
                {ranking && (
                  <div className={cn(
                    'absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white shadow-lg',
                    ranking.rank === 1 ? 'bg-amber-500' : ranking.rank === 2 ? 'bg-slate-400' : ranking.rank === 3 ? 'bg-amber-700' : 'bg-slate-600'
                  )}>
                    {ranking.rank}
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-lg text-primary leading-tight">{person.name}</h3>
                    {person.description && (
                      <p className="text-xs text-secondary mt-1 leading-relaxed">{person.description}</p>
                    )}
                  </div>
                  {ranking && (
                    <div className="text-right flex-shrink-0">
                      <div className="text-2xl font-black" style={{ color: person.color }}>
                        {ranking.weightedScore.toFixed(1)}
                      </div>
                      <div className="text-[10px] text-muted">{Math.round(ranking.normalizedScore)}%</div>
                    </div>
                  )}
                </div>
                {person.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {person.tags.map(tag => (
                      <span key={tag} className="inline-flex items-center gap-1 text-[11px] bg-surface-2 text-secondary px-2 py-0.5 rounded-full border border-default">
                        <Tag size={9} /> {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Strengths / Weaknesses */}
          {ranking && (
            <div className="px-5 py-4 border-b border-default grid grid-cols-2 gap-3">
              <div>
                <div className="flex items-center gap-1.5 mb-2">
                  <TrendingUp size={12} className="text-emerald-500" />
                  <span className="text-xs font-semibold text-primary">Strengths</span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {ranking.strengths.map(s => (
                    <span key={s} className="text-[10px] bg-emerald-500/10 text-emerald-600 px-1.5 py-0.5 rounded-md border border-emerald-500/20">{s}</span>
                  ))}
                </div>
              </div>
              <div>
                <div className="flex items-center gap-1.5 mb-2">
                  <TrendingDown size={12} className="text-red-500" />
                  <span className="text-xs font-semibold text-primary">Weaknesses</span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {ranking.weaknesses.map(w => (
                    <span key={w} className="text-[10px] bg-red-500/10 text-red-500 px-1.5 py-0.5 rounded-md border border-red-500/20">{w}</span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Category Rankings Editor */}
          <div className="px-5 py-4">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-semibold text-primary">Category Rankings</p>
              <p className="text-[11px] text-muted">1 = best · {totalPeople} people</p>
            </div>
            <div className="space-y-1">
              {sortedCats.map(cat => {
                const rank = localRanks[cat.id] ?? totalPeople
                const max = totalPeople || 4
                const pct = max > 1 ? ((max - rank) / (max - 1)) * 100 : 100

                return (
                  <div key={cat.id} className="flex items-center gap-2 py-1.5 px-2 rounded-xl hover:bg-surface-2 transition-colors">
                    <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: cat.color }} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs text-primary font-medium truncate">{cat.name}</span>
                        {cat.weight !== 1 && <span className="text-[10px] text-muted flex-shrink-0">×{cat.weight}</span>}
                      </div>
                      <div className="mt-1 h-1 bg-surface-3 rounded-full overflow-hidden">
                        <motion.div layout className="h-full rounded-full" style={{ width: `${pct}%`, background: cat.color }} />
                      </div>
                    </div>
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <button onClick={() => setRank(cat.id, rank - 1)} disabled={rank <= 1}
                        className="w-5 h-5 rounded-md bg-surface-2 hover:bg-surface-3 disabled:opacity-30 flex items-center justify-center transition-colors">
                        <ChevronUp size={11} />
                      </button>
                      <input
                        type="number" min={1} max={totalPeople || 10} value={rank}
                        onChange={e => setRank(cat.id, parseInt(e.target.value) || 1)}
                        className={cn(
                          'w-9 text-center text-xs font-bold rounded-lg border py-1 bg-[hsl(var(--surface-2))] focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent',
                          rank === 1 ? 'text-amber-500 border-amber-500/30' : rank === 2 ? 'text-slate-400 border-slate-400/30' : 'text-secondary border-default'
                        )}
                      />
                      <button onClick={() => setRank(cat.id, rank + 1)} disabled={rank >= (totalPeople || 10)}
                        className="w-5 h-5 rounded-md bg-surface-2 hover:bg-surface-3 disabled:opacity-30 flex items-center justify-center transition-colors">
                        <ChevronDown size={11} />
                      </button>
                    </div>
                    <span className="text-[11px] w-6 text-right flex-shrink-0">
                      {rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : `#${rank}`}
                    </span>
                  </div>
                )
              })}
            </div>

            {/* Attributes + Notes */}
            {Object.keys(person.attributes).length > 0 && (
              <div className="mt-4 pt-4 border-t border-default">
                <p className="text-xs font-semibold text-primary mb-2">Attributes</p>
                <div className="grid grid-cols-2 gap-2">
                  {Object.entries(person.attributes).map(([k, v]) => (
                    <div key={k} className="bg-surface-2 rounded-xl p-2.5">
                      <p className="text-[10px] text-muted uppercase tracking-wider">{k}</p>
                      <p className="text-sm font-semibold text-primary mt-0.5">{String(v)}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {person.notes && (
              <div className="mt-4 pt-4 border-t border-default">
                <p className="text-xs font-semibold text-primary mb-1.5">Notes</p>
                <p className="text-xs text-secondary leading-relaxed">{person.notes}</p>
              </div>
            )}

            {dirty && (
              <div className="mt-4 pt-4 border-t border-default">
                <button onClick={saveRankings} disabled={saving} className="btn-primary w-full">
                  {saving ? <><Loader2 size={14} className="animate-spin" />Saving…</> : <><Save size={14} />Save All Rankings</>}
                </button>
              </div>
            )}
          </div>
        </div>
      </motion.div>

      {/* Edit modal */}
      <Modal open={editOpen} onClose={() => setEditOpen(false)} title="Edit Profile" description="Update person details">
        <PersonForm person={person} onSubmit={handleProfileUpdate} onCancel={() => setEditOpen(false)} />
      </Modal>
    </>
  )
}

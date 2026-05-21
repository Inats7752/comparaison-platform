'use client'

import { useState, useMemo, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { GitCompare, Users, BarChart3, Radar, Table2, CheckCircle2, Circle, Eye } from 'lucide-react'
import toast from 'react-hot-toast'
import Image from 'next/image'
import { RadarChart } from '@/components/charts/RadarChart'
import { BarChart } from '@/components/charts/BarChart'
import { HeatmapChart } from '@/components/charts/HeatmapChart'
import { ScoreMatrix } from '@/components/scoring/ScoreMatrix'
import { AIInsights } from '@/components/ai/AIInsights'
import { ExportPanel } from '@/components/export/ExportPanel'
import { Badge } from '@/components/ui/Badge'
import { useUIStore } from '@/store'
import { useDataStore } from '@/store/data'
import { computeRankings } from '@/lib/scoring'
import type { ComparisonResult } from '@/types'
import { cn } from '@/lib/utils'

type View = 'radar' | 'bar' | 'heatmap' | 'table'

const VIEW_TABS: Array<{ key: View; label: string; icon: React.ElementType }> = [
  { key: 'radar',   label: 'Radar',   icon: Radar    },
  { key: 'bar',     label: 'Scores',  icon: BarChart3 },
  { key: 'heatmap', label: 'Heatmap', icon: Table2    },
  { key: 'table',   label: 'Table',   icon: Eye       },
]

export default function ComparePage() {
  const { people, categories, scores, upsertScores } = useDataStore()
  const { selectedPersonIds, togglePersonSelection, selectAllPeople, clearSelection,
          comparisonResult, setComparisonResult, activeView, setActiveView, settings } = useUIStore()

  const activeCats = useMemo(() => categories.filter(c => c.active), [categories])
  const selectedPeople = useMemo(() => people.filter(p => selectedPersonIds.includes(p.id)), [people, selectedPersonIds])

  // Recompute whenever selection or scores change
  const result = useMemo<ComparisonResult | null>(() => {
    if (selectedPeople.length < 2) return null
    return computeRankings(selectedPeople, activeCats, scores.filter(s => selectedPersonIds.includes(s.personId)))
  }, [selectedPeople, activeCats, scores, selectedPersonIds])

  useEffect(() => { setComparisonResult(result) }, [result, setComparisonResult])

  function handleSaveScores(newScores: Array<{ personId: string; categoryId: string; rank: number }>) {
    upsertScores(newScores)
    toast.success('Rankings saved!')
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="page-title">Compare</h1>
          <p className="text-secondary text-sm mt-0.5">Select people and assign rankings across categories</p>
        </div>
        <div className="flex items-center gap-2">
          {selectedPersonIds.length > 0 && (
            <button onClick={clearSelection} className="btn-secondary text-xs px-3 py-1.5">Clear</button>
          )}
          <button onClick={() => selectAllPeople(people.map(p => p.id))} className="btn-secondary text-xs px-3 py-1.5">
            Select All
          </button>
        </div>
      </div>

      <div className="grid xl:grid-cols-[280px_1fr] gap-6">
        {/* Left panel */}
        <div className="space-y-4">
          <div className="card space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-primary flex items-center gap-2">
                <Users size={15} /> People
                {selectedPersonIds.length > 0 && <Badge variant="default">{selectedPersonIds.length}</Badge>}
              </h2>
            </div>
            <div className="space-y-1.5">
              {people.map(person => {
                const sel = selectedPersonIds.includes(person.id)
                const initials = person.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
                return (
                  <motion.button key={person.id} whileTap={{ scale: 0.98 }}
                    onClick={() => togglePersonSelection(person.id)}
                    className={cn(
                      'w-full flex items-center gap-3 p-2.5 rounded-xl transition-all text-left border',
                      sel ? 'border-brand-500/40 bg-brand-500/8' : 'border-transparent bg-surface-2 hover:bg-surface-3'
                    )}
                  >
                    {person.avatar
                      ? <Image src={person.avatar} alt={person.name} width={32} height={32} className="w-8 h-8 rounded-lg object-cover flex-shrink-0" unoptimized />
                      : <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-bold flex-shrink-0" style={{ background: person.color }}>{initials}</div>}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-primary truncate">{person.name}</p>
                      {person.tags.length > 0 && <p className="text-[11px] text-muted truncate">{person.tags[0]}</p>}
                    </div>
                    {sel ? <CheckCircle2 size={16} className="text-brand-500 flex-shrink-0" /> : <Circle size={16} className="text-muted flex-shrink-0" />}
                  </motion.button>
                )
              })}
            </div>
          </div>

          {selectedPeople.length >= 2 && (
            <div className="card">
              <h2 className="text-sm font-semibold text-primary mb-3">Rankings Input</h2>
              <ScoreMatrix
                people={selectedPeople}
                categories={activeCats}
                initialScores={scores}
                onSave={handleSaveScores}
              />
            </div>
          )}
        </div>

        {/* Right panel */}
        <div className="space-y-4">
          {result ? (
            <>
              <div className="card">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="section-title">Results</h2>
                  <span className="text-xs text-muted">{result.totalParticipants} participants · {result.categories.length} categories</span>
                </div>
                <div className="flex items-center gap-3 overflow-x-auto pb-2">
                  {result.rankings.map((pr, i) => (
                    <div key={pr.person.id} className="flex-shrink-0 flex flex-col items-center gap-2 p-3 rounded-xl bg-surface-2 min-w-[100px]">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-white ${
                        i === 0 ? 'bg-amber-500' : i === 1 ? 'bg-slate-400' : i === 2 ? 'bg-amber-700' : 'bg-slate-600'
                      }`}>
                        {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`}
                      </div>
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm font-bold" style={{ background: pr.person.color }}>
                        {pr.person.name.slice(0, 2).toUpperCase()}
                      </div>
                      <p className="text-xs font-semibold text-primary text-center">{pr.person.name.split(' ')[0]}</p>
                      <p className="text-lg font-bold" style={{ color: pr.person.color }}>{pr.weightedScore.toFixed(1)}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card">
                <div className="flex items-center gap-1 mb-4 border-b border-default pb-3">
                  {VIEW_TABS.map(({ key, label, icon: Icon }) => (
                    <button key={key} onClick={() => setActiveView(key)}
                      className={cn('flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all',
                        activeView === key ? 'bg-brand-500/10 text-brand-500' : 'text-muted hover:bg-surface-2 hover:text-secondary')}>
                      <Icon size={13} />{label}
                    </button>
                  ))}
                </div>
                <AnimatePresence mode="wait">
                  <motion.div key={activeView} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
                    {activeView === 'radar'   && <RadarChart result={result} filled={settings.radarFilled} height={380} />}
                    {activeView === 'bar'     && <BarChart result={result} height={320} />}
                    {activeView === 'heatmap' && <HeatmapChart result={result} />}
                    {activeView === 'table'   && <RankingTable result={result} />}
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <AIInsights result={result} />
                <ExportPanel result={result} />
              </div>
            </>
          ) : (
            <div className="card flex flex-col items-center justify-center py-20 text-center">
              <div className="w-16 h-16 rounded-2xl bg-brand-500/10 flex items-center justify-center mb-4">
                <GitCompare size={28} className="text-brand-500" />
              </div>
              <h2 className="text-lg font-semibold text-primary">Ready to Compare</h2>
              <p className="text-sm text-secondary mt-2 max-w-xs">Select 2 or more people from the panel to generate insights</p>
              <div className="mt-4 text-xs text-muted">
                {selectedPersonIds.length === 0 ? 'No people selected' : selectedPersonIds.length === 1 ? 'Select one more person' : 'Click Compare to run analysis'}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function RankingTable({ result }: { result: ComparisonResult }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-default text-left">
            {['Rank','Person','Weighted Score','Normalized','Strengths'].map(h => (
              <th key={h} className="pb-3 px-2 text-xs text-muted font-medium">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {result.rankings.map(pr => (
            <tr key={pr.person.id} className="border-b border-default/50 hover:bg-surface-2 transition-colors">
              <td className="py-3 px-2">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white inline-flex ${
                  pr.rank === 1 ? 'bg-amber-500' : pr.rank === 2 ? 'bg-slate-400' : 'bg-slate-600'
                }`}>{pr.rank}</div>
              </td>
              <td className="py-3 px-2">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-xs font-bold" style={{ background: pr.person.color }}>
                    {pr.person.name.slice(0, 2).toUpperCase()}
                  </div>
                  <span className="font-medium text-primary">{pr.person.name}</span>
                </div>
              </td>
              <td className="py-3 px-2 font-semibold text-primary">{pr.weightedScore.toFixed(2)}</td>
              <td className="py-3 px-2">
                <div className="flex items-center gap-2">
                  <div className="w-16 h-1.5 rounded-full bg-surface-3 overflow-hidden">
                    <div className="h-full rounded-full bg-brand-500" style={{ width: `${Math.round(pr.normalizedScore)}%` }} />
                  </div>
                  <span className="text-xs text-muted">{Math.round(pr.normalizedScore)}%</span>
                </div>
              </td>
              <td className="py-3 px-2">
                <div className="flex gap-1 flex-wrap">
                  {pr.strengths.slice(0, 2).map(s => (
                    <span key={s} className="text-[10px] bg-emerald-500/10 text-emerald-600 px-1.5 py-0.5 rounded-full">{s}</span>
                  ))}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

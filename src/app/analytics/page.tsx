'use client'

import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { BarChart3, Radar, TrendingUp, Info } from 'lucide-react'
import { RadarChart } from '@/components/charts/RadarChart'
import { BarChart } from '@/components/charts/BarChart'
import { HeatmapChart } from '@/components/charts/HeatmapChart'
import { AIInsights } from '@/components/ai/AIInsights'
import { ExportPanel } from '@/components/export/ExportPanel'
import { useDataStore } from '@/store/data'
import { computeRankings } from '@/lib/scoring'
import {
  ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell,
} from 'recharts'

export default function AnalyticsPage() {
  const { people, categories, scores } = useDataStore()
  const activeCats = useMemo(() => categories.filter(c => c.active), [categories])

  const result = useMemo(
    () => (people.length >= 2 ? computeRankings(people, activeCats, scores) : null),
    [people, activeCats, scores]
  )

  if (!result || result.rankings.length < 2) {
    return (
      <div className="p-6 flex flex-col items-center justify-center min-h-[60vh] text-center text-muted">
        <BarChart3 size={48} className="mb-4 opacity-20" />
        <h2 className="text-lg font-semibold text-primary">No Analytics Available</h2>
        <p className="text-sm mt-2">Add at least 2 people and assign rankings to see analytics</p>
      </div>
    )
  }

  const scatterData = result.rankings.map(pr => ({
    name: pr.person.name,
    x: Math.round(pr.normalizedScore),
    y: Object.values(pr.categoryScores).filter(cs => cs.rank === 1).length,
    color: pr.person.color,
  }))

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="page-title">Analytics</h1>
        <p className="text-secondary text-sm mt-0.5">
          Deep analysis across {result.totalParticipants} people and {result.categories.length} categories
        </p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {result.rankings.map((pr, i) => (
          <motion.div key={pr.person.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }} className="card">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-bold" style={{ background: pr.person.color }}>
                {pr.person.name.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <p className="text-sm font-semibold text-primary">{pr.person.name.split(' ')[0]}</p>
                <p className="text-[10px] text-muted">Rank #{pr.rank}</p>
              </div>
            </div>
            <div className="space-y-2">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-muted">Score</span>
                  <span className="font-semibold text-primary">{pr.weightedScore.toFixed(2)}</span>
                </div>
                <div className="h-1.5 bg-surface-3 rounded-full overflow-hidden">
                  <div className="h-full rounded-full transition-all" style={{ width: `${pr.normalizedScore}%`, background: pr.person.color }} />
                </div>
              </div>
              <div className="flex gap-1 flex-wrap">
                {pr.strengths.slice(0, 2).map(s => (
                  <span key={s} className="text-[9px] bg-emerald-500/10 text-emerald-600 px-1 py-0.5 rounded-full">{s}</span>
                ))}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <Radar size={15} className="text-brand-500" />
            <h2 className="section-title">Radar Comparison</h2>
          </div>
          <RadarChart result={result} height={350} />
        </div>

        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 size={15} className="text-brand-500" />
            <h2 className="section-title">Weighted Scores</h2>
          </div>
          <BarChart result={result} height={320} />
        </div>

        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp size={15} className="text-brand-500" />
            <h2 className="section-title">Score vs. Category Wins</h2>
          </div>
          <p className="text-xs text-muted mb-3 flex items-center gap-1">
            <Info size={11} /> X = normalized score · Y = categories ranked #1
          </p>
          <ResponsiveContainer width="100%" height={280}>
            <ScatterChart margin={{ top: 10, right: 20, bottom: 20, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="x" name="Score" unit="%" tick={{ fontSize: 11, fill: 'hsl(var(--text-muted))' }} axisLine={false} tickLine={false} label={{ value: 'Normalized Score', position: 'insideBottom', offset: -8, fontSize: 10, fill: 'hsl(var(--text-muted))' }} />
              <YAxis dataKey="y" name="Wins" tick={{ fontSize: 11, fill: 'hsl(var(--text-muted))' }} axisLine={false} tickLine={false} label={{ value: '#1 Wins', angle: -90, position: 'insideLeft', fontSize: 10, fill: 'hsl(var(--text-muted))' }} />
              <Tooltip cursor={{ strokeDasharray: '3 3' }} content={({ active, payload }: any) => {
                if (!active || !payload?.length) return null
                const d = payload[0].payload
                return (
                  <div className="bg-[hsl(var(--surface-2))] border border-default rounded-xl p-3 text-xs shadow-xl">
                    <p className="font-semibold text-primary">{d.name}</p>
                    <p className="text-secondary mt-1">Score: <b>{d.x}%</b></p>
                    <p className="text-secondary">#1 Wins: <b>{d.y}</b></p>
                  </div>
                )
              }} />
              <Scatter data={scatterData} name="People">
                {scatterData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
        </div>

        <div className="card overflow-hidden">
          <h2 className="section-title mb-4">Rankings Heatmap</h2>
          <HeatmapChart result={result} />
        </div>
      </div>

      <div className="card">
        <h2 className="section-title mb-4">Category Weight Impact</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
          {result.categories.sort((a, b) => b.weight - a.weight).map(cat => (
            <div key={cat.id} className="flex items-center gap-3 p-3 rounded-xl bg-surface-2">
              <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: cat.color }} />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-primary truncate">{cat.name}</p>
                <div className="mt-1.5 h-1.5 bg-surface-3 rounded-full overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${(cat.weight / 2) * 100}%`, background: cat.color }} />
                </div>
              </div>
              <span className="text-sm font-bold text-primary flex-shrink-0">×{cat.weight}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <AIInsights result={result} />
        <ExportPanel result={result} />
      </div>
    </div>
  )
}

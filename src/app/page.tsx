'use client'

import { useMemo } from 'react'
import Link from 'next/link'
import { Users, Tag, GitCompare, TrendingUp, ArrowRight, Crown } from 'lucide-react'
import { useDataStore } from '@/store/data'
import { computeRankings } from '@/lib/scoring'

export default function DashboardPage() {
  const { people, categories, scores } = useDataStore()

  const activeCats = useMemo(() => categories.filter(c => c.active), [categories])

  const result = useMemo(
    () => (people.length >= 2 ? computeRankings(people, activeCats, scores) : null),
    [people, activeCats, scores]
  )

  const stats = [
    { label: 'People',      value: people.length,                        icon: Users,      color: '#6366f1', href: '/people'     },
    { label: 'Categories',  value: categories.length,                    icon: Tag,        color: '#8b5cf6', href: '/categories' },
    { label: 'Scores',      value: scores.length,                        icon: TrendingUp, color: '#10b981', href: '/compare'    },
    { label: 'Active Cats', value: activeCats.length,                    icon: GitCompare, color: '#f59e0b', href: '/categories' },
  ]

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-8 animate-fade-in">
      <div>
        <div className="flex items-center gap-2 text-xs text-muted mb-1">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse-slow" />
          Platform Active
        </div>
        <h1 className="page-title">Dashboard</h1>
        <p className="text-secondary text-sm mt-1">Overview of your comparison data and rankings</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon, color, href }) => (
          <Link key={label} href={href} className="stat-card group hover:-translate-y-0.5 transition-transform">
            <div className="flex items-center justify-between">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: `${color}20` }}>
                <Icon size={16} style={{ color }} />
              </div>
              <ArrowRight size={13} className="text-muted group-hover:text-primary transition-colors" />
            </div>
            <div className="mt-2">
              <div className="text-2xl font-bold text-primary">{value}</div>
              <div className="text-xs text-muted mt-0.5">{label}</div>
            </div>
          </Link>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Rankings */}
        <div className="card space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Crown size={16} className="text-amber-500" />
              <h2 className="section-title">Current Rankings</h2>
            </div>
            <Link href="/compare" className="text-xs text-brand-500 hover:underline flex items-center gap-1">
              Compare <ArrowRight size={11} />
            </Link>
          </div>

          {result ? (
            <div className="space-y-2">
              {result.rankings.map((pr, i) => (
                <div key={pr.person.id} className="flex items-center gap-3 p-2.5 rounded-xl bg-surface-2 hover:bg-surface-3 transition-colors">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0 ${
                    i === 0 ? 'bg-amber-500' : i === 1 ? 'bg-slate-400' : i === 2 ? 'bg-amber-700' : 'bg-slate-600'
                  }`}>{i + 1}</div>
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-xs font-bold flex-shrink-0" style={{ background: pr.person.color }}>
                    {pr.person.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-primary truncate">{pr.person.name}</p>
                    <p className="text-xs text-muted">Best: {pr.strengths[0]}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="text-sm font-bold text-primary">{pr.weightedScore.toFixed(1)}</div>
                    <div className="text-[10px] text-muted">{Math.round(pr.normalizedScore)}%</div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-sm text-muted">
              <Users size={28} className="mx-auto mb-2 opacity-30" />
              <p>Add at least 2 people and assign ranks to see rankings</p>
              <Link href="/people" className="btn-primary mt-3 inline-flex text-xs px-3 py-1.5">Add People</Link>
            </div>
          )}
        </div>

        {/* Quick actions + category weights */}
        <div className="space-y-4">
          <div className="card space-y-3">
            <h2 className="section-title">Quick Actions</h2>
            <div className="grid grid-cols-2 gap-2">
              {[
                { label: 'Add Person',      href: '/people',     color: '#6366f1' },
                { label: 'Compare Now',     href: '/compare',    color: '#8b5cf6' },
                { label: 'Edit Categories', href: '/categories', color: '#10b981' },
                { label: 'Analytics',       href: '/analytics',  color: '#f59e0b' },
              ].map(a => (
                <Link key={a.label} href={a.href}
                  className="flex items-center justify-center gap-2 p-3 rounded-xl text-sm font-medium text-white transition-all hover:opacity-90 hover:-translate-y-0.5"
                  style={{ background: a.color }}>
                  {a.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="card space-y-3">
            <h2 className="section-title">Top Weighted Categories</h2>
            <div className="space-y-2">
              {[...activeCats].sort((a, b) => b.weight - a.weight).slice(0, 5).map(cat => (
                <div key={cat.id} className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: cat.color }} />
                  <span className="text-sm text-secondary flex-1 truncate">{cat.name}</span>
                  <div className="flex items-center gap-2">
                    <div className="w-20 h-1.5 rounded-full bg-surface-3 overflow-hidden">
                      <div className="h-full rounded-full transition-all" style={{ width: `${(cat.weight / 2) * 100}%`, background: cat.color }} />
                    </div>
                    <span className="text-xs text-muted w-8 text-right">×{cat.weight}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

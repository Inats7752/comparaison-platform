'use client'

import { motion } from 'framer-motion'
import type { ComparisonResult } from '@/types'
import { cn } from '@/lib/utils'

interface Props { result: ComparisonResult }

function getHeatColor(percentile: number): string {
  if (percentile >= 80) return 'bg-emerald-500/80 text-white'
  if (percentile >= 60) return 'bg-brand-500/70 text-white'
  if (percentile >= 40) return 'bg-amber-500/60 text-white'
  if (percentile >= 20) return 'bg-orange-500/60 text-white'
  return 'bg-red-500/60 text-white'
}

export function HeatmapChart({ result }: Props) {
  const { rankings, categories } = result

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-xs">
        <thead>
          <tr>
            <th className="text-left py-2 px-3 text-muted font-medium sticky left-0 bg-[hsl(var(--surface-1))] min-w-[120px]">
              Category
            </th>
            {rankings.map(pr => (
              <th key={pr.person.id} className="py-2 px-2 text-center font-medium text-secondary min-w-[90px]">
                <div className="flex flex-col items-center gap-1">
                  <div
                    className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white"
                    style={{ background: pr.person.color }}
                  >
                    {pr.person.name.slice(0, 2).toUpperCase()}
                  </div>
                  <span className="truncate max-w-[80px]">{pr.person.name.split(' ')[0]}</span>
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {categories.map((cat, ri) => (
            <motion.tr
              key={cat.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: ri * 0.02 }}
              className="border-t border-default"
            >
              <td className="py-1.5 px-3 text-secondary font-medium sticky left-0 bg-[hsl(var(--surface-1))]">
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full" style={{ background: cat.color }} />
                  <span className="truncate max-w-[100px]">{cat.name}</span>
                  {cat.weight !== 1 && (
                    <span className="text-[10px] text-muted">×{cat.weight}</span>
                  )}
                </div>
              </td>
              {rankings.map(pr => {
                const cs = pr.categoryScores[cat.id]
                const pct = cs?.percentile ?? 0
                return (
                  <td key={pr.person.id} className="py-1 px-2 text-center">
                    <div
                      className={cn(
                        'rounded-md py-1 px-2 font-semibold text-[11px] mx-auto max-w-[70px]',
                        getHeatColor(pct)
                      )}
                      title={`Rank #${cs?.rank ?? '-'} • ${Math.round(pct)}%`}
                    >
                      #{cs?.rank ?? '-'}
                    </div>
                  </td>
                )
              })}
            </motion.tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

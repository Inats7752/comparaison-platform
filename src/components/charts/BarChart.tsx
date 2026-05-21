'use client'

import {
  BarChart as ReBarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Cell, ResponsiveContainer, LabelList,
} from 'recharts'
import type { ComparisonResult } from '@/types'
import { CHART_COLORS } from '@/lib/utils'
import { getBarData } from '@/lib/scoring'

interface Props {
  result: ComparisonResult
  height?: number
  showLabels?: boolean
}

function CustomTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null
  const d = payload[0].payload
  return (
    <div className="bg-[hsl(var(--surface-2))] border border-default rounded-xl p-3 shadow-xl text-xs">
      <p className="font-semibold text-primary mb-1">{d.name}</p>
      <p className="text-secondary">Weighted Score: <span className="text-primary font-semibold">{d.weightedScore}</span></p>
      <p className="text-secondary">Rank: <span className="text-primary font-semibold">#{d.rank}</span></p>
    </div>
  )
}

export function BarChart({ result, height = 320, showLabels = true }: Props) {
  const data = getBarData(result)

  return (
    <ResponsiveContainer width="100%" height={height}>
      <ReBarChart data={data} margin={{ top: 20, right: 20, left: 0, bottom: 5 }} barCategoryGap="30%">
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
        <XAxis
          dataKey="name"
          tick={{ fontSize: 12, fill: 'hsl(var(--text-muted))' }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tick={{ fontSize: 11, fill: 'hsl(var(--text-muted))' }}
          axisLine={false}
          tickLine={false}
          width={40}
        />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: 'hsl(var(--surface-2))', radius: 4 }} />
        <Bar dataKey="weightedScore" radius={[6, 6, 0, 0]} maxBarSize={80}>
          {data.map((entry, i) => (
            <Cell key={entry.name} fill={entry.color || CHART_COLORS[i % CHART_COLORS.length]} />
          ))}
          {showLabels && (
            <LabelList
              dataKey="weightedScore"
              position="top"
              style={{ fontSize: 11, fill: 'hsl(var(--text-secondary))' }}
            />
          )}
        </Bar>
      </ReBarChart>
    </ResponsiveContainer>
  )
}

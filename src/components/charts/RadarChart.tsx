'use client'

import {
  RadarChart as ReRadarChart, Radar, PolarGrid, PolarAngleAxis,
  PolarRadiusAxis, Tooltip, Legend, ResponsiveContainer,
} from 'recharts'
import type { ComparisonResult } from '@/types'
import { CHART_COLORS, hexWithOpacity } from '@/lib/utils'
import { getRadarData } from '@/lib/scoring'

interface Props {
  result: ComparisonResult
  filled?: boolean
  height?: number
}

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-[hsl(var(--surface-2))] border border-default rounded-xl p-3 shadow-xl text-xs">
      <p className="font-semibold text-primary mb-2">{label}</p>
      {payload.map((p: any) => (
        <div key={p.name} className="flex items-center gap-2 py-0.5">
          <div className="w-2 h-2 rounded-full" style={{ background: p.stroke }} />
          <span className="text-secondary">{p.name}:</span>
          <span className="font-medium text-primary">{Math.round(p.value)}%</span>
        </div>
      ))}
    </div>
  )
}

export function RadarChart({ result, filled = true, height = 400 }: Props) {
  const data = getRadarData(result)

  return (
    <ResponsiveContainer width="100%" height={height}>
      <ReRadarChart data={data} margin={{ top: 10, right: 30, left: 30, bottom: 10 }}>
        <PolarGrid stroke="hsl(var(--border))" />
        <PolarAngleAxis
          dataKey="category"
          tick={{ fontSize: 10, fill: 'hsl(var(--text-muted))' }}
          tickLine={false}
        />
        <PolarRadiusAxis
          angle={30}
          domain={[0, 100]}
          tick={{ fontSize: 9, fill: 'hsl(var(--text-muted))' }}
          tickCount={4}
          axisLine={false}
        />
        <Tooltip content={<CustomTooltip />} />
        <Legend
          wrapperStyle={{ paddingTop: 16, fontSize: 12 }}
          iconType="circle"
          iconSize={8}
        />
        {result.rankings.map((pr, i) => {
          const color = pr.person.color || CHART_COLORS[i % CHART_COLORS.length]
          return (
            <Radar
              key={pr.person.id}
              name={pr.person.name}
              dataKey={pr.person.name}
              stroke={color}
              fill={filled ? color : 'transparent'}
              fillOpacity={filled ? 0.12 : 0}
              strokeWidth={2}
              dot={{ fill: color, strokeWidth: 0, r: 3 }}
              activeDot={{ r: 5, strokeWidth: 0 }}
            />
          )
        })}
      </ReRadarChart>
    </ResponsiveContainer>
  )
}

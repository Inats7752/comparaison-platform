'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Brain, Sparkles, TrendingUp, TrendingDown, MessageSquare, ChevronDown, ChevronUp, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { AIInsight, ComparisonResult } from '@/types'
import { useUIStore } from '@/store'
import { analyzeComparison } from '@/lib/ai'
import toast from 'react-hot-toast'

interface Props {
  result: ComparisonResult
}

const TYPE_CONFIG = {
  summary:        { icon: Brain,         color: 'text-brand-500',   bg: 'bg-brand-500/10',   label: 'Summary'        },
  strength:       { icon: TrendingUp,    color: 'text-emerald-500', bg: 'bg-emerald-500/10', label: 'Strength'       },
  weakness:       { icon: TrendingDown,  color: 'text-red-500',     bg: 'bg-red-500/10',     label: 'Weakness'       },
  comparison:     { icon: Sparkles,      color: 'text-amber-500',   bg: 'bg-amber-500/10',   label: 'Analysis'       },
  recommendation: { icon: MessageSquare, color: 'text-sky-500',     bg: 'bg-sky-500/10',     label: 'Insight'        },
}

function InsightCard({ insight }: { insight: AIInsight }) {
  const cfg = TYPE_CONFIG[insight.type]
  const Icon = cfg.icon
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex gap-3 p-3 rounded-xl border border-default bg-[hsl(var(--surface-2))]"
    >
      <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0', cfg.bg)}>
        <Icon size={15} className={cfg.color} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className={cn('text-[10px] font-semibold uppercase tracking-wider', cfg.color)}>{cfg.label}</span>
          {insight.personName && (
            <span className="text-[10px] text-muted bg-surface-3 px-1.5 py-0.5 rounded-full">{insight.personName}</span>
          )}
        </div>
        <p className="text-xs text-secondary leading-relaxed">{insight.content}</p>
      </div>
    </motion.div>
  )
}

export function AIInsights({ result }: Props) {
  const { aiInsights, setAiInsights, isAnalyzing, setIsAnalyzing } = useUIStore()
  const [expanded, setExpanded] = useState(true)

  async function runAnalysis() {
    setIsAnalyzing(true)
    try {
      const { settings } = useUIStore.getState()
      const insights = await analyzeComparison(
        result,
        settings.aiProvider,
        settings.aiApiKey,
        settings.aiModel,
      )
      setAiInsights(insights)
      toast.success('AI analysis complete!')
    } catch {
      toast.error('AI analysis failed. Check your API key in settings.')
    } finally {
      setIsAnalyzing(false)
    }
  }

  return (
    <div className="card space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-brand-500/10 flex items-center justify-center">
            <Brain size={15} className="text-brand-500" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-primary">AI Analysis</h3>
            <p className="text-[11px] text-muted">Powered by AI insights</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {aiInsights.length > 0 && (
            <button
              onClick={() => setExpanded(!expanded)}
              className="p-1.5 rounded-lg hover:bg-surface-2 text-muted transition-colors"
            >
              {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>
          )}
          <button
            onClick={runAnalysis}
            disabled={isAnalyzing}
            className="btn-primary text-xs px-3 py-1.5"
          >
            {isAnalyzing ? (
              <><Loader2 size={13} className="animate-spin" />Analyzing...</>
            ) : (
              <><Sparkles size={13} />{aiInsights.length ? 'Re-analyze' : 'Analyze'}</>
            )}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {expanded && aiInsights.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-2 overflow-hidden"
          >
            {/* Summary first */}
            {aiInsights.filter(i => i.type === 'summary').map((insight, j) => (
              <InsightCard key={j} insight={insight} />
            ))}
            {/* Comparison analysis */}
            {aiInsights.filter(i => i.type === 'comparison').map((insight, j) => (
              <InsightCard key={j} insight={insight} />
            ))}
            {/* Per-person insights */}
            {aiInsights.filter(i => i.type === 'strength' || i.type === 'weakness').map((insight, j) => (
              <InsightCard key={j} insight={insight} />
            ))}
            {/* Recommendations */}
            {aiInsights.filter(i => i.type === 'recommendation').map((insight, j) => (
              <InsightCard key={j} insight={insight} />
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {!aiInsights.length && !isAnalyzing && (
        <div className="text-center py-6 text-sm text-muted">
          <Brain size={24} className="mx-auto mb-2 opacity-30" />
          <p>Click Analyze to generate AI-powered insights</p>
          <p className="text-xs mt-1 opacity-70">Works in demo mode without an API key</p>
        </div>
      )}
    </div>
  )
}

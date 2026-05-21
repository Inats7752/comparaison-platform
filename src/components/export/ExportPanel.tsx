'use client'

import { useState } from 'react'
import { Download, FileJson, FileText, File, Loader2 } from 'lucide-react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import type { ComparisonResult } from '@/types'
import { exportToJSON, exportToCSV, exportToPDF } from '@/lib/export'
import { cn } from '@/lib/utils'

interface Props { result: ComparisonResult }

const FORMATS = [
  { key: 'pdf',  label: 'PDF Report',   icon: File,     desc: 'Full formatted report',    color: 'text-red-500'   },
  { key: 'csv',  label: 'CSV Spreadsheet', icon: FileText, desc: 'Data for Excel/Sheets', color: 'text-emerald-500'},
  { key: 'json', label: 'JSON Data',    icon: FileJson,  desc: 'Raw structured data',      color: 'text-brand-500' },
] as const

type Format = (typeof FORMATS)[number]['key']

export function ExportPanel({ result }: Props) {
  const [loading, setLoading] = useState<Format | null>(null)

  async function handleExport(format: Format) {
    setLoading(format)
    try {
      if (format === 'pdf')  await exportToPDF(result)
      if (format === 'csv')  await exportToCSV(result)
      if (format === 'json') await exportToJSON(result)
      toast.success(`Exported as ${format.toUpperCase()}`)
    } catch (err) {
      toast.error('Export failed')
      console.error(err)
    } finally {
      setLoading(null)
    }
  }

  return (
    <div className="card space-y-3">
      <div className="flex items-center gap-2">
        <div className="w-7 h-7 rounded-lg bg-emerald-500/10 flex items-center justify-center">
          <Download size={15} className="text-emerald-500" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-primary">Export</h3>
          <p className="text-[11px] text-muted">Download comparison data</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2">
        {FORMATS.map(fmt => {
          const Icon = fmt.icon
          const isLoading = loading === fmt.key
          return (
            <motion.button
              key={fmt.key}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              onClick={() => handleExport(fmt.key)}
              disabled={!!loading}
              className={cn(
                'flex items-center gap-3 p-3 rounded-xl border border-default bg-surface-2 hover:bg-surface-3 transition-all text-left',
                isLoading && 'opacity-70'
              )}
            >
              <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center bg-surface-3', fmt.color)}>
                {isLoading ? <Loader2 size={15} className="animate-spin" /> : <Icon size={15} />}
              </div>
              <div>
                <p className="text-sm font-medium text-primary">{fmt.label}</p>
                <p className="text-xs text-muted">{fmt.desc}</p>
              </div>
              <Download size={14} className="ml-auto text-muted" />
            </motion.button>
          )
        })}
      </div>
    </div>
  )
}

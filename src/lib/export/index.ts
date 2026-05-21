'use client'

import type { ComparisonResult, ExportOptions } from '@/types'

export async function exportToJSON(result: ComparisonResult): Promise<void> {
  const json = JSON.stringify(result, null, 2)
  const blob = new Blob([json], { type: 'application/json' })
  downloadBlob(blob, `comparison-${formatDate()}.json`)
}

export async function exportToCSV(result: ComparisonResult): Promise<void> {
  const { rankings, categories } = result

  // Header row
  const headers = ['Rank', 'Name', 'Weighted Score', 'Normalized Score (%)', ...categories.map(c => c.name)]
  const rows = rankings.map(pr => [
    pr.rank,
    pr.person.name,
    pr.weightedScore.toFixed(2),
    Math.round(pr.normalizedScore),
    ...categories.map(cat => pr.categoryScores[cat.id]?.rank ?? '-'),
  ])

  const csv = [headers, ...rows].map(row => row.join(',')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv' })
  downloadBlob(blob, `comparison-${formatDate()}.csv`)
}

export async function exportToPDF(result: ComparisonResult): Promise<void> {
  // Dynamic import to avoid SSR issues
  const [{ default: jsPDF }] = await Promise.all([import('jspdf')])

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
  const { rankings, categories } = result
  const pageW = doc.internal.pageSize.getWidth()
  const margin = 20
  let y = margin

  // Title
  doc.setFontSize(24)
  doc.setTextColor(99, 102, 241)
  doc.text('Comparison Report', margin, y)
  y += 10

  doc.setFontSize(10)
  doc.setTextColor(100, 100, 100)
  doc.text(`Generated: ${new Date(result.generatedAt).toLocaleString()} • ${result.totalParticipants} participants • ${categories.length} categories`, margin, y)
  y += 15

  // Rankings summary
  doc.setFontSize(14)
  doc.setTextColor(30, 30, 50)
  doc.text('Global Rankings', margin, y)
  y += 8

  for (const pr of rankings) {
    doc.setFontSize(11)
    doc.setTextColor(pr.rank === 1 ? 16 : 50, pr.rank === 1 ? 185 : 50, pr.rank === 1 ? 129 : 50)
    doc.text(`${pr.rank}. ${pr.person.name}`, margin, y)
    doc.setTextColor(80, 80, 80)
    doc.setFontSize(9)
    doc.text(`Score: ${pr.weightedScore.toFixed(2)} | Rank: #${pr.rank} | ${Math.round(pr.normalizedScore)}%`, margin + 60, y)
    y += 7
  }

  y += 10
  doc.setFontSize(14)
  doc.setTextColor(30, 30, 50)
  doc.text('Category Breakdown', margin, y)
  y += 8

  for (const cat of categories.slice(0, 10)) {
    doc.setFontSize(9)
    doc.setTextColor(60, 60, 80)
    doc.text(cat.name, margin, y)
    const ranksText = rankings.map(pr => `${pr.person.name}: #${pr.categoryScores[cat.id]?.rank ?? '-'}`).join(' | ')
    doc.setTextColor(100, 100, 100)
    doc.text(ranksText, margin + 50, y)
    y += 6
    if (y > 260) { doc.addPage(); y = margin }
  }

  if (result.insights?.length) {
    y += 10
    doc.setFontSize(14)
    doc.setTextColor(30, 30, 50)
    doc.text('AI Insights', margin, y)
    y += 8

    const summary = result.insights.find(i => i.type === 'summary')
    if (summary) {
      doc.setFontSize(9)
      doc.setTextColor(60, 60, 80)
      const lines = doc.splitTextToSize(summary.content, pageW - margin * 2)
      doc.text(lines, margin, y)
      y += lines.length * 5
    }
  }

  doc.save(`comparison-report-${formatDate()}.pdf`)
}

function formatDate(): string {
  return new Date().toISOString().slice(0, 10)
}

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

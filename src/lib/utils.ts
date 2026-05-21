import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatScore(score: number, decimals = 1): string {
  return score.toFixed(decimals)
}

export function formatPercent(value: number): string {
  return `${Math.round(value)}%`
}

export function getRankLabel(rank: number): string {
  const labels = ['', '1st', '2nd', '3rd']
  return labels[rank] ?? `${rank}th`
}

export function getRankColor(rank: number, total: number): string {
  const ratio = (total - rank) / (total - 1)
  if (ratio >= 0.8) return '#10b981'
  if (ratio >= 0.6) return '#6366f1'
  if (ratio >= 0.4) return '#f59e0b'
  if (ratio >= 0.2) return '#f97316'
  return '#ef4444'
}

export function generatePersonColor(index: number): string {
  const colors = [
    '#6366f1', '#8b5cf6', '#ec4899', '#10b981',
    '#f59e0b', '#3b82f6', '#14b8a6', '#f97316',
    '#84cc16', '#06b6d4', '#a855f7', '#ef4444',
  ]
  return colors[index % colors.length]
}

export const CHART_COLORS = [
  '#6366f1', '#ec4899', '#10b981', '#f59e0b',
  '#3b82f6', '#f97316', '#8b5cf6', '#14b8a6',
  '#84cc16', '#ef4444', '#a855f7', '#06b6d4',
]

export function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  return result
    ? { r: parseInt(result[1], 16), g: parseInt(result[2], 16), b: parseInt(result[3], 16) }
    : null
}

export function hexWithOpacity(hex: string, opacity: number): string {
  const rgb = hexToRgb(hex)
  if (!rgb) return hex
  return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${opacity})`
}

export function slugify(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

export function truncate(text: string, max: number): string {
  return text.length <= max ? text : `${text.slice(0, max - 3)}...`
}

export function parseJsonSafe<T>(json: string, fallback: T): T {
  try { return JSON.parse(json) } catch { return fallback }
}

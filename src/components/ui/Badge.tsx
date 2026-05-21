import { cn } from '@/lib/utils'

interface BadgeProps {
  children: React.ReactNode
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'muted'
  className?: string
}

const variants = {
  default: 'bg-brand-500/10 text-brand-500 border-brand-500/20',
  success: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
  warning: 'bg-amber-500/10 text-amber-600 border-amber-500/20',
  danger:  'bg-red-500/10 text-red-500 border-red-500/20',
  info:    'bg-sky-500/10 text-sky-500 border-sky-500/20',
  muted:   'bg-[hsl(var(--surface-2))] text-secondary border-default',
}

export function Badge({ children, variant = 'default', className }: BadgeProps) {
  return (
    <span className={cn('badge border', variants[variant], className)}>
      {children}
    </span>
  )
}

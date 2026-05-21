'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { useTheme } from 'next-themes'
import {
  LayoutDashboard, Users, GitCompare, Tag, BarChart3,
  Moon, Sun, ChevronLeft, ChevronRight, Sparkles, Settings,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useUIStore } from '@/store'

const NAV = [
  { href: '/',           icon: LayoutDashboard, label: 'Dashboard'   },
  { href: '/people',     icon: Users,           label: 'People'      },
  { href: '/compare',    icon: GitCompare,      label: 'Compare'     },
  { href: '/categories', icon: Tag,             label: 'Categories'  },
  { href: '/analytics',  icon: BarChart3,       label: 'Analytics'   },
]

export function Sidebar() {
  const pathname = usePathname()
  const { theme, setTheme } = useTheme()
  const { sidebarOpen, setSidebarOpen } = useUIStore()

  return (
    <motion.aside
      animate={{ width: sidebarOpen ? 220 : 64 }}
      transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
      className="relative flex flex-col h-full border-r bg-surface-1 border-default flex-shrink-0 overflow-hidden z-20"
    >
      {/* Logo */}
      <div className="flex h-14 items-center px-4 border-b border-default flex-shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-brand-500 flex items-center justify-center flex-shrink-0">
            <Sparkles size={14} className="text-white" />
          </div>
          <AnimatePresence>
            {sidebarOpen && (
              <motion.span
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{ duration: 0.15 }}
                className="font-bold text-sm text-primary whitespace-nowrap"
              >
                CompareIQ
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-2 py-3 space-y-0.5 overflow-y-auto overflow-x-hidden">
        {NAV.map(({ href, icon: Icon, label }) => {
          const active = pathname === href || (href !== '/' && pathname.startsWith(href))
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'group flex items-center gap-3 rounded-lg px-2.5 py-2.5 text-sm font-medium transition-all duration-150',
                active
                  ? 'bg-brand-500/10 text-brand-500'
                  : 'text-secondary hover:bg-surface-2 hover:text-primary'
              )}
            >
              <Icon size={18} className="flex-shrink-0" />
              <AnimatePresence>
                {sidebarOpen && (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.1 }}
                    className="whitespace-nowrap overflow-hidden"
                  >
                    {label}
                  </motion.span>
                )}
              </AnimatePresence>
              {active && (
                <motion.div
                  layoutId="nav-indicator"
                  className="ml-auto w-1 h-4 rounded-full bg-brand-500 flex-shrink-0"
                />
              )}
            </Link>
          )
        })}
      </nav>

      {/* Bottom actions */}
      <div className="px-2 py-3 space-y-0.5 border-t border-default">
        <button
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="btn-ghost w-full justify-start gap-3 px-2.5 py-2.5 rounded-lg text-sm"
        >
          {theme === 'dark'
            ? <Sun size={18} className="flex-shrink-0" />
            : <Moon size={18} className="flex-shrink-0" />}
          <AnimatePresence>
            {sidebarOpen && (
              <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
              </motion.span>
            )}
          </AnimatePresence>
        </button>

        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="btn-ghost w-full justify-start gap-3 px-2.5 py-2.5 rounded-lg text-sm"
        >
          {sidebarOpen
            ? <ChevronLeft size={18} className="flex-shrink-0" />
            : <ChevronRight size={18} className="flex-shrink-0" />}
          <AnimatePresence>
            {sidebarOpen && (
              <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                Collapse
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </div>
    </motion.aside>
  )
}

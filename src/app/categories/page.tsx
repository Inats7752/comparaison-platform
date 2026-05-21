'use client'

import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Search, Edit2, Trash2, Tag, Power, GripVertical, RotateCcw } from 'lucide-react'
import toast from 'react-hot-toast'
import { Modal } from '@/components/ui/Modal'
import { Input, Textarea } from '@/components/ui/Input'
import { Badge } from '@/components/ui/Badge'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useDataStore } from '@/store/data'
import type { Category } from '@/types'
import { cn } from '@/lib/utils'

const schema = z.object({
  name: z.string().min(1, 'Required').max(100),
  description: z.string().max(300).optional(),
  weight: z.coerce.number().min(0.1).max(10).default(1.0),
  color: z.string().default('#6366f1'),
  icon: z.string().default('Star'),
  type: z.enum(['ranking', 'slider', 'numeric', 'drag']).default('ranking'),
  active: z.boolean().default(true),
})
type FormData = z.infer<typeof schema>

const COLOR_PRESETS = [
  '#6366f1','#8b5cf6','#ec4899','#10b981','#f59e0b','#3b82f6',
  '#ef4444','#14b8a6','#84cc16','#f97316','#a855f7','#06b6d4',
]

function CategoryForm({ cat, onSubmit, onCancel }: { cat?: Category; onSubmit: (d: FormData) => void; onCancel: () => void }) {
  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: cat?.name ?? '', description: cat?.description ?? '',
      weight: cat?.weight ?? 1.0, color: cat?.color ?? '#6366f1',
      icon: cat?.icon ?? 'Star', type: (cat?.type as any) ?? 'ranking',
      active: cat?.active ?? true,
    },
  })
  const color = watch('color')

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input label="Name *" placeholder="Category name" error={errors.name?.message} {...register('name')} />
      <Textarea label="Description" placeholder="What does this category measure?" {...register('description')} />
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <label className="label">Weight</label>
          <input type="number" step="0.1" min="0.1" max="10" className="input" {...register('weight')} />
          <p className="text-[11px] text-muted">Higher = more impact</p>
        </div>
        <div className="space-y-1.5">
          <label className="label">Type</label>
          <select className="input" {...register('type')}>
            <option value="ranking">Ranking</option>
            <option value="slider">Slider</option>
            <option value="numeric">Numeric</option>
            <option value="drag">Drag & Drop</option>
          </select>
        </div>
      </div>
      <div className="space-y-1.5">
        <label className="label">Color</label>
        <div className="flex items-center gap-2 flex-wrap">
          {COLOR_PRESETS.map(c => (
            <button key={c} type="button" onClick={() => setValue('color', c)}
              className="w-5 h-5 rounded-full transition-all hover:scale-110"
              style={{ background: c, boxShadow: color === c ? `0 0 0 2px white, 0 0 0 3px ${c}` : 'none' }} />
          ))}
          <input type="color" value={color} onChange={e => setValue('color', e.target.value)} className="w-7 h-7 rounded-lg cursor-pointer border-0 bg-transparent" />
        </div>
      </div>
      <div className="flex gap-3 pt-2">
        <button type="button" onClick={onCancel} className="btn-secondary flex-1">Cancel</button>
        <button type="submit" className="btn-primary flex-1">{cat ? 'Update' : 'Create'}</button>
      </div>
    </form>
  )
}

export default function CategoriesPage() {
  const { categories, addCategory, updateCategory, deleteCategory, resetToDefaults } = useDataStore()
  const [search, setSearch]     = useState('')
  const [modalOpen, setModal]   = useState(false)
  const [editCat, setEditCat]   = useState<Category | undefined>()

  const filtered = useMemo(
    () => categories.filter(c => c.name.toLowerCase().includes(search.toLowerCase())),
    [categories, search]
  )
  const active   = filtered.filter(c => c.active)
  const inactive = filtered.filter(c => !c.active)

  function handleSubmit(data: FormData) {
    if (editCat) {
      updateCategory(editCat.id, data)
      toast.success('Category updated!')
    } else {
      addCategory({ ...data, order: categories.length })
      toast.success('Category created!')
    }
    setModal(false)
    setEditCat(undefined)
  }

  function toggleActive(cat: Category) {
    updateCategory(cat.id, { active: !cat.active })
    toast.success(`${cat.name} ${!cat.active ? 'enabled' : 'disabled'}`)
  }

  function handleDelete(cat: Category) {
    if (!confirm(`Delete "${cat.name}"? All scores for this category will be lost.`)) return
    deleteCategory(cat.id)
    toast.success('Category deleted')
  }

  function handleReset() {
    if (!confirm('Reset all data to defaults? This will erase all changes.')) return
    resetToDefaults()
    toast.success('Data reset to defaults')
  }

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Categories</h1>
          <p className="text-secondary text-sm mt-0.5">{active.length} active · {inactive.length} inactive</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={handleReset} className="btn-secondary text-xs px-3 py-1.5" title="Reset all data to defaults">
            <RotateCcw size={13} /> Reset
          </button>
          <button onClick={() => { setEditCat(undefined); setModal(true) }} className="btn-primary">
            <Plus size={16} /> New Category
          </button>
        </div>
      </div>

      <div className="relative max-w-sm">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search categories…" className="input pl-8" />
      </div>

      <div className="space-y-6">
        {[{ label: 'Active', items: active }, { label: 'Inactive', items: inactive }].map(({ label, items }) =>
          items.length > 0 && (
            <div key={label} className="space-y-2">
              <h2 className="text-xs font-semibold text-muted uppercase tracking-wider">{label} ({items.length})</h2>
              <AnimatePresence>
                {items.map(cat => (
                  <motion.div key={cat.id} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                    className={cn('card flex items-center gap-4 group', !cat.active && 'opacity-50')}>
                    <GripVertical size={14} className="text-muted flex-shrink-0 cursor-grab" />
                    <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: cat.color }} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm text-primary">{cat.name}</span>
                        <Badge variant={cat.active ? 'success' : 'muted'} className="text-[10px]">{cat.type}</Badge>
                      </div>
                      {cat.description && <p className="text-xs text-muted mt-0.5 truncate">{cat.description}</p>}
                    </div>
                    <div className="flex-shrink-0 text-center">
                      <div className="text-lg font-bold text-primary">×{cat.weight}</div>
                      <div className="text-[10px] text-muted">weight</div>
                    </div>
                    <div className="flex items-center gap-1.5 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => toggleActive(cat)} title={cat.active ? 'Disable' : 'Enable'}
                        className={cn('p-1.5 rounded-lg transition-all', cat.active ? 'bg-amber-500/10 text-amber-500 hover:bg-amber-500/20' : 'bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20')}>
                        <Power size={13} />
                      </button>
                      <button onClick={() => { setEditCat(cat); setModal(true) }}
                        className="p-1.5 rounded-lg bg-surface-2 hover:bg-surface-3 text-muted hover:text-primary transition-all">
                        <Edit2 size={13} />
                      </button>
                      <button onClick={() => handleDelete(cat)}
                        className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-500 transition-all">
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )
        )}

        {filtered.length === 0 && (
          <div className="text-center py-16 text-muted">
            <Tag size={32} className="mx-auto mb-3 opacity-30" />
            <p className="font-medium text-primary">No categories found</p>
            <button onClick={() => setModal(true)} className="btn-primary mt-4 inline-flex"><Plus size={15} /> New Category</button>
          </div>
        )}
      </div>

      <Modal open={modalOpen} onClose={() => { setModal(false); setEditCat(undefined) }} title={editCat ? 'Edit Category' : 'New Category'}>
        <CategoryForm cat={editCat} onSubmit={handleSubmit} onCancel={() => { setModal(false); setEditCat(undefined) }} />
      </Modal>
    </div>
  )
}

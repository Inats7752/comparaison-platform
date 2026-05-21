'use client'

import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { X } from 'lucide-react'
import { Input, Textarea } from '@/components/ui/Input'
import type { Person } from '@/types'

const schema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  description: z.string().max(500).optional(),
  avatar: z.string().optional(),
  tags: z.string().optional(),
  notes: z.string().max(1000).optional(),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).default('#6366f1'),
})

type FormData = z.infer<typeof schema>

interface Props {
  person?: Person
  onSubmit: (data: Partial<Person>) => Promise<void>
  onCancel: () => void
}

const COLOR_PRESETS = [
  '#6366f1', '#8b5cf6', '#ec4899', '#10b981',
  '#f59e0b', '#3b82f6', '#ef4444', '#14b8a6',
]

export function PersonForm({ person, onSubmit, onCancel }: Props) {
  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: person?.name ?? '',
      description: person?.description ?? '',
      avatar: person?.avatar ?? '',
      tags: person?.tags?.join(', ') ?? '',
      notes: person?.notes ?? '',
      color: person?.color ?? '#6366f1',
    },
  })

  const color = watch('color')

  async function handleFormSubmit(data: FormData) {
    await onSubmit({
      ...data,
      tags: data.tags ? data.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
      avatar: data.avatar || undefined,
      description: data.description || undefined,
      notes: data.notes || undefined,
    })
  }

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
      <Input
        label="Name *"
        placeholder="Enter name"
        error={errors.name?.message}
        {...register('name')}
      />

      <Textarea
        label="Description"
        placeholder="Brief description..."
        {...register('description')}
      />

      <Input
        label="Avatar URL"
        placeholder="https://..."
        hint="Leave empty for auto-generated avatar"
        {...register('avatar')}
      />

      <Input
        label="Tags"
        placeholder="Creative, Leader, Analytical (comma separated)"
        {...register('tags')}
      />

      <div className="space-y-1.5">
        <label className="label">Color</label>
        <div className="flex items-center gap-3">
          <div className="flex gap-2 flex-wrap">
            {COLOR_PRESETS.map(c => (
              <button
                key={c}
                type="button"
                onClick={() => setValue('color', c)}
                className="w-6 h-6 rounded-full transition-all hover:scale-110"
                style={{
                  background: c,
                  boxShadow: color === c ? `0 0 0 2px white, 0 0 0 4px ${c}` : 'none',
                }}
              />
            ))}
          </div>
          <input
            type="color"
            value={color}
            onChange={e => setValue('color', e.target.value)}
            className="w-8 h-8 rounded-lg cursor-pointer border-0 bg-transparent"
          />
        </div>
      </div>

      <Textarea
        label="Notes"
        placeholder="Private notes..."
        {...register('notes')}
      />

      <div className="flex gap-3 pt-2">
        <button type="button" onClick={onCancel} className="btn-secondary flex-1">
          Cancel
        </button>
        <button type="submit" disabled={isSubmitting} className="btn-primary flex-1">
          {isSubmitting ? 'Saving...' : person ? 'Update Person' : 'Add Person'}
        </button>
      </div>
    </form>
  )
}

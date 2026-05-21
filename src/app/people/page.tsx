'use client'

import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Search, Grid3X3, List, Users } from 'lucide-react'
import toast from 'react-hot-toast'
import { PersonCard } from '@/components/people/PersonCard'
import { PersonForm } from '@/components/people/PersonForm'
import { ProfileSheet } from '@/components/people/ProfileSheet'
import { Modal } from '@/components/ui/Modal'
import { useDataStore } from '@/store/data'
import type { Person } from '@/types'
import { cn } from '@/lib/utils'

export default function PeoplePage() {
  const { people, addPerson, updatePerson, deletePerson } = useDataStore()
  const [search, setSearch]           = useState('')
  const [view, setView]               = useState<'grid' | 'list'>('grid')
  const [modalOpen, setModalOpen]     = useState(false)
  const [editPerson, setEditPerson]   = useState<Person | undefined>()
  const [profilePerson, setProfile]   = useState<Person | null>(null)

  const filtered = useMemo(
    () => people.filter(p =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.tags.some(t => t.toLowerCase().includes(search.toLowerCase()))
    ),
    [people, search]
  )

  async function handleSubmit(data: Partial<Person>) {
    if (editPerson) {
      updatePerson(editPerson.id, data)
      toast.success('Person updated!')
    } else {
      addPerson({
        name: data.name!,
        description: data.description,
        avatar: data.avatar,
        tags: data.tags ?? [],
        notes: data.notes,
        attributes: data.attributes ?? {},
        color: data.color ?? '#6366f1',
      })
      toast.success('Person added!')
    }
    setModalOpen(false)
    setEditPerson(undefined)
  }

  function handleDelete(person: Person) {
    if (!confirm(`Delete ${person.name}? This cannot be undone.`)) return
    deletePerson(person.id)
    toast.success('Person deleted')
    if (profilePerson?.id === person.id) setProfile(null)
  }

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">People</h1>
          <p className="text-secondary text-sm mt-0.5">{people.length} people · hover for actions · click for profile</p>
        </div>
        <button onClick={() => { setEditPerson(undefined); setModalOpen(true) }} className="btn-primary">
          <Plus size={16} /> Add Person
        </button>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search people or tags…" className="input pl-8" />
        </div>
        <div className="flex items-center gap-1 p-1 rounded-lg bg-surface-2 border border-default">
          {(['grid', 'list'] as const).map(v => (
            <button key={v} onClick={() => setView(v)}
              className={cn('p-1.5 rounded-md transition-all', view === v ? 'bg-surface-3 text-primary' : 'text-muted hover:text-secondary')}>
              {v === 'grid' ? <Grid3X3 size={15} /> : <List size={15} />}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-20 text-muted">
          <Users size={36} className="mx-auto mb-3 opacity-30" />
          <p className="font-medium text-primary">No people found</p>
          <p className="text-sm mt-1">{search ? 'Try a different search' : 'Add your first person to get started'}</p>
          {!search && (
            <button onClick={() => setModalOpen(true)} className="btn-primary mt-4 inline-flex">
              <Plus size={15} /> Add Person
            </button>
          )}
        </div>
      ) : (
        <motion.div
          layout
          className={cn('gap-4', view === 'grid'
            ? 'grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4'
            : 'flex flex-col'
          )}
        >
          <AnimatePresence>
            {filtered.map(person => (
              <PersonCard
                key={person.id}
                person={person}
                onView={() => setProfile(person)}
                onEdit={() => { setEditPerson(person); setModalOpen(true) }}
                onDelete={() => handleDelete(person)}
                showActions
              />
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      {/* Add/Edit modal */}
      <Modal
        open={modalOpen}
        onClose={() => { setModalOpen(false); setEditPerson(undefined) }}
        title={editPerson ? 'Edit Person' : 'Add Person'}
        description={editPerson ? 'Update person details' : 'Add a new person to compare'}
      >
        <PersonForm
          person={editPerson}
          onSubmit={handleSubmit}
          onCancel={() => { setModalOpen(false); setEditPerson(undefined) }}
        />
      </Modal>

      {/* Profile sheet */}
      <AnimatePresence>
        {profilePerson && (
          <ProfileSheet
            person={people.find(p => p.id === profilePerson.id) ?? profilePerson}
            onClose={() => setProfile(null)}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

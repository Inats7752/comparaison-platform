import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { nanoid } from 'nanoid'
import type { Person, Category, Score } from '@/types'

// ─── Stable seed IDs ───────────────────────────────────────────────────────
const P = { alex: 'sp-alex', jordan: 'sp-jordan', sam: 'sp-sam', morgan: 'sp-morgan' }
const C = {
  personality: 'sc-personality', appearance: 'sc-appearance', face: 'sc-face',
  feeling: 'sc-feeling', intelligence: 'sc-intelligence', cardio: 'sc-cardio',
  humor: 'sc-humor', communication: 'sc-communication', presence: 'sc-presence',
  confidence: 'sc-confidence', compatibility: 'sc-compatibility', discipline: 'sc-discipline',
  style: 'sc-style', ambition: 'sc-ambition', creativity: 'sc-creativity',
  stability: 'sc-stability', leadership: 'sc-leadership', social: 'sc-social',
  knowledge: 'sc-knowledge', charisma: 'sc-charisma',
}

const NOW = new Date().toISOString()

const DEFAULT_CATEGORIES: Category[] = [
  { id: C.personality,    name: 'Personality',         icon: 'Heart',         color: '#ec4899', weight: 1.5, type: 'ranking', order: 0,  active: true, createdAt: NOW, updatedAt: NOW },
  { id: C.appearance,     name: 'Physical Appearance', icon: 'Eye',           color: '#f97316', weight: 1.0, type: 'ranking', order: 1,  active: true, createdAt: NOW, updatedAt: NOW },
  { id: C.face,           name: 'Face',                icon: 'Smile',         color: '#eab308', weight: 1.0, type: 'ranking', order: 2,  active: true, createdAt: NOW, updatedAt: NOW },
  { id: C.feeling,        name: 'Feeling / Chemistry', icon: 'Zap',           color: '#8b5cf6', weight: 2.0, type: 'ranking', order: 3,  active: true, createdAt: NOW, updatedAt: NOW },
  { id: C.intelligence,   name: 'Intelligence',        icon: 'Brain',         color: '#06b6d4', weight: 1.5, type: 'ranking', order: 4,  active: true, createdAt: NOW, updatedAt: NOW },
  { id: C.cardio,         name: 'Cardio / Fitness',    icon: 'Activity',      color: '#10b981', weight: 1.0, type: 'ranking', order: 5,  active: true, createdAt: NOW, updatedAt: NOW },
  { id: C.humor,          name: 'Humor',               icon: 'Laugh',         color: '#f59e0b', weight: 1.2, type: 'ranking', order: 6,  active: true, createdAt: NOW, updatedAt: NOW },
  { id: C.communication,  name: 'Communication',       icon: 'MessageCircle', color: '#3b82f6', weight: 1.3, type: 'ranking', order: 7,  active: true, createdAt: NOW, updatedAt: NOW },
  { id: C.presence,       name: 'Presence',            icon: 'Sun',           color: '#6366f1', weight: 1.2, type: 'ranking', order: 8,  active: true, createdAt: NOW, updatedAt: NOW },
  { id: C.confidence,     name: 'Confidence',          icon: 'TrendingUp',    color: '#ef4444', weight: 1.3, type: 'ranking', order: 9,  active: true, createdAt: NOW, updatedAt: NOW },
  { id: C.compatibility,  name: 'Compatibility',       icon: 'Users',         color: '#84cc16', weight: 1.8, type: 'ranking', order: 10, active: true, createdAt: NOW, updatedAt: NOW },
  { id: C.discipline,     name: 'Discipline',          icon: 'Target',        color: '#14b8a6', weight: 1.2, type: 'ranking', order: 11, active: true, createdAt: NOW, updatedAt: NOW },
  { id: C.style,          name: 'Style',               icon: 'Sparkles',      color: '#f472b6', weight: 0.8, type: 'ranking', order: 12, active: true, createdAt: NOW, updatedAt: NOW },
  { id: C.ambition,       name: 'Ambition',            icon: 'Rocket',        color: '#a855f7', weight: 1.4, type: 'ranking', order: 13, active: true, createdAt: NOW, updatedAt: NOW },
  { id: C.creativity,     name: 'Creativity',          icon: 'Palette',       color: '#fb923c', weight: 1.0, type: 'ranking', order: 14, active: true, createdAt: NOW, updatedAt: NOW },
  { id: C.stability,      name: 'Emotional Stability', icon: 'Shield',        color: '#0ea5e9', weight: 1.5, type: 'ranking', order: 15, active: true, createdAt: NOW, updatedAt: NOW },
  { id: C.leadership,     name: 'Leadership',          icon: 'Crown',         color: '#d97706', weight: 1.1, type: 'ranking', order: 16, active: true, createdAt: NOW, updatedAt: NOW },
  { id: C.social,         name: 'Social Energy',       icon: 'Globe',         color: '#22c55e', weight: 1.0, type: 'ranking', order: 17, active: true, createdAt: NOW, updatedAt: NOW },
  { id: C.knowledge,      name: 'General Knowledge',   icon: 'BookOpen',      color: '#64748b', weight: 1.0, type: 'ranking', order: 18, active: true, createdAt: NOW, updatedAt: NOW },
  { id: C.charisma,       name: 'Charisma',            icon: 'Star',          color: '#f59e0b', weight: 1.6, type: 'ranking', order: 19, active: true, createdAt: NOW, updatedAt: NOW },
]

const DEFAULT_PEOPLE: Person[] = [
  {
    id: P.alex, name: 'Alex Chen', color: '#6366f1',
    description: 'Software engineer with a passion for design and innovation. Creative problem solver with high emotional intelligence.',
    avatar: 'https://api.dicebear.com/8.x/avataaars/svg?seed=Alex&backgroundColor=b6e3f4',
    tags: ['Engineer', 'Creative', 'Analytical'],
    notes: 'First met at the design conference. Remarkable memory for details.',
    attributes: { age: 28, location: 'San Francisco', mbti: 'INTJ' },
    createdAt: NOW, updatedAt: NOW,
  },
  {
    id: P.jordan, name: 'Jordan Rivers', color: '#8b5cf6',
    description: 'Marketing director with exceptional interpersonal skills. Natural leader who excels at building relationships.',
    avatar: 'https://api.dicebear.com/8.x/avataaars/svg?seed=Jordan&backgroundColor=d1d4f9',
    tags: ['Leader', 'Social', 'Strategic'],
    notes: 'Incredibly charismatic. Can light up any room effortlessly.',
    attributes: { age: 31, location: 'New York', mbti: 'ENFJ' },
    createdAt: NOW, updatedAt: NOW,
  },
  {
    id: P.sam, name: 'Sam Taylor', color: '#10b981',
    description: 'Athlete and entrepreneur building a fitness startup. High discipline and boundless energy.',
    avatar: 'https://api.dicebear.com/8.x/avataaars/svg?seed=Sam&backgroundColor=c0aede',
    tags: ['Athlete', 'Entrepreneur', 'Disciplined'],
    notes: 'Wakes up at 5am every day. Remarkable focus and drive.',
    attributes: { age: 26, location: 'Austin', mbti: 'ESTP' },
    createdAt: NOW, updatedAt: NOW,
  },
  {
    id: P.morgan, name: 'Morgan Lee', color: '#ec4899',
    description: 'Artist and philosopher with deep emotional intelligence. Thinks deeply about everything.',
    avatar: 'https://api.dicebear.com/8.x/avataaars/svg?seed=Morgan&backgroundColor=ffdfbf',
    tags: ['Artist', 'Empath', 'Deep Thinker'],
    notes: 'Has a unique way of seeing beauty in everything. Truly inspiring.',
    attributes: { age: 29, location: 'Portland', mbti: 'INFP' },
    createdAt: NOW, updatedAt: NOW,
  },
]

// [categoryId]: [alex_rank, jordan_rank, sam_rank, morgan_rank]
const RANK_MATRIX: Record<string, number[]> = {
  [C.personality]:   [2, 3, 4, 1], [C.appearance]:  [3, 2, 1, 4],
  [C.face]:          [3, 2, 1, 4], [C.feeling]:     [1, 3, 4, 2],
  [C.intelligence]:  [1, 3, 4, 2], [C.cardio]:      [4, 3, 1, 2],
  [C.humor]:         [2, 1, 3, 4], [C.communication]:[3, 1, 4, 2],
  [C.presence]:      [4, 1, 2, 3], [C.confidence]:  [3, 1, 2, 4],
  [C.compatibility]: [1, 2, 4, 3], [C.discipline]:  [2, 4, 1, 3],
  [C.style]:         [2, 1, 4, 3], [C.ambition]:    [1, 2, 3, 4],
  [C.creativity]:    [1, 4, 3, 2], [C.stability]:   [2, 4, 3, 1],
  [C.leadership]:    [3, 1, 2, 4], [C.social]:      [4, 1, 2, 3],
  [C.knowledge]:     [1, 3, 4, 2], [C.charisma]:    [3, 1, 2, 4],
}

const PEOPLE_ORDER = [P.alex, P.jordan, P.sam, P.morgan]

function buildDefaultScores(): Score[] {
  const scores: Score[] = []
  for (const [catId, ranks] of Object.entries(RANK_MATRIX)) {
    PEOPLE_ORDER.forEach((personId, i) => {
      scores.push({
        id: `ss-${personId}-${catId}`,
        personId,
        categoryId: catId,
        rank: ranks[i],
        value: (4 - ranks[i]) * 20 + 10,
        createdAt: NOW,
        updatedAt: NOW,
      })
    })
  }
  return scores
}

// ─── Store ──────────────────────────────────────────────────────────────────
interface DataState {
  people: Person[]
  categories: Category[]
  scores: Score[]

  // People
  addPerson(data: Omit<Person, 'id' | 'createdAt' | 'updatedAt' | 'scores'>): Person
  updatePerson(id: string, data: Partial<Omit<Person, 'id' | 'createdAt' | 'scores'>>): void
  deletePerson(id: string): void

  // Categories
  addCategory(data: Omit<Category, 'id' | 'createdAt' | 'updatedAt' | 'scores'>): Category
  updateCategory(id: string, data: Partial<Omit<Category, 'id' | 'createdAt' | 'scores'>>): void
  deleteCategory(id: string): void

  // Scores
  upsertScore(personId: string, categoryId: string, rank: number, value?: number, notes?: string): void
  upsertScores(entries: Array<{ personId: string; categoryId: string; rank: number; value?: number }>): void

  // Utils
  resetToDefaults(): void
}

export const useDataStore = create<DataState>()(
  persist(
    (set, get) => ({
      people:     DEFAULT_PEOPLE,
      categories: DEFAULT_CATEGORIES,
      scores:     buildDefaultScores(),

      addPerson(data) {
        const now = new Date().toISOString()
        const person: Person = { ...data, id: nanoid(), createdAt: now, updatedAt: now }
        set(s => ({ people: [...s.people, person] }))
        return person
      },

      updatePerson(id, data) {
        set(s => ({
          people: s.people.map(p =>
            p.id === id ? { ...p, ...data, updatedAt: new Date().toISOString() } : p
          ),
        }))
      },

      deletePerson(id) {
        set(s => ({
          people: s.people.filter(p => p.id !== id),
          scores: s.scores.filter(s => s.personId !== id),
        }))
      },

      addCategory(data) {
        const now = new Date().toISOString()
        const cat: Category = { ...data, id: nanoid(), createdAt: now, updatedAt: now }
        set(s => ({ categories: [...s.categories, cat] }))
        return cat
      },

      updateCategory(id, data) {
        set(s => ({
          categories: s.categories.map(c =>
            c.id === id ? { ...c, ...data, updatedAt: new Date().toISOString() } : c
          ),
        }))
      },

      deleteCategory(id) {
        set(s => ({
          categories: s.categories.filter(c => c.id !== id),
          scores: s.scores.filter(s => s.categoryId !== id),
        }))
      },

      upsertScore(personId, categoryId, rank, value, notes) {
        const now = new Date().toISOString()
        set(s => {
          const existing = s.scores.findIndex(x => x.personId === personId && x.categoryId === categoryId)
          if (existing >= 0) {
            const updated = [...s.scores]
            updated[existing] = { ...updated[existing], rank, value: value ?? updated[existing].value, notes: notes ?? updated[existing].notes, updatedAt: now }
            return { scores: updated }
          }
          return { scores: [...s.scores, { id: nanoid(), personId, categoryId, rank, value, notes, createdAt: now, updatedAt: now }] }
        })
      },

      upsertScores(entries) {
        const now = new Date().toISOString()
        set(s => {
          let scores = [...s.scores]
          for (const e of entries) {
            const idx = scores.findIndex(x => x.personId === e.personId && x.categoryId === e.categoryId)
            if (idx >= 0) {
              scores[idx] = { ...scores[idx], rank: e.rank, value: e.value ?? scores[idx].value, updatedAt: now }
            } else {
              scores.push({ id: nanoid(), personId: e.personId, categoryId: e.categoryId, rank: e.rank, value: e.value, createdAt: now, updatedAt: now })
            }
          }
          return { scores }
        })
      },

      resetToDefaults() {
        set({ people: DEFAULT_PEOPLE, categories: DEFAULT_CATEGORIES, scores: buildDefaultScores() })
      },
    }),
    {
      name: 'compareiq-data',
      version: 1,
    }
  )
)

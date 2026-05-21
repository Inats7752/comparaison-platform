export interface Person {
  id: string
  name: string
  description?: string | null
  avatar?: string | null
  tags: string[]
  notes?: string | null
  attributes: Record<string, unknown>
  color: string
  scores?: Score[]
  createdAt: string
  updatedAt: string
}

export interface Category {
  id: string
  name: string
  description?: string | null
  weight: number
  color: string
  icon: string
  type: EvaluationType
  order: number
  active: boolean
  scores?: Score[]
  createdAt: string
  updatedAt: string
}

export type EvaluationType = 'ranking' | 'slider' | 'numeric' | 'drag'

export interface Score {
  id: string
  personId: string
  categoryId: string
  rank?: number | null
  value?: number | null
  notes?: string | null
  person?: Person
  category?: Category
  createdAt: string
  updatedAt: string
}

export interface PersonScore {
  personId: string
  personName: string
  categoryId: string
  categoryName: string
  rank: number
  points: number
  weightedPoints: number
  value?: number | null
}

export interface PersonRanking {
  person: Person
  totalPoints: number
  weightedScore: number
  normalizedScore: number
  rank: number
  categoryScores: Record<string, CategoryScore>
  strengths: string[]
  weaknesses: string[]
}

export interface CategoryScore {
  categoryId: string
  categoryName: string
  rank: number
  points: number
  weightedPoints: number
  maxPoints: number
  percentile: number
}

export interface ComparisonResult {
  rankings: PersonRanking[]
  categories: Category[]
  totalParticipants: number
  generatedAt: string
  insights?: AIInsight[]
}

export interface AIInsight {
  type: 'summary' | 'strength' | 'weakness' | 'comparison' | 'recommendation'
  personId?: string
  personName?: string
  content: string
  confidence: number
}

export interface Snapshot {
  id: string
  name: string
  data: ComparisonResult
  createdAt: string
}

export interface ExportOptions {
  format: 'pdf' | 'csv' | 'json'
  includeCharts: boolean
  includeAI: boolean
  personIds?: string[]
  categoryIds?: string[]
}

export type ThemeMode = 'dark' | 'light' | 'system'
export type AIProviderName = 'demo' | 'openai' | 'claude'

export interface AppSettings {
  theme: ThemeMode
  defaultWeight: number
  showWeightedScores: boolean
  radarFilled: boolean
  animationsEnabled: boolean
  aiProvider: AIProviderName
  aiApiKey: string
  aiModel: string
}

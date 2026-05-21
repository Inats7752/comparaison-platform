import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { ComparisonResult, AIInsight, AppSettings } from '@/types'

interface UIState {
  selectedPersonIds: string[]
  comparisonResult: ComparisonResult | null
  aiInsights: AIInsight[]
  isAnalyzing: boolean
  activeView: 'radar' | 'bar' | 'heatmap' | 'table'
  sidebarOpen: boolean
  settings: AppSettings

  setSelectedPersonIds: (ids: string[]) => void
  togglePersonSelection: (id: string) => void
  selectAllPeople: (ids: string[]) => void
  clearSelection: () => void
  setComparisonResult: (result: ComparisonResult | null) => void
  setAiInsights: (insights: AIInsight[]) => void
  setIsAnalyzing: (v: boolean) => void
  setActiveView: (view: UIState['activeView']) => void
  setSidebarOpen: (v: boolean) => void
  updateSettings: (s: Partial<AppSettings>) => void
}

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'dark',
  defaultWeight: 1.0,
  showWeightedScores: true,
  radarFilled: true,
  animationsEnabled: true,
  aiProvider: 'demo',
  aiApiKey: '',
  aiModel: '',
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      selectedPersonIds: [],
      comparisonResult: null,
      aiInsights: [],
      isAnalyzing: false,
      activeView: 'radar',
      sidebarOpen: true,
      settings: DEFAULT_SETTINGS,

      setSelectedPersonIds: (ids) => set({ selectedPersonIds: ids }),
      togglePersonSelection: (id) => set(s => ({
        selectedPersonIds: s.selectedPersonIds.includes(id)
          ? s.selectedPersonIds.filter(x => x !== id)
          : [...s.selectedPersonIds, id],
      })),
      selectAllPeople: (ids) => set({ selectedPersonIds: ids }),
      clearSelection: () => set({ selectedPersonIds: [], comparisonResult: null, aiInsights: [] }),
      setComparisonResult: (result) => set({ comparisonResult: result }),
      setAiInsights: (insights) => set({ aiInsights: insights }),
      setIsAnalyzing: (v) => set({ isAnalyzing: v }),
      setActiveView: (view) => set({ activeView: view }),
      setSidebarOpen: (v) => set({ sidebarOpen: v }),
      updateSettings: (s) => set(state => ({ settings: { ...state.settings, ...s } })),
    }),
    {
      name: 'compareiq-ui',
      partialize: (state) => ({
        selectedPersonIds: state.selectedPersonIds,
        activeView: state.activeView,
        sidebarOpen: state.sidebarOpen,
        settings: state.settings,
      }),
    }
  )
)

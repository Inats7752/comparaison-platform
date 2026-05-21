import type { Person, Category, Score, PersonRanking, CategoryScore, ComparisonResult } from '@/types'

export interface RawScore {
  personId: string
  categoryId: string
  rank: number | null
  value: number | null
}

/**
 * Core scoring engine.
 * For N people in a category: rank 1 → N pts, rank 2 → N-1 pts, ..., rank N → 1 pt.
 * Ties: both people at rank r receive the same points (N - r + 1).
 */
export function calculatePoints(rank: number, totalPeople: number): number {
  return Math.max(0, totalPeople - rank + 1)
}

export function calculateCategoryScores(
  scores: RawScore[],
  totalPeople: number
): Map<string, { rank: number; points: number }> {
  const result = new Map<string, { rank: number; points: number }>()
  for (const s of scores) {
    if (s.rank == null) continue
    result.set(s.personId, {
      rank: s.rank,
      points: calculatePoints(s.rank, totalPeople),
    })
  }
  return result
}

export function computeRankings(
  people: Person[],
  categories: Category[],
  scores: Score[]
): ComparisonResult {
  const N = people.length
  const activeCategories = categories.filter(c => c.active)
  const totalWeight = activeCategories.reduce((sum, c) => sum + c.weight, 0)

  const personRankings: PersonRanking[] = people.map(person => {
    let totalWeightedPoints = 0
    const categoryScores: Record<string, CategoryScore> = {}

    for (const cat of activeCategories) {
      const catScores = scores.filter(s => s.categoryId === cat.id)
      const personScore = catScores.find(s => s.personId === person.id)
      const rank = personScore?.rank ?? N // unranked = last
      const points = calculatePoints(rank, N)
      const maxPoints = N
      const weightedPoints = points * cat.weight
      totalWeightedPoints += weightedPoints

      categoryScores[cat.id] = {
        categoryId: cat.id,
        categoryName: cat.name,
        rank,
        points,
        weightedPoints,
        maxPoints,
        percentile: (points / maxPoints) * 100,
      }
    }

    const weightedScore = totalWeight > 0 ? totalWeightedPoints / totalWeight : 0

    return {
      person,
      totalPoints: Object.values(categoryScores).reduce((s, c) => s + c.points, 0),
      weightedScore,
      normalizedScore: 0,
      rank: 0,
      categoryScores,
      strengths: [],
      weaknesses: [],
    }
  })

  // Sort by weighted score desc and assign ranks
  personRankings.sort((a, b) => b.weightedScore - a.weightedScore)
  const maxScore = personRankings[0]?.weightedScore ?? 1
  const minScore = personRankings[personRankings.length - 1]?.weightedScore ?? 0
  const scoreRange = maxScore - minScore || 1

  personRankings.forEach((pr, i) => {
    pr.rank = i + 1
    pr.normalizedScore = ((pr.weightedScore - minScore) / scoreRange) * 100

    // Compute strengths/weaknesses (top 3 / bottom 3 categories by percentile)
    const sortedCats = Object.values(pr.categoryScores).sort((a, b) => b.percentile - a.percentile)
    pr.strengths = sortedCats.slice(0, 3).map(c => c.categoryName)
    pr.weaknesses = sortedCats.slice(-3).map(c => c.categoryName)
  })

  return {
    rankings: personRankings,
    categories: activeCategories,
    totalParticipants: N,
    generatedAt: new Date().toISOString(),
  }
}

export function getRadarData(
  result: ComparisonResult
): Array<Record<string, unknown>> {
  return result.categories.map(cat => {
    const entry: Record<string, unknown> = { category: cat.name }
    for (const pr of result.rankings) {
      const cs = pr.categoryScores[cat.id]
      entry[pr.person.name] = cs ? Math.round(cs.percentile) : 0
    }
    return entry
  })
}

export function getBarData(
  result: ComparisonResult
): Array<{ name: string; weightedScore: number; rank: number; color: string }> {
  return result.rankings.map(pr => ({
    name: pr.person.name,
    weightedScore: Math.round(pr.weightedScore * 10) / 10,
    rank: pr.rank,
    color: pr.person.color,
  }))
}

export function getHeatmapData(
  result: ComparisonResult
): Array<{ person: string; category: string; value: number; rank: number }> {
  const rows: Array<{ person: string; category: string; value: number; rank: number }> = []
  for (const pr of result.rankings) {
    for (const cat of result.categories) {
      const cs = pr.categoryScores[cat.id]
      rows.push({
        person: pr.person.name,
        category: cat.name,
        value: cs?.percentile ?? 0,
        rank: cs?.rank ?? result.totalParticipants,
      })
    }
  }
  return rows
}

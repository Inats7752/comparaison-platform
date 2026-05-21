import type { ComparisonResult } from '@/types'

export function buildAnalysisPrompt(result: ComparisonResult): string {
  const { rankings, categories, totalParticipants } = result

  const rankingText = rankings.map(pr => {
    const topCats = Object.values(pr.categoryScores)
      .sort((a, b) => b.percentile - a.percentile)
      .slice(0, 3)
      .map(c => `${c.categoryName} (${Math.round(c.percentile)}%)`)
      .join(', ')
    const bottomCats = Object.values(pr.categoryScores)
      .sort((a, b) => a.percentile - b.percentile)
      .slice(0, 3)
      .map(c => `${c.categoryName} (${Math.round(c.percentile)}%)`)
      .join(', ')
    return `${pr.rank}. ${pr.person.name} — Weighted Score: ${pr.weightedScore.toFixed(2)}\n   Strengths: ${topCats}\n   Weaknesses: ${bottomCats}`
  }).join('\n\n')

  const categoryWeights = categories
    .map(c => `${c.name} (weight: ${c.weight})`)
    .join(', ')

  return `You are an analytical comparison expert. Analyze the following comparison results and provide structured insights.

COMPARISON DATA:
- Total participants: ${totalParticipants}
- Categories evaluated: ${categories.length}
- Category weights: ${categoryWeights}

RANKINGS:
${rankingText}

Please provide:
1. A brief overall summary (2-3 sentences)
2. Key strengths for each person (1-2 sentences each)
3. Notable weaknesses for each person (1 sentence each)
4. An overall comparison narrative (3-4 sentences)
5. Key observations and patterns

Format your response as JSON with this structure:
{
  "summary": "...",
  "personInsights": [
    {
      "personName": "...",
      "strengths": "...",
      "weaknesses": "...",
      "profile": "..."
    }
  ],
  "narrative": "...",
  "observations": ["...", "...", "..."]
}

Be analytical, specific, and insightful. Focus on what makes each person unique in the comparison.`
}

export function buildDemoAnalysis(result: ComparisonResult): string {
  const { rankings } = result
  const winner = rankings[0]
  const runner = rankings[1]

  const insights = {
    summary: `This comparison evaluated ${result.totalParticipants} participants across ${result.categories.length} weighted categories. ${winner?.person.name} emerges as the overall leader with a weighted score of ${winner?.weightedScore.toFixed(2)}, demonstrating consistent performance across key dimensions.`,
    personInsights: rankings.map(pr => ({
      personName: pr.person.name,
      strengths: `Excels particularly in ${pr.strengths.slice(0, 2).join(' and ')}, where they consistently rank near the top of the comparison group.`,
      weaknesses: `Shows room for growth in ${pr.weaknesses[0]}, which represents their lowest scoring dimension.`,
      profile: `${pr.person.name} presents a ${pr.rank === 1 ? 'dominant' : pr.rank === 2 ? 'strong' : 'developing'} profile with a normalized score of ${Math.round(pr.normalizedScore)}%.`,
    })),
    narrative: winner && runner
      ? `${winner.person.name} and ${runner.person.name} form an interesting contrast at the top of the rankings. ${winner.person.name} shows superiority in emotional and social dimensions, while the group overall demonstrates diverse strengths across the evaluated categories. The gap between first and last place suggests meaningful differentiation across the comparison dimensions.`
      : 'Analysis complete. Review individual scores for detailed insights.',
    observations: [
      `The highest-weight categories had the most influence on final rankings.`,
      `${winner?.person.name ?? 'The leader'} maintains consistent performance without extreme lows.`,
      `Category weights significantly shift rankings compared to raw scores alone.`,
      `Strong differentiation exists in social and emotional categories.`,
    ],
  }

  return JSON.stringify(insights)
}

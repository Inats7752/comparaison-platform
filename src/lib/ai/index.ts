import type { ComparisonResult, AIInsight, AIProviderName } from '@/types'
import { buildAnalysisPrompt, buildDemoAnalysis } from './prompts'

async function callOpenAI(prompt: string, apiKey: string, model: string): Promise<string> {
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      model: model || 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 1500,
    }),
  })
  if (!res.ok) throw new Error(`OpenAI error ${res.status}`)
  const data = await res.json()
  return data.choices[0]?.message?.content ?? ''
}

async function callClaude(prompt: string, apiKey: string, model: string): Promise<string> {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: model || 'claude-haiku-4-5-20251001',
      max_tokens: 1500,
      messages: [{ role: 'user', content: prompt }],
    }),
  })
  if (!res.ok) throw new Error(`Claude error ${res.status}`)
  const data = await res.json()
  return data.content[0]?.text ?? ''
}

function parseAIResponse(raw: string): {
  summary: string
  personInsights: Array<{ personName: string; strengths: string; weaknesses: string; profile: string }>
  narrative: string
  observations: string[]
} {
  try {
    const m = raw.match(/\{[\s\S]*\}/)
    if (m) return JSON.parse(m[0])
  } catch {}
  return { summary: raw.slice(0, 200), personInsights: [], narrative: '', observations: [] }
}

export async function analyzeComparison(
  result: ComparisonResult,
  provider: AIProviderName = 'demo',
  apiKey = '',
  model = '',
): Promise<AIInsight[]> {
  let rawResponse: string

  if (provider === 'demo' || !apiKey) {
    await new Promise(r => setTimeout(r, 700))
    rawResponse = buildDemoAnalysis(result)
  } else if (provider === 'openai') {
    rawResponse = await callOpenAI(buildAnalysisPrompt(result), apiKey, model)
  } else if (provider === 'claude') {
    rawResponse = await callClaude(buildAnalysisPrompt(result), apiKey, model)
  } else {
    rawResponse = buildDemoAnalysis(result)
  }

  const parsed = parseAIResponse(rawResponse)
  const insights: AIInsight[] = []

  if (parsed.summary)   insights.push({ type: 'summary',    content: parsed.summary,   confidence: 0.95 })
  if (parsed.narrative) insights.push({ type: 'comparison', content: parsed.narrative, confidence: 0.90 })
  for (const obs of parsed.observations ?? []) {
    insights.push({ type: 'recommendation', content: obs, confidence: 0.85 })
  }
  for (const pi of parsed.personInsights ?? []) {
    const person = result.rankings.find(r => r.person.name === pi.personName)
    if (pi.strengths) insights.push({ type: 'strength', personId: person?.person.id, personName: pi.personName, content: pi.strengths, confidence: 0.88 })
    if (pi.weaknesses) insights.push({ type: 'weakness', personId: person?.person.id, personName: pi.personName, content: pi.weaknesses, confidence: 0.85 })
  }

  return insights
}

# CompareIQ — Professional Comparison Platform

A premium, modern web application for comparing people across weighted categories with AI-powered insights, advanced analytics, and professional visualizations.

## Screenshots

- **Dashboard** — Overview with live rankings and weight analysis
- **Compare** — Drag-and-drop ranking with real-time radar/bar/heatmap charts
- **Analytics** — Deep-dive scatter plots, performance profiles, category heatmaps
- **People** — Rich profile cards with tags, attributes, strengths/weaknesses
- **Categories** — Full CRUD with weights, colors, icons, types

---

## Quick Start

```powershell
cd comparison-platform
.\setup.ps1
npm run dev
```

Then open **http://localhost:3000**

---

## Manual Setup

```bash
npm install
npx prisma db push        # creates dev.db (SQLite)
npx tsx prisma/seed.ts    # seeds 4 people + 20 categories + 80 scores
npm run dev
```

---

## Tech Stack

| Layer        | Technology                                          |
|--------------|-----------------------------------------------------|
| Framework    | Next.js 14 (App Router + React Server Components)   |
| Language     | TypeScript (strict)                                 |
| Database     | SQLite via Prisma ORM (zero-config, file-based)     |
| Styling      | Tailwind CSS + CSS variables for dark/light theme   |
| Animation    | Framer Motion                                       |
| Charts       | Recharts (Radar, Bar, Scatter)                      |
| Drag & Drop  | @dnd-kit/core + @dnd-kit/sortable                  |
| State        | Zustand (UI state + localStorage persistence)       |
| Forms        | React Hook Form + Zod validation                    |
| AI Layer     | Abstracted service (demo / OpenAI / Claude / Gemini)|
| Export       | jsPDF + PapaParse + native JSON                    |
| Icons        | Lucide React                                        |
| Toasts       | React Hot Toast                                     |

---

## Scoring System

For N people in a category:
- Rank 1 → **N points**
- Rank 2 → **N-1 points**
- ...
- Rank N → **1 point**
- Ties: both people at the same rank receive identical points

**Weighted Score** = Σ(points × category.weight) / Σ(category.weight)

---

## AI Analysis

Works out of the box in **demo mode** (no API key needed).

To enable real AI, add to `.env`:

```bash
# OpenAI
AI_PROVIDER="openai"
OPENAI_API_KEY="sk-..."
AI_MODEL="gpt-4o-mini"      # optional, defaults to gpt-4o-mini

# Claude (Anthropic)
AI_PROVIDER="claude"
ANTHROPIC_API_KEY="sk-ant-..."
AI_MODEL="claude-sonnet-4-6"  # optional

# Demo mode (default, no key needed)
AI_PROVIDER="demo"
```

---

## Project Structure

```
src/
├── app/                    # Next.js App Router pages + API routes
│   ├── page.tsx            # Dashboard
│   ├── people/             # People management + profiles
│   ├── compare/            # Main comparison interface
│   ├── categories/         # Category management
│   ├── analytics/          # Advanced analytics
│   └── api/                # REST API endpoints
│       ├── people/         # CRUD for people
│       ├── categories/     # CRUD for categories
│       ├── scores/         # Score upsert (bulk supported)
│       ├── rankings/       # Scoring engine computation
│       └── ai/analyze/     # AI analysis endpoint
├── components/
│   ├── layout/             # Sidebar, ThemeProvider
│   ├── ui/                 # Modal, Badge, Input
│   ├── charts/             # RadarChart, BarChart, HeatmapChart
│   ├── people/             # PersonCard, PersonForm
│   ├── scoring/            # DragRanking, ScoreMatrix
│   ├── ai/                 # AIInsights
│   └── export/             # ExportPanel (PDF/CSV/JSON)
├── lib/
│   ├── db.ts               # Prisma client singleton
│   ├── scoring.ts          # Core scoring engine
│   ├── utils.ts            # Helpers + color utilities
│   ├── ai/                 # AI service abstraction + prompts
│   └── export/             # PDF/CSV/JSON exporters
├── store/                  # Zustand UI state
└── types/                  # TypeScript interfaces
prisma/
├── schema.prisma           # Person, Category, Score, Snapshot
└── seed.ts                 # Example data (4 people, 20 cats)
```

---

## Default Categories (20)

Personality · Physical Appearance · Face · Feeling/Chemistry · Intelligence · Cardio · Humor · Communication · Presence · Confidence · Compatibility · Discipline · Style · Ambition · Creativity · Emotional Stability · Leadership · Social Energy · General Knowledge · Charisma

Each with custom **weight**, **color**, **icon**, and **type** (ranking/slider/numeric/drag).

---

## Export Formats

- **PDF** — Formatted report with rankings, category breakdown, AI insights
- **CSV** — Spreadsheet-ready with all scores and ranks
- **JSON** — Full structured data for programmatic use

---

## Database Commands

```bash
npm run db:push     # Sync schema to database
npm run db:seed     # Seed example data
npm run db:studio   # Open Prisma Studio (GUI)
npm run db:reset    # Reset + reseed
```

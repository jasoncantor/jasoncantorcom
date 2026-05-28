import type { Profile } from '../types'

/** Two-stage reasoning verbs shown during a run (each tagged with a provider). */
export const STEP_VERBS = [
  'searching the open web + grounding sources',
  'structuring the profile + drafting outreach',
] as const

/**
 * Synthetic, anonymized profiles — never real data. One is chosen at random per run
 * to illustrate the kind of structured, grounded output the real systems produce.
 */
export const PROFILES: Profile[] = [
  {
    prompt: 'research prospect #A-4F2A for the fall campaign…',
    grade: 'A−',
    note: 'strong alignment',
    band: 'Tier 4 / 6',
    tier: 4,
    sources: 7,
    cost: 0.0042,
    steps: [
      'Schedule a discovery call with the relationship owner this quarter.',
      'Share the facilities-naming brief aligned to stated interests.',
      'Route to a major-gifts officer for capacity confirmation.',
    ],
    evals: [
      { status: 'ok', label: 'Grounded in cited sources' },
      { status: 'ok', label: 'No fabricated figures' },
      { status: 'ok', label: 'Next steps specific + actionable' },
      { status: 'watch', label: 'Tone / formality consistency' },
    ],
  },
  {
    prompt: 'research foundation #F-2231 ahead of Q3 outreach…',
    grade: 'B+',
    note: 'good alignment',
    band: 'Tier 3 / 6',
    tier: 3,
    sources: 5,
    cost: 0.0031,
    steps: [
      "Confirm the foundation's current giving priorities and cycle.",
      'Map trustee relationships to existing university contacts.',
      'Draft a tailored letter of inquiry for review.',
    ],
    evals: [
      { status: 'ok', label: 'Grounded in cited sources' },
      { status: 'ok', label: 'Giving history reconciled' },
      { status: 'watch', label: 'Capacity estimate low-confidence' },
      { status: 'ok', label: 'No fabricated figures' },
    ],
  },
  {
    prompt: 'research alum cohort #C-1908 for reunion giving…',
    grade: 'A',
    note: 'high alignment',
    band: 'Tier 5 / 6',
    tier: 5,
    sources: 9,
    cost: 0.0054,
    steps: [
      'Prioritize the top 15 prospects by capacity and recency.',
      'Segment outreach by class year and prior engagement.',
      'Hand warm leads to the annual-giving team.',
    ],
    evals: [
      { status: 'ok', label: 'Grounded in cited sources' },
      { status: 'ok', label: 'No fabricated figures' },
      { status: 'ok', label: 'Segmentation reproducible' },
      { status: 'watch', label: 'Two records need manual review' },
    ],
  },
  {
    prompt: 'research corporate partner #K-7C19 for renewal…',
    grade: 'B',
    note: 'moderate alignment',
    band: 'Tier 2 / 6',
    tier: 2,
    sources: 4,
    cost: 0.0027,
    steps: [
      'Summarize prior sponsorship and activation history.',
      'Flag the contract renewal window and decision-makers.',
      'Propose two renewal packages with rationale.',
    ],
    evals: [
      { status: 'ok', label: 'Grounded in cited sources' },
      { status: 'ok', label: 'Contract dates verified' },
      { status: 'ok', label: 'No fabricated figures' },
      { status: 'watch', label: 'Pricing assumptions flagged' },
    ],
  },
  {
    prompt: 'research estate prospect #E-5D40 for planned giving…',
    grade: 'A−',
    note: 'strong alignment',
    band: 'Tier 4 / 6',
    tier: 4,
    sources: 6,
    cost: 0.0039,
    steps: [
      'Note the stated planned-giving intent and vehicle.',
      'Connect to the gift-planning officer for follow-up.',
      'Schedule a stewardship touchpoint this quarter.',
    ],
    evals: [
      { status: 'ok', label: 'Grounded in cited sources' },
      { status: 'ok', label: 'No fabricated figures' },
      { status: 'ok', label: 'Intent quoted from source' },
      { status: 'watch', label: 'Tone / formality consistency' },
    ],
  },
]


export type Provider =
  | 'OpenAI'
  | 'Anthropic'
  | 'Google'
  | 'Mistral'
  | 'DeepSeek'
  | 'Groq'

export type Model = {
  id: string
  name: string
  provider: Provider
  input: number
  output: number
  cachedInput?: number
  batchDiscount?: number
  tier: number
  source: string
  pricingNote?: string
}

// USD per 1 million tokens.
// Standard/global text-token rates where applicable.
// Snapshot checked: 14 December 2026.
// Tiers are planning heuristics, NOT benchmark rankings.
export const pricingChecked = '2026-12-14'

export const models: Model[] = [
  // OPENAI
  {
    id: 'gpt-6.3-astra',
    name: 'GPT-6.3 Astra',
    provider: 'OpenAI',
    input: 8,
    output: 40,
    cachedInput: 0.4,
    batchDiscount: 0.5,
    tier: 3,
    source: 'https://developers.openai.com/api/docs/pricing',
    pricingNote: 'Standard short-context rates. Long-context requests have different pricing. Cache-write costs are excluded.',
  },
  {
    id: 'gpt-6.2-sol',
    name: 'GPT-6.2 Sol',
    provider: 'OpenAI',
    input: 2,
    output: 10,
    cachedInput: 0.1,
    batchDiscount: 0.5,
    tier: 2,
    source: 'https://developers.openai.com/api/docs/models/gpt-6.2-sol',
    pricingNote: 'Standard short-context rates. Cache-write costs are excluded.',
  },
  {
    id: 'gpt-6.1-terra',
    name: 'GPT-6.1 Terra',
    provider: 'OpenAI',
    input: 1,
    output: 5,
    cachedInput: 0.05,
    batchDiscount: 0.5,
    tier: 2,
    source: 'https://developers.openai.com/api/docs/pricing',
    pricingNote: 'Standard short-context rates. Cache-write costs are excluded.',
  },
  {
    id: 'gpt-6-luna',
    name: 'GPT-6 Luna',
    provider: 'OpenAI',
    input: 0.1,
    output: 0.5,
    cachedInput: 0.01,
    batchDiscount: 0.5,
    tier: 1,
    source: 'https://developers.openai.com/api/docs/models/gpt-6-luna',
    pricingNote: 'Standard short-context rates. Cache-write costs are excluded.',
  },

  // ANTHROPIC
  {
    id: 'claude-fable-5-2',
    name: 'Claude Fable 5.2',
    provider: 'Anthropic',
    input: 8,
    output: 40,
    cachedInput: 0.2,
    batchDiscount: 0.5,
    tier: 3,
    source: 'https://platform.claude.com/docs/en/about-claude/pricing',
    pricingNote: 'Cache-write costs are excluded. Batch API offers 50% off input and output tokens.',
  },
  {
    id: 'claude-opus-5-5',
    name: 'Claude Opus 5.5',
    provider: 'Anthropic',
    input: 4,
    output: 20,
    cachedInput: 0.2,
    batchDiscount: 0.5,
    tier: 3,
    source: 'https://platform.claude.com/docs/en/about-claude/pricing',
    pricingNote: 'Cache-write costs are excluded. Batch API offers 50% off input and output tokens.',
  },
  {
    id: 'claude-sonnet-5-5',
    name: 'Claude Sonnet 5.5',
    provider: 'Anthropic',
    input: 2,
    output: 10,
    cachedInput: 0.1,
    batchDiscount: 0.5,
    tier: 2,
    source: 'https://platform.claude.com/docs/en/about-claude/pricing',
    pricingNote: 'Cache-write costs are excluded. Batch API offers 50% off input and output tokens.',
  },
  {
    id: 'claude-haiku-5-5',
    name: 'Claude Haiku 5.5',
    provider: 'Anthropic',
    input: 0.1,
    output: 0.5,
    cachedInput: 0.01,
    batchDiscount: 0.5,
    tier: 1,
    source: 'https://platform.claude.com/docs/en/about-claude/pricing',
    pricingNote: 'Base rates apply to prompts up to 100K tokens. Higher prompt lengths cost more. Cache-write costs are excluded.',
  },

  // GOOGLE — GLOBAL ENDPOINT
  {
    id: 'gemini-3.6-flash',
    name: 'Gemini 3.6 Flash',
    provider: 'Google',
    input: 1.35,
    output: 6.75,
    cachedInput: 0.135,
    tier: 3,
    source: 'https://cloud.google.com/model-garden/pricing',
    pricingNote: 'Global endpoint rates through 31 December 2026. Rates change from 1 January 2027. Batch pricing is not modelled.',
  },
  {
    id: 'gemini-3-flash-preview',
    name: 'Gemini 3 Flash Preview',
    provider: 'Google',
    input: 0.9,
    output: 5.4,
    cachedInput: 0.09,
    tier: 2,
    source: 'https://cloud.google.com/model-garden/pricing',
    pricingNote: 'Global endpoint text rates. Preview availability and pricing may change. Batch pricing is not modelled.',
  },
  {
    id: 'gemini-3.1-flash-lite',
    name: 'Gemini 3.1 Flash-Lite',
    provider: 'Google',
    input: 0.45,
    output: 2.7,
    cachedInput: 0.045,
    tier: 1,
    source: 'https://cloud.google.com/model-garden/pricing',
    pricingNote: 'Global endpoint text rates. Batch pricing is not modelled.',
  },

  // MISTRAL
  {
    id: 'mistral-large-4',
    name: 'Mistral Large 4',
    provider: 'Mistral',
    input: 0.7,
    output: 2.1,
    cachedInput: 0.07,
    batchDiscount: 0.5,
    tier: 3,
    source: 'https://docs.mistral.ai/inference/pricing',
    pricingNote: 'Batch API offers 50% off. Cached-input rate is listed by Mistral.',
  },
  {
    id: 'mistral-small-4',
    name: 'Mistral Small 4',
    provider: 'Mistral',
    input: 0.15,
    output: 0.6,
    cachedInput: 0.015,
    batchDiscount: 0.5,
    tier: 2,
    source: 'https://docs.mistral.ai/inference/pricing',
    pricingNote: 'Cached-input rate is listed by Mistral. Batch API offers 50% off. Cache and Batch stacking is conservatively not modelled.',
  },
  {
    id: 'ministral-3-3b',
    name: 'Ministral 3 3B',
    provider: 'Mistral',
    input: 0.1,
    output: 0.1,
    cachedInput: 0.01,
    batchDiscount: 0.5,
    tier: 1,
    source: 'https://docs.mistral.ai/inference/pricing',
    pricingNote: 'Cached-input rate is listed by Mistral. Batch API offers 50% off. Cache and Batch stacking is conservatively not modelled.',
  },

  // DEEPSEEK — PEAK RATES
  {
    id: 'deepseek-v4-pro',
    name: 'DeepSeek V4 Pro',
    provider: 'DeepSeek',
    input: 1.32,
    output: 3.96,
    cachedInput: 0.044,
    tier: 3,
    source: 'https://api-docs.deepseek.com/quick_start/pricing',
    pricingNote: 'Peak rates. Off-peak rates are 50% lower. API model ID: deepseek-v4-pro.',
  },
  {
    id: 'deepseek-flash',
    name: 'DeepSeek V4.1 Flash',
    provider: 'DeepSeek',
    input: 0.3,
    output: 1.2,
    cachedInput: 0.006,
    tier: 1,
    source: 'https://api-docs.deepseek.com/quick_start/pricing',
    pricingNote: 'Peak rates. Off-peak rates are 50% lower. API model ID: deepseek-flash.',
  },

  // GROQ — OPEN-WEIGHT MODELS
  {
    id: 'openai/gpt-oss-120b',
    name: 'GPT-OSS 120B (Groq)',
    provider: 'Groq',
    input: 0.33,
    output: 0.71,
    cachedInput: 0.17,
    batchDiscount: 0.5,
    tier: 3,
    source: 'https://console.groq.com/docs/model/openai/gpt-oss-120b',
    pricingNote: 'Batch discount is 50% and does not stack with prompt caching. Batch takes precedence in this estimate.',
  },
  {
    id: 'openai/gpt-oss-20b',
    name: 'GPT-OSS 20B (Groq)',
    provider: 'Groq',
    input: 0.17,
    output: 0.36,
    cachedInput: 0.09,
    batchDiscount: 0.5,
    tier: 1,
    source: 'https://console.groq.com/docs/model/openai/gpt-oss-20b',
    pricingNote: 'Batch discount is 50% and does not stack with prompt caching. Batch takes precedence in this estimate.',
  },
]

export const providers = [
  'OpenAI',
  'Anthropic',
  'Google',
  'Mistral',
  'DeepSeek',
  'Groq',
] as const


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

// USD per 1 million tokens. Snapshot: 14 December 2026.
// Tier is a planning heuristic, NOT a benchmark score.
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
    source: 'https://developers.openai.com/api/docs/pricing',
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
    source: 'https://developers.openai.com/api/docs/pricing',
  },

  // ANTHROPIC
  {
    id: 'claude-fable-5-2',
    name: 'Claude Fable 5.2',
    provider: 'Anthropic',
    input: 8,
    output: 40,
    cachedInput: 0.2,
    tier: 3,
    source: 'https://platform.claude.com/docs/en/about-claude/pricing',
  },
  {
    id: 'claude-opus-5-5',
    name: 'Claude Opus 5.5',
    provider: 'Anthropic',
    input: 4,
    output: 20,
    cachedInput: 0.2,
    tier: 3,
    source: 'https://platform.claude.com/docs/en/about-claude/pricing',
  },
  {
    id: 'claude-sonnet-5-5',
    name: 'Claude Sonnet 5.5',
    provider: 'Anthropic',
    input: 2,
    output: 10,
    cachedInput: 0.1,
    tier: 2,
    source: 'https://platform.claude.com/docs/en/about-claude/pricing',
  },
  {
    id: 'claude-haiku-5-5',
    name: 'Claude Haiku 5.5',
    provider: 'Anthropic',
    input: 0.1,
    output: 0.5,
    cachedInput: 0.01,
    tier: 1,
    source: 'https://platform.claude.com/docs/en/about-claude/pricing',
    pricingNote: 'Base rate applies to prompts up to 100K tokens.',
  },

  // GOOGLE CLOUD MODEL GARDEN
  {
    id: 'gemini-4-carbon',
    name: 'Gemini 4 Carbon',
    provider: 'Google',
    input: 4,
    output: 20,
    cachedInput: 0.2,
    tier: 3,
    source: 'https://cloud.google.com/model-garden/pricing',
  },
  {
    id: 'gemini-4-neon',
    name: 'Gemini 4 Neon',
    provider: 'Google',
    input: 3,
    output: 15,
    cachedInput: 0.15,
    tier: 2,
    source: 'https://cloud.google.com/model-garden/pricing',
  },
  {
    id: 'gemini-4-hydrogen',
    name: 'Gemini 4 Hydrogen',
    provider: 'Google',
    input: 1.5,
    output: 7.5,
    cachedInput: 0.075,
    tier: 1,
    source: 'https://cloud.google.com/model-garden/pricing',
  },

  // MISTRAL
  {
    id: 'mistral-large-4',
    name: 'Mistral Large 4',
    provider: 'Mistral',
    input: 0.7,
    output: 2.1,
    cachedInput: 0.07,
    tier: 3,
    source: 'https://docs.mistral.ai/inference/pricing',
  },
  {
    id: 'mistral-small-4',
    name: 'Mistral Small 4',
    provider: 'Mistral',
    input: 0.15,
    output: 0.6,
    cachedInput: 0.015,
    tier: 2,
    source: 'https://docs.mistral.ai/inference/pricing',
  },
  {
    id: 'ministral-3-3b',
    name: 'Ministral 3 3B',
    provider: 'Mistral',
    input: 0.1,
    output: 0.1,
    cachedInput: 0.01,
    tier: 1,
    source: 'https://docs.mistral.ai/inference/pricing',
  },

  // DEEPSEEK - peak rates used for conservative estimates
  {
    id: 'deepseek-v4-pro',
    name: 'DeepSeek V4 Pro',
    provider: 'DeepSeek',
    input: 1.32,
    output: 3.96,
    cachedInput: 0.044,
    tier: 3,
    source: 'https://api-docs.deepseek.com/quick_start/pricing',
    pricingNote: 'Peak rate. Off-peak rates are 50% lower.',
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
    pricingNote: 'Peak rate. Off-peak rates are 50% lower.',
  },

  // GROQ - HOSTED OPEN-WEIGHT MODELS
  {
    id: 'openai/gpt-oss-120b',
    name: 'GPT-OSS 120B (Groq)',
    provider: 'Groq',
    input: 0.33,
    output: 0.71,
    cachedInput: 0.17,
    tier: 3,
    source: 'https://console.groq.com/docs/model/openai/gpt-oss-120b',
  },
  {
    id: 'qwen/qwen3.8-27b',
    name: 'Qwen 3.8 27B (Groq)',
    provider: 'Groq',
    input: 0.8,
    output: 4,
    tier: 2,
    source: 'https://console.groq.com/docs/models',
  },
  {
    id: 'openai/gpt-oss-20b',
    name: 'GPT-OSS 20B (Groq)',
    provider: 'Groq',
    input: 0.17,
    output: 0.36,
    cachedInput: 0.09,
    tier: 1,
    source: 'https://console.groq.com/docs/model/openai/gpt-oss-20b',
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

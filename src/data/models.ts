
export type Model = {
  id: string
  provider: string
  name: string
  input: number
  output: number
  cachedInput?: number
  tier: 'frontier' | 'mid' | 'small'
  source: string
  batchDiscount?: number
}

export const models: Model[] = [
  // OpenAI
  { id: 'gpt-5.2', provider: 'OpenAI', name: 'GPT-5.2', input: 1.75, output: 14, cachedInput: 0.175, tier: 'frontier', source: 'https://developers.openai.com/api/docs/pricing', batchDiscount: 0.5 },
  { id: 'gpt-5.4-mini', provider: 'OpenAI', name: 'GPT-5.4 mini', input: 0.75, output: 4.5, cachedInput: 0.075, tier: 'mid', source: 'https://developers.openai.com/api/docs/pricing', batchDiscount: 0.5 },
  { id: 'gpt-5.4-nano', provider: 'OpenAI', name: 'GPT-5.4 nano', input: 0.2, output: 1.25, cachedInput: 0.02, tier: 'small', source: 'https://developers.openai.com/api/docs/pricing', batchDiscount: 0.5 },

  // Anthropic
  { id: 'claude-opus-4.5', provider: 'Anthropic', name: 'Claude Opus 4.5', input: 5, output: 25, cachedInput: 0.5, tier: 'frontier', source: 'https://platform.claude.com/docs/en/about-claude/pricing', batchDiscount: 0.5 },
  { id: 'claude-sonnet-4.5', provider: 'Anthropic', name: 'Claude Sonnet 4.5', input: 3, output: 15, cachedInput: 0.3, tier: 'mid', source: 'https://platform.claude.com/docs/en/about-claude/pricing', batchDiscount: 0.5 },
  { id: 'claude-haiku-4.5', provider: 'Anthropic', name: 'Claude Haiku 4.5', input: 1, output: 5, cachedInput: 0.1, tier: 'small', source: 'https://platform.claude.com/docs/en/about-claude/pricing', batchDiscount: 0.5 },

  // Google Gemini
  { id: 'gemini-3.1-pro-preview', provider: 'Google', name: 'Gemini 3.1 Pro', input: 2, output: 12, cachedInput: 0.2, tier: 'frontier', source: 'https://ai.google.dev/gemini-api/docs/pricing', batchDiscount: 0.5 },
  { id: 'gemini-3.8-flash', provider: 'Google', name: 'Gemini 3.8 Flash', input: 0.75, output: 3.75, cachedInput: 0.075, tier: 'mid', source: 'https://ai.google.dev/gemini-api/docs/pricing', batchDiscount: 0.5 },
  { id: 'gemini-3.5-flash-lite', provider: 'Google', name: 'Gemini 3.5 Flash-Lite', input: 0.3, output: 2.5, cachedInput: 0.03, tier: 'small', source: 'https://ai.google.dev/gemini-api/docs/pricing', batchDiscount: 0.5 },

  // Mistral
  { id: 'mistral-large-4', provider: 'Mistral', name: 'Mistral Large 4', input: 0.7, output: 2.1, cachedInput: 0.07, tier: 'frontier', source: 'https://docs.mistral.ai/inference/pricing' },
  { id: 'mistral-small-4', provider: 'Mistral', name: 'Mistral Small 4', input: 0.15, output: 0.6, tier: 'mid', source: 'https://docs.mistral.ai/inference/pricing' },
  { id: 'ministral-3-3b', provider: 'Mistral', name: 'Ministral 3 3B', input: 0.1, output: 0.1, tier: 'small', source: 'https://docs.mistral.ai/inference/pricing' },

  // DeepSeek: documented current Flash and Pro offerings
  { id: 'deepseek-v4-pro', provider: 'DeepSeek', name: 'DeepSeek V4 Pro', input: 0.66, output: 1.98, cachedInput: 0.022, tier: 'frontier', source: 'https://api-docs.deepseek.com/quick_start/pricing' },
  { id: 'deepseek-v4-flash', provider: 'DeepSeek', name: 'DeepSeek V4.1 Flash', input: 0.15, output: 0.6, cachedInput: 0.003, tier: 'small', source: 'https://api-docs.deepseek.com/quick_start/pricing' },

  // Hosted open-weight models on Groq
  { id: 'openai-gpt-oss-120b', provider: 'Groq', name: 'GPT-OSS 120B (open-weight)', input: 0.15, output: 0.6, tier: 'frontier', source: 'https://console.groq.com/docs/models' },
  { id: 'openai-gpt-oss-20b', provider: 'Groq', name: 'GPT-OSS 20B (open-weight)', input: 0.075, output: 0.3, tier: 'small', source: 'https://console.groq.com/docs/models' },
]

export const providers = [...new Set(models.map(model => model.provider))]

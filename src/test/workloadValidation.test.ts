
import { describe, expect, it } from 'vitest'
import {
  validateWorkloadInput,
  validateLLMWorkloadOutput,
} from '../lib/workloadValidation'
import type { WorkloadInput } from '../lib/costEngine'

const validWorkload: WorkloadInput = {
  id: 1,
  provider: 'OpenAI',
  model: 'GPT model',
  requests: '10000',
  inputTokens: '1000',
  outputTokens: '500',
  task: 'Chat',
  quality: 'Good enough is fine',
  cache: '50',
  batch: '25',
}

const validLLMOutput = {
  provider: 'OpenAI',
  model: 'GPT model',
  requests: 10000,
  inputTokens: 1000,
  outputTokens: 500,
  task: 'Chat',
  quality: 'Good enough is fine',
  cache: 50,
  batch: 25,
}

describe('Workload validation', () => {
  it('accepts a valid workload', () => {
    expect(validateWorkloadInput(validWorkload).valid).toBe(true)
  })

  it('rejects a negative request count', () => {
    const result = validateWorkloadInput({
      ...validWorkload,
      requests: '-10',
    })

    expect(result.valid).toBe(false)
    expect(result.errors.length).toBeGreaterThan(0)
  })

  it('rejects cache and batch shares above 100%', () => {
    const result = validateWorkloadInput({
      ...validWorkload,
      cache: '120',
      batch: '150',
    })

    expect(result.valid).toBe(false)
    expect(result.errors).toContain('cache must be between 0 and 100.')
    expect(result.errors).toContain('batch must be between 0 and 100.')
  })
})

describe('LLM output validation', () => {
  it('accepts a valid structured LLM workload output', () => {
    const result = validateLLMWorkloadOutput(validLLMOutput)

    expect(result.valid).toBe(true)
    expect(result.errors).toHaveLength(0)
  })

  it('rejects malformed LLM output with missing fields and invalid values', () => {
    const result = validateLLMWorkloadOutput({
      provider: '',
      model: 'GPT model',
      requests: -10,
      inputTokens: 1000,
      outputTokens: 'invalid',
      task: 'Chat',
      quality: 'Good enough is fine',
      cache: 120,
      batch: 25,
    })

    expect(result.valid).toBe(false)
    expect(result.errors).toContain('provider must be a non-empty string.')
    expect(result.errors).toContain('requests must be a non-negative number.')
    expect(result.errors).toContain('outputTokens must be a non-negative number.')
    expect(result.errors).toContain('cache must be between 0 and 100.')
  })
})

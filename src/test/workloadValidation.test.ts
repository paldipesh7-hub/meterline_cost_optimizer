
import { describe, expect, it } from 'vitest'
import { validateWorkloadInput } from '../lib/workloadValidation'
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

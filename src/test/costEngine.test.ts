
import { describe, expect, it } from 'vitest'
import {
  calculateWorkload,
  calculatePortfolio,
  type WorkloadInput,
} from '../lib/costEngine'
import { models } from '../data/pricing'

const openAIModel = models.find(model => model.provider === 'OpenAI')

if (!openAIModel) {
  throw new Error('OpenAI model missing from pricing catalogue')
}

const sampleWorkload: WorkloadInput = {
  id: 1,
  provider: openAIModel.provider,
  model: openAIModel.name,
  requests: '10000',
  inputTokens: '1000',
  outputTokens: '500',
  task: 'Chat',
  quality: 'Good enough is fine',
  cache: '0',
  batch: '0',
}

describe('Cost engine', () => {
  it('calculates a positive current monthly cost', () => {
    const result = calculateWorkload(sampleWorkload)

    expect(result.currentCost).toBeGreaterThan(0)
  })

  it('returns a non-negative optimized cost', () => {
    const result = calculateWorkload(sampleWorkload)

    expect(result.optimizedCost).toBeGreaterThanOrEqual(0)
  })

  it('calculates savings as current cost minus optimized cost', () => {
    const result = calculateWorkload(sampleWorkload)

    expect(result.savings).toBeCloseTo(
      result.currentCost - result.optimizedCost,
    )
  })

  it('calculates portfolio totals from individual workloads', () => {
    const portfolio = calculatePortfolio([
      sampleWorkload,
      { ...sampleWorkload, id: 2 },
    ])

    expect(portfolio.currentSpend).toBeCloseTo(
      portfolio.results.reduce((sum, item) => sum + item.currentCost, 0),
    )
  })

  it('does not allow cache and batch savings to exceed the undiscounted cost', () => {
    const result = calculateWorkload({
      ...sampleWorkload,
      cache: '100',
      batch: '100',
    })

    expect(result.cacheSavings + result.batchSavings)
      .toBeLessThanOrEqual(result.currentCost + 0.000001)
  })
})

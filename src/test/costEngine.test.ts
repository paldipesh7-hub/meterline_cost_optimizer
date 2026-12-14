
import { describe, expect, it } from 'vitest'
import {
  calculateWorkload,
  calculatePortfolio,
  type WorkloadInput,
} from '../lib/costEngine'
import { models, type Model } from '../data/pricing'

function getModel(
  predicate: (model: Model) => boolean,
  description: string,
): Model {
  const model = models.find(predicate)
  if (!model) throw new Error(`Required test model missing: ${description}`)
  return model
}

const openAIModel = getModel(m => m.provider === 'OpenAI', 'OpenAI')

const openAIStackingModel = getModel(
  m => m.provider === 'OpenAI' && m.cachedInput != null && m.batchDiscount != null,
  'OpenAI cache and batch model',
)

const cachedModel = getModel(m => m.cachedInput != null, 'cached model')

const batchModel = getModel(
  m => m.provider === 'Mistral' && m.batchDiscount != null,
  'Mistral batch model',
)

const anthropicModel = getModel(
  m => m.provider === 'Anthropic' && m.cachedInput != null && m.batchDiscount != null,
  'Anthropic cache and batch model',
)

const groqModel = getModel(
  m => m.provider === 'Groq' && m.cachedInput != null && m.batchDiscount != null,
  'Groq cache and batch model',
)

function createWorkload(
  model: Model,
  overrides: Partial<WorkloadInput> = {},
): WorkloadInput {
  return {
    id: 1,
    provider: model.provider,
    model: model.name,
    requests: '10000',
    inputTokens: '1000',
    outputTokens: '500',
    task: 'Chat',
    quality: 'Good enough is fine',
    cache: '0',
    batch: '0',
    committed: '0',
    ...overrides,
  }
}

function undiscountedCost(model: Model): number {
  return (
    (10000 * 1000 * model.input + 10000 * 500 * model.output) /
    1_000_000
  )
}

describe('Cost engine', () => {
  it('calculates a positive current monthly cost', () => {
    expect(calculateWorkload(createWorkload(openAIModel)).currentCost).toBeGreaterThan(0)
  })

  it('returns a non-negative optimized cost', () => {
    expect(calculateWorkload(createWorkload(openAIModel)).optimizedCost).toBeGreaterThanOrEqual(0)
  })

  it('calculates savings as current cost minus optimized cost', () => {
    const result = calculateWorkload(createWorkload(openAIModel))
    expect(result.savings).toBeCloseTo(result.currentCost - result.optimizedCost)
  })

  it('calculates current cost using model input and output rates', () => {
    const result = calculateWorkload(createWorkload(openAIModel))
    expect(result.currentCost).toBeCloseTo(undiscountedCost(openAIModel))
  })

  it('applies cached-input pricing to eligible input tokens', () => {
    const result = calculateWorkload(createWorkload(cachedModel, { cache: '100' }))
    const expected =
      (10000 * 1000 * (cachedModel.cachedInput ?? cachedModel.input) +
        10000 * 500 * cachedModel.output) / 1_000_000

    expect(result.currentCost).toBeCloseTo(expected)
  })

  it('applies the batch discount to batch-eligible traffic', () => {
    const result = calculateWorkload(createWorkload(batchModel, { batch: '100' }))
    const expected =
      undiscountedCost(batchModel) * (1 - (batchModel.batchDiscount ?? 0))

    expect(result.currentCost).toBeCloseTo(expected)
  })

  it('does not apply cache savings again to non-stacking Mistral batch traffic', () => {
    const withoutCache = calculateWorkload(
      createWorkload(batchModel, { batch: '100' }),
    )
    const withCache = calculateWorkload(
      createWorkload(batchModel, { batch: '100', cache: '100' }),
    )

    expect(withCache.currentCost).toBeCloseTo(withoutCache.currentCost)
  })

  it('stacks cache and batch discounts for Anthropic traffic', () => {
    const result = calculateWorkload(
      createWorkload(anthropicModel, { cache: '100', batch: '100' }),
    )

    const inputTokens = 10000 * 1000
    const outputTokens = 10000 * 500
    const expected =
      (
        inputTokens * (anthropicModel.cachedInput ?? anthropicModel.input) +
        outputTokens * anthropicModel.output
      ) / 1_000_000 * (1 - (anthropicModel.batchDiscount ?? 0))

    expect(result.currentCost).toBeCloseTo(expected)
  })

  it('stacks cache and batch discounts for OpenAI traffic', () => {
    const result = calculateWorkload(
      createWorkload(openAIStackingModel, { cache: '100', batch: '100' }),
    )

    const inputTokens = 10000 * 1000
    const outputTokens = 10000 * 500
    const expected =
      (
        inputTokens * (openAIStackingModel.cachedInput ?? openAIStackingModel.input) +
        outputTokens * openAIStackingModel.output
      ) / 1_000_000 * (1 - (openAIStackingModel.batchDiscount ?? 0))

    expect(result.currentCost).toBeCloseTo(expected)
  })

  it('does not stack cache and batch discounts for Groq traffic', () => {
    const withoutCache = calculateWorkload(
      createWorkload(groqModel, { batch: '100' }),
    )
    const withCache = calculateWorkload(
      createWorkload(groqModel, { batch: '100', cache: '100' }),
    )

    expect(withCache.currentCost).toBeCloseTo(withoutCache.currentCost)
    expect(withCache.cacheSavings).toBeCloseTo(0)
  })

  it('applies commitment savings to optimized spend, not current spend', () => {
    const withoutCommitment = calculateWorkload(createWorkload(openAIModel))
    const fullCommitment = calculateWorkload(
      createWorkload(openAIModel, { committed: '100' }),
    )

    expect(fullCommitment.currentCost).toBeCloseTo(withoutCommitment.currentCost)
    expect(fullCommitment.committedSavings).toBeGreaterThan(0)
    expect(fullCommitment.optimizedCost).toBeLessThan(withoutCommitment.optimizedCost)
  })

  it('calculates portfolio totals from individual workloads', () => {
    const portfolio = calculatePortfolio([
      createWorkload(openAIModel, { id: 1 }),
      createWorkload(openAIModel, { id: 2 }),
    ])

    expect(portfolio.currentSpend).toBeCloseTo(
      portfolio.results.reduce((sum, item) => sum + item.currentCost, 0),
    )
    expect(portfolio.optimizedSpend).toBeCloseTo(
      portfolio.results.reduce((sum, item) => sum + item.optimizedCost, 0),
    )
    expect(portfolio.monthlySavings).toBeCloseTo(
      portfolio.currentSpend - portfolio.optimizedSpend,
    )
  })

  it('keeps estimated costs non-negative when all discounts are enabled', () => {
    const result = calculateWorkload(
      createWorkload(anthropicModel, {
        cache: '100',
        batch: '100',
        committed: '100',
      }),
    )

    expect(result.currentCost).toBeGreaterThanOrEqual(0)
    expect(result.optimizedCost).toBeGreaterThanOrEqual(0)
  })
})

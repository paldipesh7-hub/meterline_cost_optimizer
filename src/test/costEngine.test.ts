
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

  if (!model) {
    throw new Error(`Required test model missing: ${description}`)
  }

  return model
}

const openAIModel = getModel(
  model => model.provider === 'OpenAI',
  'OpenAI model',
)

const cachedModel = getModel(
  model => model.cachedInput != null,
  'model with cached input pricing',
)

const batchModel = getModel(
  model => model.batchDiscount != null,
  'model with batch discount',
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
  const input = 10000 * 1000
  const output = 10000 * 500

  return (
    (input * model.input + output * model.output) /
    1_000_000
  )
}

describe('Cost engine', () => {
  it('calculates a positive current monthly cost', () => {
    const result = calculateWorkload(
      createWorkload(openAIModel),
    )

    expect(result.currentCost).toBeGreaterThan(0)
  })

  it('returns a non-negative optimized cost', () => {
    const result = calculateWorkload(
      createWorkload(openAIModel),
    )

    expect(result.optimizedCost).toBeGreaterThanOrEqual(0)
  })

  it('calculates savings as current cost minus optimized cost', () => {
    const result = calculateWorkload(
      createWorkload(openAIModel),
    )

    expect(result.savings).toBeCloseTo(
      result.currentCost - result.optimizedCost,
    )
  })

  it('calculates current cost using the model input and output rates', () => {
    const result = calculateWorkload(
      createWorkload(openAIModel),
    )

    expect(result.currentCost).toBeCloseTo(
      undiscountedCost(openAIModel),
    )
  })

  it('applies the model cached-input rate to cached input tokens', () => {
    const result = calculateWorkload(
      createWorkload(cachedModel, {
        cache: '100',
      }),
    )

    const expected =
      (
        10000 * 1000 * (cachedModel.cachedInput ?? cachedModel.input) +
        10000 * 500 * cachedModel.output
      ) / 1_000_000

    expect(result.currentCost).toBeCloseTo(expected)
  })

  it('applies the batch discount to batch-eligible traffic', () => {
    const result = calculateWorkload(
      createWorkload(batchModel, {
        batch: '100',
      }),
    )

    const expected =
      undiscountedCost(batchModel) *
      (1 - (batchModel.batchDiscount ?? 0))

    expect(result.currentCost).toBeCloseTo(expected)
  })

  it('does not apply cache savings again to traffic already assigned to batch', () => {
    const withoutCache = calculateWorkload(
      createWorkload(batchModel, {
        batch: '100',
        cache: '0',
      }),
    )

    const withCache = calculateWorkload(
      createWorkload(batchModel, {
        batch: '100',
        cache: '100',
      }),
    )

    expect(withCache.currentCost).toBeCloseTo(
      withoutCache.currentCost,
    )
  })

  it('applies the 20% committed-capacity discount to eligible spend', () => {
    const withoutCommitment = calculateWorkload(
      createWorkload(openAIModel, {
        committed: '0',
      }),
    )

    const fullCommitment = calculateWorkload(
      createWorkload(openAIModel, {
        committed: '100',
      }),
    )

    expect(fullCommitment.currentCost).toBeCloseTo(
      withoutCommitment.currentCost * 0.8,
    )
  })

  it('calculates portfolio totals from individual workloads', () => {
    const portfolio = calculatePortfolio([
      createWorkload(openAIModel, { id: 1 }),
      createWorkload(openAIModel, { id: 2 }),
    ])

    expect(portfolio.currentSpend).toBeCloseTo(
      portfolio.results.reduce(
        (sum, item) => sum + item.currentCost,
        0,
      ),
    )

    expect(portfolio.optimizedSpend).toBeCloseTo(
      portfolio.results.reduce(
        (sum, item) => sum + item.optimizedCost,
        0,
      ),
    )

    expect(portfolio.monthlySavings).toBeCloseTo(
      portfolio.currentSpend - portfolio.optimizedSpend,
    )
  })

  it('keeps total estimated cost non-negative when all discounts are enabled', () => {
    const result = calculateWorkload(
      createWorkload(cachedModel, {
        cache: '100',
        batch: '100',
        committed: '100',
      }),
    )

    expect(result.currentCost).toBeGreaterThanOrEqual(0)
    expect(result.optimizedCost).toBeGreaterThanOrEqual(0)
  })
})

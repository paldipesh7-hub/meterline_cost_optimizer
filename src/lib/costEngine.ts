
import { models, type Model } from '../data/pricing'

export type WorkloadInput = {
  id: number
  provider: string
  model: string
  requests: string
  inputTokens: string
  outputTokens: string
  task: string
  quality: string
  cache: string
  batch: string
}

export type WorkloadResult = {
  id: number
  currentModel: Model
  recommendedModel: Model
  currentCost: number
  optimizedCost: number
  savings: number
  savingsPercent: number
  cacheSavings: number
  batchSavings: number
  reason: string
  alternatives: Array<{
    model: Model
    monthlyCost: number
  }>
}

type Estimate = {
  total: number
  cacheSavings: number
  batchSavings: number
}

const toNumber = (value: string): number => {
  const parsed = Number(value)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0
}

const toShare = (value: string): number =>
  Math.min(100, toNumber(value)) / 100

function findCurrentModel(workload: WorkloadInput): Model {
  const exactMatch = models.find(
    model =>
      model.name === workload.model &&
      model.provider === workload.provider,
  )

  if (exactMatch) return exactMatch

  const providerFallback = models.find(
    model => model.provider === workload.provider,
  )

  if (providerFallback) return providerFallback

  if (models.length > 0) return models[0]

  throw new Error('No models are available in the pricing catalogue.')
}

// Planning heuristic, not a benchmark score.
function qualityFloor(quality: string): number {
  switch (quality) {
    case 'Must stay frontier':
      return 3
    case 'Good enough is fine':
      return 2
    default:
      return 1
  }
}

function estimate(
  workload: WorkloadInput,
  model: Model,
): Estimate {
  const requests = toNumber(workload.requests)
  const inputTokens = requests * toNumber(workload.inputTokens)
  const outputTokens = requests * toNumber(workload.outputTokens)

  const cacheShare = model.cachedInput != null
    ? toShare(workload.cache)
    : 0

  const batchShare = model.batchDiscount != null
    ? toShare(workload.batch)
    : 0

  const batchDiscount = model.batchDiscount ?? 0

  let total: number
  let cacheSavings: number
  let batchSavings: number

  if (model.provider === 'Groq') {
    // Groq states that batch and prompt-cache discounts do not stack.
    // Batch takes precedence; caching is estimated only on non-batch traffic.
    const batchInputTokens = inputTokens * batchShare
    const nonBatchInputTokens = inputTokens - batchInputTokens

    const cachedNonBatchTokens =
      nonBatchInputTokens * cacheShare

    const regularNonBatchTokens =
      nonBatchInputTokens - cachedNonBatchTokens

    const batchOutputTokens = outputTokens * batchShare
    const regularOutputTokens = outputTokens - batchOutputTokens

    const batchInputCost =
      batchInputTokens * model.input / 1_000_000

    const regularInputCost =
      regularNonBatchTokens * model.input / 1_000_000

    const cachedInputCost =
      cachedNonBatchTokens *
      (model.cachedInput ?? model.input) /
      1_000_000

    const batchOutputCost =
      batchOutputTokens * model.output / 1_000_000

    const regularOutputCost =
      regularOutputTokens * model.output / 1_000_000

    const batchBaseCost = batchInputCost + batchOutputCost

    batchSavings = batchBaseCost * batchDiscount

    cacheSavings =
      cachedNonBatchTokens *
      (model.input - (model.cachedInput ?? model.input)) /
      1_000_000

    total =
      batchBaseCost -
      batchSavings +
      regularInputCost +
      cachedInputCost +
      regularOutputCost
  } else {
    // Conservative assumption for other providers:
    // caching is calculated first, then batching discounts only
    // the remaining regular input and output costs.
    const cachedInputTokens = inputTokens * cacheShare
    const regularInputTokens = inputTokens - cachedInputTokens

    const regularInputCost =
      regularInputTokens * model.input / 1_000_000

    const cachedInputCost =
      cachedInputTokens *
      (model.cachedInput ?? model.input) /
      1_000_000

    const outputCost =
      outputTokens * model.output / 1_000_000

    const batchEligibleCost = regularInputCost + outputCost

    batchSavings =
      batchEligibleCost * batchShare * batchDiscount

    cacheSavings =
      cachedInputTokens *
      (model.input - (model.cachedInput ?? model.input)) /
      1_000_000

    total =
      regularInputCost +
      cachedInputCost +
      outputCost -
      batchSavings
  }

  return {
    total: Math.max(0, total),
    cacheSavings: Math.max(0, cacheSavings),
    batchSavings: Math.max(0, batchSavings),
  }
}

export function calculateWorkload(
  workload: WorkloadInput,
): WorkloadResult {
  const currentModel = findCurrentModel(workload)
  const current = estimate(workload, currentModel)

  const minimumTier = qualityFloor(workload.quality)

  const candidates = models
    .filter(model => model.tier >= minimumTier)
    .map(model => ({
      model,
      ...estimate(workload, model),
    }))
    .sort((a, b) => a.total - b.total)

  const recommended = candidates[0]

  const chosenModel = recommended
    ? recommended.model
    : currentModel

  const chosen = recommended
    ? recommended
    : {
        model: currentModel,
        ...current,
      }

  const optimizedCost = chosen.total
  const savings = current.total - optimizedCost

  const savingsPercent = current.total > 0
    ? (savings / current.total) * 100
    : 0

  let reason: string

  if (!recommended) {
    reason =
      'No catalogue model meets this quality tier. The current model is retained.'
  } else if (chosenModel.id === currentModel.id) {
    reason =
      'Your current model is the lowest-cost eligible option found for this planning quality tier.'
  } else if (savings > 0) {
    reason =
      `Switching to ${chosenModel.name} lowers estimated cost under the selected planning quality tier.`
  } else if (savings < 0) {
    reason =
      `The selected quality tier increases estimated cost. ${chosenModel.name} is the lowest-cost eligible option found.`
  } else {
    reason =
      `The current model and ${chosenModel.name} have the same estimated cost.`
  }

  return {
    id: workload.id,
    currentModel,
    recommendedModel: chosenModel,
    currentCost: current.total,
    optimizedCost,
    savings,
    savingsPercent,
    cacheSavings: chosen.cacheSavings,
    batchSavings: chosen.batchSavings,
    reason,
    alternatives: candidates.slice(0, 3).map(candidate => ({
      model: candidate.model,
      monthlyCost: candidate.total,
    })),
  }
}

export function calculatePortfolio(workloads: WorkloadInput[]) {
  const results = workloads.map(calculateWorkload)

  const currentSpend = results.reduce(
    (sum, item) => sum + item.currentCost,
    0,
  )

  const optimizedSpend = results.reduce(
    (sum, item) => sum + item.optimizedCost,
    0,
  )

  const monthlySavings = currentSpend - optimizedSpend

  return {
    results,
    currentSpend,
    optimizedSpend,
    monthlySavings,
    annualSavings: monthlySavings * 12,
    savingsPercent: currentSpend > 0
      ? (monthlySavings / currentSpend) * 100
      : 0,
  }
}

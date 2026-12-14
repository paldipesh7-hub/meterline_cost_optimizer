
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
  committed?: string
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
  committedSavings: number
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
  committedSavings: number
}

const COMMITTED_DISCOUNT = 0.20

const toNumber = (value: string): number => {
  const parsed = Number(value)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0
}

const toShare = (value: string): number =>
  Math.min(100, toNumber(value)) / 100

const tokenCost = (tokens: number, rate: number): number =>
  (tokens * rate) / 1_000_000

function findCurrentModel(workload: WorkloadInput): Model {
  const currentModel = models.find(
    model =>
      model.name === workload.model &&
      model.provider === workload.provider,
  )

  if (!currentModel) {
    throw new Error(
      `Model "${workload.model}" was not found for provider "${workload.provider}".`,
    )
  }

  return currentModel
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

/**
 * Deterministic monthly estimate.
 *
 * Allocation order:
 * 1. Batch-eligible requests are separated first.
 * 2. Cache applies only to non-batch input tokens.
 * 3. Meterline committed capacity applies to a percentage
 *    of the remaining non-batch spend.
 *
 * Cache and batch traffic do not overlap.
 * Commitment discount is applied to the remaining
 * post-cache non-batch spend.
 *
 * These are planning assumptions, not a provider quote.
 */
function estimate(
  workload: WorkloadInput,
  model: Model,
): Estimate {
  const requests = toNumber(workload.requests)

  const inputTokens =
    requests * toNumber(workload.inputTokens)

  const outputTokens =
    requests * toNumber(workload.outputTokens)

  const batchShare =
    model.batchDiscount != null
      ? toShare(workload.batch)
      : 0

  const cacheShare =
    model.cachedInput != null
      ? toShare(workload.cache)
      : 0

  const committedShare = toShare(
    workload.committed ?? '0',
  )

  // Batch traffic is separated from normal traffic.
  const batchInputTokens = inputTokens * batchShare
  const batchOutputTokens = outputTokens * batchShare

  const normalInputTokens =
    inputTokens - batchInputTokens

  const normalOutputTokens =
    outputTokens - batchOutputTokens

  // Cache only non-batch input traffic.
  const cachedInputTokens =
    normalInputTokens * cacheShare

  const uncachedInputTokens =
    normalInputTokens - cachedInputTokens

  const cachedInputCost = tokenCost(
    cachedInputTokens,
    model.cachedInput ?? model.input,
  )

  const regularInputCost = tokenCost(
    uncachedInputTokens,
    model.input,
  )

  const regularOutputCost = tokenCost(
    normalOutputTokens,
    model.output,
  )

  const batchBaseCost =
    tokenCost(batchInputTokens, model.input) +
    tokenCost(batchOutputTokens, model.output)

  const batchSavings =
    batchBaseCost * (model.batchDiscount ?? 0)

  const cacheSavings = tokenCost(
    cachedInputTokens,
    model.input - (model.cachedInput ?? model.input),
  )

  const nonBatchCost =
    cachedInputCost +
    regularInputCost +
    regularOutputCost

  // Commitment applies only to the allocated share
  // of remaining non-batch spend.
  const committedSavings =
    nonBatchCost * committedShare * COMMITTED_DISCOUNT

  const total =
    nonBatchCost +
    batchBaseCost -
    batchSavings -
    committedSavings

  return {
    total: Math.max(0, total),
    cacheSavings: Math.max(0, cacheSavings),
    batchSavings: Math.max(0, batchSavings),
    committedSavings: Math.max(0, committedSavings),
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

  const chosen = recommended ?? {
    model: currentModel,
    ...current,
  }

  const optimizedCost = chosen.total
  const savings = current.total - optimizedCost

  const savingsPercent =
    current.total > 0
      ? (savings / current.total) * 100
      : 0

  let reason: string

  if (!recommended) {
    reason =
      'No catalogue model meets this planning quality tier. The current model is retained.'
  } else if (chosen.model.id === currentModel.id) {
    reason =
      'The current model is the lowest-cost eligible option in this planning catalogue.'
  } else if (savings > 0) {
    reason =
      `Switching to ${chosen.model.name} lowers estimated cost under the selected planning quality tier.`
  } else if (savings < 0) {
    reason =
      `The selected quality tier increases estimated cost. ${chosen.model.name} is the lowest-cost eligible option found.`
  } else {
    reason =
      `The current model and ${chosen.model.name} have the same estimated cost.`
  }

  return {
    id: workload.id,
    currentModel,
    recommendedModel: chosen.model,
    currentCost: current.total,
    optimizedCost,
    savings,
    savingsPercent,
    cacheSavings: chosen.cacheSavings,
    batchSavings: chosen.batchSavings,
    committedSavings: chosen.committedSavings,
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
    savingsPercent:
      currentSpend > 0
        ? (monthlySavings / currentSpend) * 100
        : 0,
    cacheSavings: results.reduce(
      (sum, item) => sum + item.cacheSavings,
      0,
    ),
    batchSavings: results.reduce(
      (sum, item) => sum + item.batchSavings,
      0,
    ),
    committedSavings: results.reduce(
      (sum, item) => sum + item.committedSavings,
      0,
    ),
  }
}

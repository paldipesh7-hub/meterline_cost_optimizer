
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
 * Deterministic monthly cost estimate.
 *
 * Discount allocation:
 * 1. Separate batch and non-batch traffic.
 * 2. Apply cache pricing to eligible input tokens.
 * 3. For Anthropic, cache and batch discounts stack:
 *    cache pricing is calculated before the batch discount.
 * 4. For other providers, cache applies only to non-batch
 *    traffic until stacking is verified.
 * 5. Meterline commitment applies only to the eligible
 *    remaining non-batch spend of optimized estimates.
 *
 * Current spend does not include Meterline's commitment
 * discount because it is an optimization offered by Meterline.
 *
 * These are planning estimates, not provider quotes.
 */
function estimate(
  workload: WorkloadInput,
  model: Model,
  applyCommitment: boolean,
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

  const committedShare = applyCommitment
    ? toShare(workload.committed ?? '0')
    : 0

  const batchInputTokens = inputTokens * batchShare
  const batchOutputTokens = outputTokens * batchShare

  const normalInputTokens = inputTokens - batchInputTokens
  const normalOutputTokens = outputTokens - batchOutputTokens

   // Anthropic and OpenAI support cache pricing combined
   // with Batch discounts. Other providers remain non-stacking
   // until their combined pricing rules are verified.
  const cacheAndBatchStack =
    (model.provider === 'Anthropic' ||
      model.provider === 'OpenAI') &&
    model.cachedInput != null &&
    model.batchDiscount != null

  // Cache applies to all input traffic for stacking models.
  // Otherwise it applies only to non-batch input traffic.
  const cachedInputTokens = cacheAndBatchStack
    ? inputTokens * cacheShare
    : normalInputTokens * cacheShare

  const cachedBatchInputTokens = cacheAndBatchStack
    ? batchInputTokens * cacheShare
    : 0

  const cachedNormalInputTokens =
    cachedInputTokens - cachedBatchInputTokens

  const uncachedNormalInputTokens =
    normalInputTokens - cachedNormalInputTokens

  const uncachedBatchInputTokens =
    batchInputTokens - cachedBatchInputTokens

  const cachedInputRate = model.cachedInput ?? model.input

  const normalInputCost =
    tokenCost(cachedNormalInputTokens, cachedInputRate) +
    tokenCost(uncachedNormalInputTokens, model.input)

  const normalOutputCost =
    tokenCost(normalOutputTokens, model.output)

  const batchInputCost =
    tokenCost(cachedBatchInputTokens, cachedInputRate) +
    tokenCost(uncachedBatchInputTokens, model.input)

  const batchOutputCost =
    tokenCost(batchOutputTokens, model.output)

  const nonBatchCost =
    normalInputCost + normalOutputCost

  // Cache savings are calculated before batch savings.
  // This makes the stacking order explicit and avoids
  // counting the same cached tokens twice.
  const cacheSavings = tokenCost(
    cachedInputTokens,
    model.input - cachedInputRate,
  )

  const batchCostAfterCache =
    batchInputCost + batchOutputCost

  const batchSavings =
    batchCostAfterCache * (model.batchDiscount ?? 0)

  // Commitment applies only to the remaining non-batch spend.
  const committedSavings =
    nonBatchCost *
    committedShare *
    COMMITTED_DISCOUNT

  const total =
    nonBatchCost +
    batchCostAfterCache -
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

  // Existing provider discounts are included in current spend.
  // Meterline commitment is excluded from the baseline.
  const current = estimate(workload, currentModel, false)

  const minimumTier = qualityFloor(workload.quality)

  const candidates = models
    .filter(model => model.tier >= minimumTier)
    .map(model => ({
      model,
      ...estimate(workload, model, true),
    }))
    .sort((a, b) => a.total - b.total)

  const recommended = candidates[0]

  const chosen = recommended ?? {
    model: currentModel,
    ...estimate(workload, currentModel, true),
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
  } else if (chosen.model.id === currentModel.id && savings > 0) {
    reason =
      'The current model remains the lowest-cost eligible option after applying available optimization levers.'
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

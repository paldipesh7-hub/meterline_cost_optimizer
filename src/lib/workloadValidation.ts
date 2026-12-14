
import type { WorkloadInput } from './costEngine'

export type ValidationResult = {
  valid: boolean
  errors: string[]
}

const requiredStringFields = [
  'provider',
  'model',
  'task',
  'quality',
] as const

const numericFields = [
  'requests',
  'inputTokens',
  'outputTokens',
  'cache',
  'batch',
] as const

type NumericField = (typeof numericFields)[number]

function isRecord(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value)
  )
}

function validateNumericValue(
  value: unknown,
  field: NumericField,
  errors: string[],
): void {
  if (
    (typeof value !== 'string' && typeof value !== 'number') ||
    String(value).trim() === ''
  ) {
    errors.push(`${field} must be a number.`)
    return
  }

  const number = Number(value)

  if (!Number.isFinite(number) || number < 0) {
    errors.push(`${field} must be a non-negative number.`)
    return
  }

  if (
    (field === 'cache' || field === 'batch') &&
    number > 100
  ) {
    errors.push(`${field} must be between 0 and 100.`)
  }
}

export function validateWorkloadInput(
  workload: WorkloadInput,
): ValidationResult {
  const errors: string[] = []

  if (!workload.provider.trim()) {
    errors.push('Provider is required.')
  }

  if (!workload.model.trim()) {
    errors.push('Model is required.')
  }

  for (const field of numericFields) {
    validateNumericValue(workload[field], field, errors)
  }

  return {
    valid: errors.length === 0,
    errors,
  }
}

/**
 * Validates one structured workload object received
 * from a proposed LLM intake response.
 *
 * This is a validation utility, not a live LLM integration.
 * The caller remains responsible for assigning a unique ID.
 */
export function validateLLMWorkloadOutput(
  output: unknown,
): ValidationResult {
  const errors: string[] = []

  if (!isRecord(output)) {
    return {
      valid: false,
      errors: ['LLM output must be a JSON object.'],
    }
  }

  for (const field of requiredStringFields) {
    const value = output[field]

    if (typeof value !== 'string' || !value.trim()) {
      errors.push(`${field} must be a non-empty string.`)
    }
  }

  for (const field of numericFields) {
    validateNumericValue(output[field], field, errors)
  }

  return {
    valid: errors.length === 0,
    errors,
  }
}

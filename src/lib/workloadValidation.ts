
import type { WorkloadInput } from './costEngine'

export type ValidationResult = {
  valid: boolean
  errors: string[]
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

  const numericFields: Array<keyof WorkloadInput> = [
    'requests',
    'inputTokens',
    'outputTokens',
    'cache',
    'batch',
  ]

  for (const field of numericFields) {
    const value = workload[field]

    if (typeof value !== 'string' || value.trim() === '') {
      errors.push(`${field} is required.`)
      continue
    }

    const number = Number(value)

    if (!Number.isFinite(number) || number < 0) {
      errors.push(`${field} must be a non-negative number.`)
    }
  }

  for (const field of ['cache', 'batch'] as const) {
    const value = Number(workload[field])

    if (Number.isFinite(value) && (value < 0 || value > 100)) {
      errors.push(`${field} must be between 0 and 100.`)
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  }
}


# Testing

## Test framework

Vitest is used for automated unit testing.

Test files:

- `src/test/costEngine.test.ts`
- `src/test/workloadValidation.test.ts`

## Current test coverage

The current automated suite contains **18 passing tests across 2 test files**.

### Cost engine tests — 13 tests

The cost engine test suite checks:

- Positive current monthly cost calculation.
- Non-negative optimized monthly cost.
- Savings calculation consistency.
- Current model pricing calculation.
- Cached input token cost reduction.
- Batch discount calculation.
- Prevention of duplicate cache savings on non-stacking batch traffic.
- Anthropic prompt caching and Batch API discount stacking.
- OpenAI prompt caching and Batch API discount stacking.
- Groq cache and batch discount non-stacking.
- Mistral cache and batch non-stacking under the current conservative modelling assumption.
- Meterline commitment savings applied to optimized estimates, not baseline spend.
- Portfolio-level current spend, optimized spend, and savings aggregation.
- Non-negative cost results under tested scenarios.

### Workload validation tests — 3 tests

The workload validation suite checks:

- Acceptance of a valid manual workload.
- Rejection of negative request counts.
- Rejection of cache or batch percentages above 100.

### LLM-output validation tests — 2 tests

The structured LLM-output validation utility checks:

- Acceptance of valid structured workload output.
- Rejection of malformed output containing missing fields or invalid values.

The validation utility is implemented, but a live LLM intake integration is not currently available. These tests validate the structured output validator, not an actual LLM response from a provider.

## Run tests

```bash
npm test
```

## Additional quality checks

```bash
npm run lint
npx tsc -b --pretty false
npm run build
```

All four checks have passed locally in the current development state. Re-run them after further code changes.

## Continuous integration

GitHub Actions is configured in `.github/workflows/ci.yml`.

The workflow runs:

1. Dependency installation.
2. ESLint.
3. TypeScript type checking.
4. Vitest.
5. Production build.

## Known testing limitations

The current suite validates implemented application logic but is not exhaustive provider-billing validation.

Further tests and verification should cover:

- Zero-token and zero-request workloads.
- Unknown model handling.
- Provider-specific discount eligibility across the complete model catalogue.
- Large token volumes and numerical precision.
- Model-tier eligibility across all quality requirements.
- Cache-write costs, minimum cacheable prompt lengths, and cache retention rules.
- Context-length and regional pricing variations.
- Exact calculation examples independently checked against current official provider pricing.

The Mistral non-stacking test verifies the current conservative engine assumption. It does not establish that Mistral prohibits combining caching and Batch discounts.

A passing test suite confirms the implemented logic for tested cases. It does not establish that every provider billing condition is modelled or that estimated savings are guaranteed.

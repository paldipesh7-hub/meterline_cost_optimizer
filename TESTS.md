
# Testing

## Test framework

Vitest is used for automated unit testing.

Test files:

- `src/test/costEngine.test.ts`
- `src/test/workloadValidation.test.ts`

## Current test coverage

The current automated suite contains **15 passing tests across 2 test files**.

### Cost engine tests — 10 tests

The cost engine test suite checks:

- Positive current monthly cost.
- Non-negative optimized monthly cost.
- Savings calculation consistency.
- Portfolio aggregation.
- Cache and batch savings constraints.
- Additional cost calculation scenarios.

### Workload validation tests — 3 tests

The workload validation suite checks:

- Acceptance of a valid workload.
- Rejection of negative request counts.
- Rejection of cache or batch percentages above 100.

### LLM-output validation tests — 2 tests

The structured LLM-output validation utility checks:

- Acceptance of a valid structured workload output.
- Rejection of malformed output with missing fields and invalid values.

The validation utility is implemented, but a live LLM intake integration is not currently available.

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

## Continuous integration

GitHub Actions is configured in `.github/workflows/ci.yml`.

The workflow runs:

1. Dependency installation.
2. ESLint.
3. TypeScript type checking.
4. Vitest.
5. Production build.

## Known testing limitations

The current suite validates the implemented application logic but is not exhaustive provider-billing validation.

Further tests should cover:

- Cache-only and batch-only workloads.
- Zero-token and zero-request workloads.
- Unknown model handling.
- Provider-specific discount eligibility.
- Large token volumes.
- Model-tier eligibility.
- Exact calculation examples using independently verified provider rates.

A passing test suite confirms the implemented logic for tested cases; it does not establish that every provider billing condition is modelled.

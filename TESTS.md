# Testing

## Test framework

Vitest is used for automated unit tests.

Test files:

- `src/test/costEngine.test.ts`
- `src/test/workloadValidation.test.ts`

## Current test coverage

The current automated suite contains 8 tests across 2 test files.

### Cost engine tests

The existing cost engine suite checks:

- Positive current monthly cost.
- Non-negative optimized monthly cost.
- Savings calculation consistency.
- Portfolio aggregation.
- Cache and batch savings not exceeding current cost.

### Workload validation tests

The validation suite checks:

- Acceptance of a valid workload.
- Rejection of negative request counts.
- Rejection of cache or batch percentages above 100.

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

The current suite is an MVP test suite, not exhaustive provider-billing validation.

Further tests should cover:

- Groq batch/cache precedence.
- Cache-only and batch-only workloads.
- Zero-token and zero-request workloads.
- Unknown model handling.
- Provider-specific discount eligibility.
- Large token volumes.
- Model-tier eligibility.
- Exact calculation examples using independently verified provider rates.

A passing test suite confirms the implemented logic for tested cases; it does not establish that every provider billing condition is modelled.

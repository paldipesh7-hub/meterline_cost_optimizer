# Architecture

## Overview

Meterline is a React and TypeScript application that estimates monthly LLM API spending and compares lower-cost model alternatives.

The current MVP uses a client-side deterministic calculation engine and a local pricing catalogue. It does not send workload data to an external AI API.

## System diagram

```text
User
 |
 v
React + TypeScript UI
 |
 +---- Workload input
 |
 +---- Pricing catalogue
 |       |
 |       v
 |   Model metadata and rates
 |
 v
Workload validation
 |
 v
Deterministic cost engine
 |
 +---- Current cost
 |
 +---- Cache and batch estimates
 |
 +---- Eligible model alternatives
 |
 v
Portfolio aggregation
 |
 v
Results dashboard
```

## Plain-English input to report flow

The current UI provides manual workload input. A user selects a provider and model, enters monthly requests and average token volumes, and specifies task, quality preference, caching share and batch share.

The workload is validated before analysis. The cost engine calculates current spending, evaluates eligible alternatives and aggregates the results into a portfolio summary.

An AI-powered natural-language intake pipeline is not implemented in the current MVP. The interface must not imply that a live AI model is processing user descriptions.

## Technology choices

- React: component-based user interface.
- TypeScript: type safety for workloads, models and calculation results.
- Vite: development server and production build.
- Tailwind CSS: styling.
- Lucide React: interface icons.
- Vitest: automated tests.
- Browser localStorage: persistence of local workload inputs.

These choices keep the MVP lightweight and usable without paid infrastructure.

## Cost and latency bounds

The core calculation is deterministic and runs locally in the browser. It does not incur LLM API charges or external inference latency.

For W workloads and M catalogue models, recommendation evaluation is approximately O(W × M log M), due to sorting eligible candidates for each workload.

The application has no backend dependency for its current calculator flow.

## Scaling towards 10,000 reports per day

The current MVP is not a production report platform. A scalable version could introduce:

1. A stateless API for report calculations.
2. A managed relational database for saved reports.
3. Public report IDs with privacy-safe data.
4. Request validation, rate limits and abuse controls.
5. Background jobs for report generation and email.
6. CDN delivery for static assets.
7. Monitoring for errors, latency and database usage.

The database and API should be introduced only when persistence, sharing and lead-management requirements justify the added operational complexity.

## Security and privacy

Workload data currently stays in the browser and localStorage. Users should avoid entering confidential prompts, API keys or personally identifiable information.

No API keys are required for deterministic calculations. There is no backend lead database or public report storage in this MVP.

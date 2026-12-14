# Model Tiers and Recommendation Method

## Purpose

Meterline uses a simple planning-tier system to identify lower-cost model alternatives. These tiers are heuristics for cost exploration. They are not benchmark rankings, quality guarantees or claims that one model can replace another in every task.

## Tier definitions

| Tier | Meaning | Intended use |
|---|---|---|
| 3 | Frontier-oriented | Workloads where users explicitly require the highest capability category |
| 2 | Balanced | Workloads where a balance between capability and cost is acceptable |
| 1 | Cost-oriented | Workloads where users are willing to evaluate smaller or cheaper models |

## How recommendations work

1. The user selects a current provider and model.
2. The user specifies a quality preference.
3. Meterline maps that preference to a minimum planning tier.
4. Models meeting the minimum tier are evaluated using the same workload volume.
5. The calculator sorts eligible models by estimated monthly cost.
6. The lowest estimated-cost candidate is displayed with alternatives.

The current tier mapping is:

- `Must stay frontier` → Tier 3
- `Good enough is fine` → Tier 2
- Other/default preference → Tier 1

## Important limitations

- Tier placement is a product heuristic, not an objective capability measurement.
- The current implementation does not run live model benchmarks.
- Task type is collected but is not yet used to calculate a task-specific benchmark score.
- Models from different providers may have different latency, context windows, tool-use support, reliability and output quality.
- A cheaper model is not automatically a suitable replacement.
- Users should evaluate candidate models on representative prompts and outputs before production migration.

## Recommendation safeguards

Meterline should be used as a shortlist generator, not an automatic model-switching system.

Before adopting a recommendation, users should:

1. Test representative production prompts.
2. Compare output correctness and consistency.
3. Verify structured-output and tool-calling requirements.
4. Measure latency and throughput.
5. Check context-window requirements.
6. Confirm current provider pricing and availability.
7. Run a limited rollout before switching the full workload.

## Future improvements

A stronger recommendation engine could introduce:

- Task-specific model eligibility.
- Verified benchmark datasets.
- User-defined quality thresholds.
- Latency and throughput constraints.
- Context-window and structured-output requirements.
- Feedback from real production evaluations.

Until those capabilities exist, Meterline deliberately describes tiers as planning heuristics rather than benchmark-backed quality scores.

# Meterline — Product Metrics

## North Star Metric

**Weekly Workloads Analysed (WWA)** is the proposed North Star Metric for Meterline.

It measures the number of distinct LLM workloads users successfully analyse in a seven-day period. A successful analysis means a workload has valid inputs and the application produces a cost estimate and optimization recommendation.

This metric is more meaningful than page views or registrations because it measures the core value delivered by the product: helping users understand and evaluate their LLM spending.

The current application is a client-side MVP. It does not yet have backend analytics or persistent server-side user tracking. Therefore, WWA is a proposed metric and is not currently measured in production.

## Three Supporting Metrics

1. **Workload Completion Rate:** Percentage of started workload configurations that produce a valid cost result. This helps identify friction in the input and calculation flow.

2. **Optimization Opportunity Rate:** Percentage of analysed workloads where the estimated optimized cost is lower than the current estimated cost. This helps evaluate whether the recommendation engine is finding potential savings.

3. **Repeat Analysis Rate:** Percentage of users who return and analyse another workload within seven days. This indicates whether the tool provides enough ongoing value to encourage repeat usage.

These metrics should be calculated from actual product events after analytics instrumentation is implemented.

## Instrumentation Plan

The planned event tracking system will record:

- `workload_started`
- `workload_validated`
- `workload_analysis_completed`
- `recommendation_viewed`
- `workload_reanalysed`

Events should contain anonymous identifiers, timestamps, and non-sensitive workload metadata. They should not contain email addresses, company names, API keys, or other personal information.

A future backend or privacy-conscious analytics service will aggregate these events into weekly product metrics.

## Pivot Threshold

The initial validation target is to achieve a workload completion rate of at least 70% among users who start configuring a workload.

If completion remains below 40% after collecting a meaningful sample of 50 or more workload starts, the team should investigate input complexity, unclear field labels, validation errors, and onboarding friction before investing in additional features.

These are proposed early-stage decision thresholds, not measured results.

## Current Measurement Status

No production analytics have been implemented. There is no verified user count, retention rate, conversion rate, or North Star Metric result yet. These will only be reported after real instrumentation and user activity are available.
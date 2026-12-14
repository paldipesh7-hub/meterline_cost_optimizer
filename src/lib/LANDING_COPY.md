# Product Metrics

## North Star Metric

**Weekly Workloads Analysed**

This measures how many workload analyses users complete in a seven-day period. It reflects whether users find the calculator useful enough to evaluate their LLM workloads.

The metric should count completed analyses, not page views or repeated button clicks from automated traffic.

## Supporting metrics

### 1. Analysis completion rate

Completed workload analyses divided by calculator sessions started.

This indicates whether users can understand and complete the workload input flow.

### 2. Results engagement rate

Users who reach the results screen and interact with a recommendation divided by completed analyses.

This indicates whether the cost comparison is useful after calculation.

### 3. Return usage rate

Users who complete another analysis in a later session divided by users who completed an initial analysis.

This indicates whether the product provides recurring value.

## Instrumentation plan

A future analytics implementation could record:

- `calculator_started`
- `workload_added`
- `analysis_completed`
- `recommendation_viewed`
- `report_shared`
- `return_analysis_completed`

Events should avoid collecting raw prompts, API keys, email addresses or confidential workload details.

The current MVP does not have a production analytics pipeline. Metrics must not be presented as measured until instrumentation exists.

## Initial measurement

During early testing, use privacy-conscious manual observations and voluntary user feedback. Establish a baseline before setting growth targets.

## Pivot threshold

After at least 100 qualified calculator sessions, investigate a product or positioning change if fewer than 15% complete an analysis, or if repeated feedback shows that recommendations are not trusted or actionable.

A low completion rate should first trigger usability investigation rather than an automatic product pivot.

## Data integrity

Do not fabricate traffic, conversion rates, returning users or savings outcomes. Separate measured metrics from assumptions and targets.

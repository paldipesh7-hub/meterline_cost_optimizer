# Prompts and AI Integration

## Current implementation status

The current Meterline MVP does not call an external LLM API. Workload analysis is performed by deterministic TypeScript functions.

The application must not describe its current calculator as AI-powered inference.

## Planned natural-language intake

A future version may accept descriptions such as:

> We process 50,000 support requests per month. Each request uses around 2,000 input tokens and 300 output tokens. Most requests can use a smaller model.

The intake layer should convert the description into a proposed workload object for user review.

## Proposed extraction schema

```json
{
  "provider": "OpenAI",
  "model": "GPT-6 Luna",
  "requests": "50000",
  "inputTokens": "2000",
  "outputTokens": "300",
  "task": "chat",
  "quality": "Good enough is fine",
  "cache": "0",
  "batch": "0"
}
```

This is an illustrative schema example, not evidence of a working AI integration.

## Proposed system prompt

You convert plain-English LLM workload descriptions into structured workload data.

Rules:

1. Extract only information explicitly provided by the user.
2. Never invent a provider, model, token count or request volume.
3. Use null for unknown values.
4. Keep numeric values non-negative.
5. Express cache and batch shares as percentages from 0 to 100.
6. Do not calculate costs or recommend prices.
7. Return valid JSON only.
8. Ask for clarification when required fields are missing.
9. Never infer that a workload is safe to downgrade based only on its description.

## Validation and fallback

Any future AI-generated object must pass the same workload validation as manual input.

Invalid JSON, missing fields, unsupported model names, negative numbers and percentages outside the permitted range must be rejected.

Users should always be able to edit extracted values or enter workloads manually.

## Failure scenarios to test

- Empty descriptions.
- Ambiguous request volumes.
- Missing token counts.
- Unknown providers.
- Unsupported model names.
- Negative values.
- Cache shares above 100%.
- Malformed JSON.
- Timeout or API errors.

## Cost and security considerations

A future AI integration must have a documented free-tier or paid-cost policy, request limits, server-side secret handling and abuse protection.

The current MVP requires no external AI API key and incurs no inference cost.

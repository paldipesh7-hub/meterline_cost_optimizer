\# Pricing Sources



\## Purpose



Meterline uses a deterministic pricing catalogue to estimate monthly LLM token costs. All prices are represented in USD per 1 million tokens.



\*\*Catalogue snapshot:\*\* 14 December 2026  

\*\*Source file:\*\* `src/data/pricing.ts`



These are planning estimates, not guaranteed provider quotes or invoices.



\## Official pricing references



| Provider | Official source | Pricing coverage |

|---|---|---|

| OpenAI | https://developers.openai.com/api/docs/pricing | Model input, output, cached input and Batch API pricing |

| Anthropic | https://platform.claude.com/docs/en/about-claude/pricing | Standard input/output, prompt caching and Message Batches |

| Google | https://cloud.google.com/model-garden/pricing | Global endpoint pricing and cached input where listed |

| Mistral | https://docs.mistral.ai/inference/pricing | Model input/output, cached input where listed and Batch API |

| DeepSeek | https://api-docs.deepseek.com/quick\_start/pricing | Peak/off-peak input, output and cached input |

| Groq | https://console.groq.com/docs/models | Hosted open-weight model pricing |

| Groq Batch | https://console.groq.com/docs/batch | Batch availability and discount rules |



\## Catalogue conventions



\- Input and output prices are stored separately.

\- `cachedInput` is optional. If no cached-input price is recorded, the calculator does not assume a cache discount.

\- `batchDiscount` is optional. If no batch discount is recorded, the calculator does not assume a batch discount.

\- Batch discounts are represented as a fraction. For example, `0.5` means a 50% discount.

\- Model tier values are planning heuristics, not benchmark scores.

\- Provider prices and model availability can change. The snapshot must be reviewed before being used for a real purchasing decision.



\## Calculation assumptions and limitations



1\. Monthly token volume is calculated from monthly request count multiplied by average input and output tokens per request.

2\. Cache share applies to input tokens only.

3\. Batch share represents the percentage of workload traffic eligible for batch processing.

4\. Batch and caching discounts are not assumed to stack for Groq. Batch traffic takes precedence in the estimate.

5\. Cache-write costs, minimum cacheable prompt lengths, retention fees and other provider-specific conditions are not fully modelled.

6\. Some providers apply different rates based on context length, region, endpoint, service tier or token type. These differences may not be reflected in the estimate.

7\. The catalogue does not include taxes, currency conversion, infrastructure charges, retries, tool calls or application-level overhead.

8\. Google pricing can change on scheduled dates. The current snapshot must not be treated as valid indefinitely.

9\. A displayed saving is a modelled estimate, not a guaranteed saving. Validate recommendations with representative workloads before switching production traffic.



\## Updating the catalogue



When updating prices:



1\. Open the provider's official pricing documentation.

2\. Confirm the exact model identifier and availability.

3\. Verify input, output and cached-input rates separately.

4\. Verify batch eligibility and discount rules.

5\. Update `src/data/pricing.ts`.

6\. Update this document's snapshot date and relevant notes.

7\. Run `npm test` and `npm run build`.



\## Disclaimer



Meterline is an estimation and decision-support tool. Provider prices and billing conditions can change without notice. Users should verify current pricing with the provider before making production or procurement decisions.




# Pricing Sources

## Purpose

Meterline uses a deterministic pricing catalogue to estimate monthly LLM token costs. All prices are represented in USD per 1 million tokens.

**Catalogue snapshot:** 14 December 2026  
**Source file:** `src/data/pricing.ts`

These are planning estimates, not guaranteed provider quotes or invoices. The catalogue uses selected model rates and does not represent every endpoint, service tier, region, or billing condition.

## Official pricing references

| Provider | Official source | Pricing coverage |
|---|---|---|
| OpenAI | https://developers.openai.com/api/docs/pricing | Standard input/output, cached input, Batch pricing and other processing options |
| Anthropic | https://platform.claude.com/docs/en/about-claude/pricing | Standard input/output, prompt caching and Message Batches |
| Anthropic Batch | https://platform.claude.com/docs/en/build-with-claude/batch-processing | Batch eligibility and cache + Batch discount interaction |
| Google Cloud Model Garden | https://cloud.google.com/model-garden/pricing | Model Garden global and non-global endpoint pricing, cached input and Batch/Flex rates where listed |
| Mistral | https://docs.mistral.ai/inference/pricing | Model input/output, cached input and pricing by model |
| Mistral Batch | https://docs.mistral.ai/inference/batch-processing | Batch availability and 50% discount |
| DeepSeek | https://api-docs.deepseek.com/quick_start/pricing | Peak/off-peak input, output and cached-input pricing |
| Groq Models | https://console.groq.com/docs/models | Hosted open-weight model pricing |
| Groq Batch | https://console.groq.com/docs/batch | Batch availability, 50% discount and non-stacking rules |
| Groq Prompt Caching | https://console.groq.com/docs/prompt-caching | Prompt caching behaviour and interaction with Batch |

## Catalogue conventions

- Input and output prices are stored separately.
- `cachedInput` is optional. If no cached-input price is recorded, the calculator does not assume a cache discount.
- `batchDiscount` is optional. If no batch discount is recorded, the calculator does not assume a batch discount.
- Batch discounts are represented as a fraction. For example, `0.5` means a 50% discount.
- Model tier values are planning heuristics, not benchmark scores or independently verified quality rankings.
- The catalogue uses selected rates rather than every possible provider pricing configuration.
- Provider prices and model availability can change. The snapshot must be reviewed before being used for a real purchasing decision.

## Discount interaction assumptions

The calculator does not apply one universal stacking rule to every provider.

### OpenAI

The catalogue models prompt caching and Batch pricing together for the listed models. OpenAI publishes separate Batch pricing, including cached-input rates. The engine applies the corresponding cached-input rate and Batch discount to eligible traffic.

### Anthropic

Anthropic documents that prompt-caching and Message Batches discounts can stack. The calculator models this combination for eligible cached batch traffic.

Cache hits within asynchronous batches are best-effort and are not guaranteed. Actual savings depend on cache-hit behaviour.

### Groq

Groq explicitly states that the Batch discount does not stack with the prompt-caching discount. Batch traffic is therefore priced using the Batch discount without applying an additional cache discount.

### Mistral

The current engine conservatively treats cache and Batch discounts as non-stacking for Mistral batch traffic. This is a modelling assumption pending explicit verification of the combined pricing behaviour; it should not be interpreted as a confirmed provider restriction.

### Google

The current catalogue records cached-input prices for selected Google models but does not currently model Google Batch/Flex discounts. The official Model Garden pricing page lists separate Batch/Flex rates for eligible models. These are not automatically included in the current estimate.

### DeepSeek

The current catalogue uses the listed peak rates for the selected models. DeepSeek also publishes lower off-peak rates. The calculator does not dynamically change prices based on the time of a request, so actual off-peak spend may be lower than the estimate.

## Calculation assumptions and limitations

1. Monthly token volume is calculated from monthly request count multiplied by average input and output tokens per request.
2. Cache share applies to input tokens only.
3. Batch share represents the percentage of workload traffic eligible for batch processing.
4. Cache and Batch interactions follow the provider-specific assumptions documented above.
5. The calculator does not fully model cache-write costs, minimum cacheable prompt lengths, cache retention fees, or every provider-specific cache condition.
6. Some providers apply different rates based on context length, region, endpoint, service tier, token type, or processing mode. These differences may not be reflected in the estimate.
7. Google Cloud Model Garden pricing is not interchangeable with every Google Gemini API pricing configuration. The catalogue specifically references Model Garden rates.
8. The selected Gemini 3.6 Flash Model Garden rates of $1.35 input and $6.75 output per million tokens are listed through 31 December 2026. The official page lists higher rates beginning 1 January 2027. The current snapshot must therefore be reviewed before that date.
9. DeepSeek peak/off-peak rate differences are not dynamically calculated. Peak rates are used as the catalogue basis.
10. The catalogue does not include taxes, currency conversion, infrastructure charges, retries, tool calls, or application-level overhead.
11. A displayed saving is a modelled estimate, not a guaranteed saving. Validate recommendations with representative workloads before switching production traffic.

## Updating the catalogue

When updating prices:

1. Open the provider's official pricing documentation.
2. Confirm the exact model identifier and availability.
3. Verify input, output, and cached-input rates separately.
4. Verify batch eligibility and discount interaction rules.
5. Check whether prices vary by context length, region, endpoint, service tier, or time.
6. Update `src/data/pricing.ts`.
7. Update this document's snapshot date and relevant notes.
8. Review affected calculation assumptions and tests.
9. Run `npm test`, `npm run lint`, `npx tsc -b --pretty false`, and `npm run build`.

## Disclaimer

Meterline is an estimation and decision-support tool. Provider prices, model availability, and billing conditions can change without notice. The calculator uses a simplified representation of selected pricing rules and does not guarantee invoice-level accuracy. Users should verify current pricing and eligibility with the provider before making production or procurement decisions.
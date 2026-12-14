# Customer Research — Synthetic Indian User Personas

> **Research disclosure:** The following three profiles are fictional, illustrative customer personas created to explore possible user needs for Meterline. They are not real individuals, actual interviews, verified customer statements, or measured API spending. Any dialogue-style statements are hypothetical examples, not direct quotes.

## Persona 1 — Aarav Mehta

**Profile:** Backend Engineer  
**Location:** Bengaluru, India  
**Company stage:** Early-stage SaaS startup  
**Illustrative monthly LLM spend:** ₹25,000–₹50,000 (hypothetical scenario)  
**Primary use case:** Customer-support automation and text classification.

### Scenario and possible challenges

Aarav represents a backend engineer working on a SaaS application that uses LLM APIs to answer customer questions and classify support tickets. The application initially uses a capable general-purpose model for most requests because the engineering team wants consistent output quality.

As request volume grows, the API bill becomes more noticeable. Simple classification tasks and repetitive support questions may not require the same model capability as complex customer queries. However, changing models without understanding quality trade-offs creates engineering risk.

A tool like Meterline could help this persona compare the current model with cheaper alternatives, estimate the effect of caching repeated system instructions, and identify requests suitable for batch processing.

### Hypothetical user statements

- "I would want to know which requests actually need the expensive model."
- "Cost reduction is useful, but I cannot compromise customer-support quality."
- "I would prefer seeing the estimated savings before changing the production model."

### Potential product insight

Meterline should explain why a model is recommended, show the expected cost difference, and let engineers review alternatives instead of automatically replacing their existing model.

---

## Persona 2 — Priya Sharma

**Profile:** Founder  
**Location:** Pune, India  
**Company stage:** Small AI product startup  
**Illustrative monthly LLM spend:** ₹50,000–₹1,00,000 (hypothetical scenario)  
**Primary use case:** AI-powered document processing and summarisation.

### Scenario and possible challenges

Priya represents a founder building a product that processes documents and generates summaries for business customers. LLM API usage is an important part of the product's operating expenses.

As the number of customers grows, API spending becomes harder to predict. The founder needs to understand how model choice, input size, output length, and request volume affect monthly expenses.

A cost estimation tool could help Priya compare different model configurations before committing to a larger workload. Annual savings projections could also help with budgeting and pricing decisions.

### Hypothetical user statements

- "I need to understand how much API usage could cost as our customer base grows."
- "A monthly estimate is useful, but I also want an annual projection."
- "I would not trust a savings figure unless the assumptions behind it were visible."

### Potential product insight

Meterline should make its assumptions transparent, provide monthly and annual estimates, and distinguish estimated savings from guaranteed commercial discounts.

---

## Persona 3 — Rohan Desai

**Profile:** Machine Learning Engineer  
**Location:** Mumbai, India  
**Company stage:** Growing technology company  
**Illustrative monthly LLM spend:** ₹1,00,000–₹2,00,000 (hypothetical scenario)  
**Primary use case:** Retrieval-augmented generation, internal knowledge assistants, and multi-step workflows.

### Scenario and possible challenges

Rohan represents an ML engineer responsible for LLM infrastructure in a growing technology company. His workloads include retrieval-augmented generation, repeated system prompts, document summarisation, and multi-step processing.

Different requests have different quality and latency requirements. Some tasks may be suitable for smaller models, while others require stronger reasoning capabilities. Repeated prefixes may create opportunities for prompt caching, and non-urgent workloads may qualify for batch processing.

A useful cost optimizer should therefore evaluate individual workload lines rather than recommending one cheaper model for everything.

### Hypothetical user statements

- "A single model is not necessarily the right choice for every task."
- "I would like to see caching and batch savings separately."
- "The quality trade-off matters as much as the price difference."

### Potential product insight

Meterline should provide per-workload recommendations, explain optimization order, and avoid counting overlapping savings twice.

---

## Research Limitations and Next Steps

These personas are product-design assumptions, not evidence of customer demand. Their locations, roles, company stages, spending bands, and hypothetical statements have not been independently verified.

No real customer interviews are claimed in this document. The required three real conversations remain pending.

The next validation step is to speak with developers, founders, or engineering leads who personally use paid LLM APIs. Their actual feedback should be recorded separately, with permission, including their role, company stage, approximate spending, direct statements, surprising observations, and resulting product changes.

Until those conversations happen, these personas should only guide feature prioritisation and interview preparation.
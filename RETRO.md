# Meterline — Project Retrospective

## 1. What was the hardest bug you encountered, and how did you debug it?

One of the most important engineering challenges was making the cost calculation logic consistent when multiple optimization mechanisms were enabled together.

Caching and batch processing can both reduce LLM API costs, but applying both discounts to the same traffic without a clear allocation rule can overstate savings. This is especially risky in a cost optimizer because the primary purpose of the application is to provide trustworthy estimates.

I addressed this by reviewing the cost calculation flow and separating batch-eligible traffic from normal traffic. Cache savings are calculated only on non-batch input tokens, while batch discounts are calculated independently. The committed-capacity discount is applied to the remaining eligible non-batch spend as a planning assumption.

I also strengthened the automated tests. The final test suite contains 13 tests across cost calculation and workload validation. The tests cover cost calculations, discount behavior, portfolio totals, non-negative estimates, and validation rules.

The main lesson was that financial calculations need explicit assumptions and tests for interactions between features, not just tests for individual functions.

## 2. What was one decision you reversed, and why?

An important product decision was to avoid making the cost optimizer dependent on an external AI service.

The initial assignment concept included plain-English workload intake, where a user could describe their LLM usage and receive structured workload fields. However, a reliable implementation would require an AI integration, API key protection, request limits, error handling, and a manual fallback.

Given the strict zero-budget constraint and limited development time, I prioritized the deterministic cost engine and manual workload entry instead.

This changed the implementation scope. The application can still estimate costs without an external model, and its core calculation logic remains predictable and testable.

The trade-off is that the AI intake feature is not implemented in the current MVP. I documented the planned prompt and validation design separately rather than presenting a placeholder as a working AI feature.

This reinforced the importance of prioritizing a reliable core product over adding features that cannot be implemented and supported properly within the available constraints.

## 3. How did your prompts evolve? Describe a breaking input and the fix.

The planned AI intake workflow was designed around converting plain-English workload descriptions into structured JSON.

The intended workflow includes extracting the provider, model, monthly requests, average input and output tokens, task type, quality preference, cache share, and batch share.

A critical breaking input would be an ambiguous description such as:

"I run around ten thousand requests every month, mostly summaries, and sometimes I use caching."

This description does not provide an exact token count, model, provider, or cache percentage. Treating missing information as a known value would create misleading estimates.

The planned fix is to require a schema-validated response, distinguish inferred values from user-confirmed values, and request clarification for missing essential fields. Invalid or incomplete output should return the user to manual workload entry.

However, live prompt iterations and AI integration were not completed in this MVP. I did not run real model-based prompt experiments or claim that this workflow has been validated against live AI responses.

The lesson is that structured output validation and honest uncertainty handling matter more than simply asking an LLM to return JSON.

## 4. How did you use AI coding tools? What did you not trust? What is one error you caught?

I used ChatGPT as a development assistant for architecture discussions, TypeScript implementation guidance, test design, documentation drafting, and debugging support.

I used the assistant to review the cost engine's treatment of batch discounts, cached input tokens, and committed-capacity assumptions. I also used it to prepare complete file replacements and to interpret terminal output during development.

I did not treat generated code, pricing assumptions, or documentation as automatically correct. I reviewed the code in VS Code and ran the project's test, lint, TypeScript, and production build commands.

One important issue identified during review was the risk of applying cache and batch savings to overlapping traffic. The calculation was revised to allocate batch traffic separately before calculating cache savings on the remaining traffic.

I also treated the proposed 20% committed-capacity discount as an explicit planning assumption rather than a verified commercial offer.

The main lesson was to use AI to accelerate implementation while retaining responsibility for testing, technical decisions, and truthful product claims.

## 5. Rate yourself from 1–10 in each area and explain why.

**Product thinking: 7/10**

I identified the target audience as engineers and early-stage founders who need better visibility into LLM API spending. I prioritized the core cost estimation experience and documented the business model and go-to-market assumptions. However, real customer interviews and product analytics are still pending.

**Engineering: 7/10**

I implemented a React and TypeScript application, a deterministic cost engine, local persistence, input validation, automated tests, and GitHub Actions CI. The application is deployed through GitHub Pages. Backend services, lead capture, and public report sharing remain incomplete.

**AI judgment: 8/10**

I kept deterministic calculations separate from AI-generated content and did not claim that an unimplemented AI intake feature was operational. I also recognized the importance of validation, privacy, and manual fallback.

**Execution and discipline: 7/10**

I used incremental development, maintained Git commits, ran automated checks, and deployed the frontend within the available time. Some assignment deliverables and product features remain unfinished, so the project is not yet a complete implementation of every requirement.

**Overall: 7/10**

The project demonstrates a working frontend MVP with tested cost calculations and a deployed application. The next priority is to validate pricing assumptions, obtain real user feedback, and implement the missing backend and sharing capabilities.
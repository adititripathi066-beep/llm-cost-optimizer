# Prompts and Workload Analysis

## Current workload intake
The user enters a plain-language workload description and an estimated monthly input-token count. The backend validates the request and returns a set of predefined recommendations.

## Current recommendation examples
- Consider prompt caching for repeated queries.
- Compare model costs before selecting a provider.
- Use batch processing for non-urgent workloads.

## Important distinction
The current implementation does not send the workload description to an LLM for classification or prompt rewriting. The recommendations are rule-based/static and should not be described as AI-generated.

## Future prompt design
A future LLM-powered intake could extract:
- Workload category and task complexity
- Estimated input/output token distribution
- Latency and quality requirements
- Repeated-context/cache suitability
- Batch-processing suitability
- Data sensitivity and provider constraints

Any future model-generated result should be validated and shown with its assumptions.

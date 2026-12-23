# Unit Economics

## Current status
Meterline is a prototype/demo. It does not currently have verified paying customers, production revenue, or measured customer acquisition costs.

## Cost-estimation logic
The backend estimates model cost using configured input and output prices per million tokens. The optimization result compares the lowest and highest estimates among the configured entries.

## Example
For 1,000,000 input tokens and 500,000 output tokens, the configured table produced:
- Lowest estimate: $0.25 (Mistral Small)
- Highest estimate: $2.80 (Claude 3.5 Haiku)
- Difference: $2.55

This is a comparison between configured reference entries, not guaranteed savings or measured customer savings.

## Business metrics not yet established
- Revenue and gross margin
- Hosting and infrastructure cost at production scale
- Customer acquisition cost
- Conversion and retention
- Average revenue per account
- Verified savings per customer

These should be measured before making business or profitability claims.

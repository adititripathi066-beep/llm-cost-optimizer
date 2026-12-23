# Pricing Sources and Assumptions

## Current status
The application currently uses a small in-repository reference-price table for six model/provider entries. These values are illustrative configuration data used to demonstrate the cost-comparison flow. They are **not live-verified prices** and are not fetched from provider APIs.

## Configured reference entries
| Provider | Model | Input price field | Output price field |
|---|---|---:|---:|
| OpenAI | GPT-4o mini | 0.15 | 0.60 |
| Anthropic | Claude 3.5 Haiku | 0.80 | 4.00 |
| Google | Gemini 2.0 Flash | 0.10 | 0.40 |
| Meta | Llama 3.3 70B | 0.50 | 0.50 |
| Mistral | Mistral Small | 0.10 | 0.30 |
| DeepSeek | DeepSeek V3 | 0.27 | 1.10 |

The configured values are treated by the application as USD per one million tokens for the corresponding input/output fields.

## Calculation
Estimated cost = (input tokens / 1,000,000 × input price) + (output tokens / 1,000,000 × output price).

## Production requirement
Before using this tool for purchasing or production decisions, replace the illustrative values with current prices from each provider's official pricing documentation, record the retrieval date, and account for model/version, region, cached tokens, batch tiers, and other applicable billing rules.

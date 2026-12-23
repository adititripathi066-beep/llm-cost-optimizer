# Model and Provider Reference

## Current configured entries
The application currently compares six configured model entries:
- OpenAI – GPT-4o mini
- Anthropic – Claude 3.5 Haiku
- Google – Gemini 2.0 Flash
- Meta – Llama 3.3 70B
- Mistral – Mistral Small
- DeepSeek – DeepSeek V3

The provider table also contains qualitative speed and quality labels used for display.

## How selection works
The optimization endpoint estimates each configured model's cost for the supplied input/output token counts, then sorts the estimates from lowest to highest. The lowest configured estimate is returned as the recommended option.

## Limitations
- These are configured comparison entries, not live provider connections.
- Prices are illustrative reference values, not verified current prices.
- The cheapest estimate does not automatically mean the best quality, latency, privacy or availability.
- A production recommender should include task quality, latency, context window, data handling, region and provider availability constraints.

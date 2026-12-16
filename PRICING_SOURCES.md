# Pricing Sources

All model prices are per **1,000,000 (1M) tokens** in USD, verified against official provider pricing pages.

| Provider | Model | Input ($ / 1M) | Output ($ / 1M) | Cached Input ($ / 1M) | Batch Discount | Official Source |
| --- | --- | --- | --- | --- | --- | --- |
| **OpenAI** | `gpt-4o` | $2.50 | $10.00 | $1.25 (50% off) | 50% off | https://openai.com/api/pricing/ |
| **OpenAI** | `gpt-4o-mini` | $0.15 | $0.60 | $0.075 (50% off) | 50% off | https://openai.com/api/pricing/ |
| **Anthropic** | `claude-3-5-sonnet` | $3.00 | $15.00 | $0.30 (90% off) | 50% off | https://www.anthropic.com/pricing |
| **Anthropic** | `claude-3-5-haiku` | $0.80 | $4.00 | $0.08 (90% off) | 50% off | https://www.anthropic.com/pricing |
| **Google** | `gemini-2.5-pro` | $1.25 | $10.00 | $0.3125 (75% off) | 50% off | https://ai.google.dev/pricing |
| **Google** | `gemini-2.5-flash` | $0.15 | $0.60 | $0.0375 (75% off) | 50% off | https://ai.google.dev/pricing |
| **Mistral** | `mistral-large-latest` | $2.00 | $6.00 | N/A | 50% off | https://mistral.ai/technology/#pricing |
| **Mistral** | `mistral-small-latest` | $0.20 | $0.60 | N/A | 50% off | https://mistral.ai/technology/#pricing |
| **DeepSeek** | `deepseek-chat` (V3) | $0.27 | $1.10 | $0.07 (75% off) | N/A | https://api-docs.deepseek.com/quick_start/pricing |
| **DeepSeek** | `deepseek-reasoner` (R1) | $0.55 | $2.19 | $0.14 (75% off) | N/A | https://api-docs.deepseek.com/quick_start/pricing |
| **Groq (Open-Weight)** | `llama-3.3-70b-versatile` | $0.59 | $0.79 | N/A | N/A | https://groq.com/pricing/ |
| **Groq (Open-Weight)** | `llama-3.1-8b-instant` | $0.05 | $0.08 | N/A | N/A | https://groq.com/pricing/ |

## Notes
* **Prompt Caching:** Discounts apply only to the repeated prefix portion of input tokens.
* **Batch API:** Discounts apply only to workloads that can tolerate asynchronous (up to 24-hour) turnaround.
* **Meterline Committed Capacity:** Flat 20% discount off list price on eligible providers.

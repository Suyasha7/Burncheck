# Model Quality Tiers

Burncheck groups models into three quality tiers so that cost-saving recommendations never downgrade a workload below its required capability.

## Tier Definitions

### 1. Frontier (`frontier`)
* **Best for:** Complex multi-step reasoning, architecture design, nuanced code generation, high-stakes legal/medical synthesis.
* **Models:**
  * OpenAI `gpt-4o`
  * Anthropic `claude-3-5-sonnet`
  * Google `gemini-2.5-pro`
  * Mistral `mistral-large-latest`
  * DeepSeek `deepseek-reasoner`

### 2. Balanced (`balanced`)
* **Best for:** Customer support chat, RAG Q&A, structured JSON extraction, summarization, standard code assistance.
* **Models:**
  * OpenAI `gpt-4o-mini`
  * Anthropic `claude-3-5-haiku`
  * Google `gemini-2.5-flash`
  * DeepSeek `deepseek-chat`
  * Groq `llama-3.3-70b-versatile`

### 3. Fast / Economy (`economy`)
* **Best for:** High-volume classification, ticket tagging, sentiment analysis, simple routing, entity extraction.
* **Models:**
  * Groq `llama-3.1-8b-instant`
  * Mistral `mistral-small-latest`
  * Google `gemini-2.5-flash`
  * OpenAI `gpt-4o-mini`

## References
* Artificial Analysis LLM Leaderboard: https://artificialanalysis.ai/leaderboards/models
* LMSYS Chatbot Arena: https://lmarena.ai/

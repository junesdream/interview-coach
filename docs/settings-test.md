# Settings test: temperature
Model: openai/gpt-5-mini · Max tokens 4000 · Reasoning effort medium · same question

| Temperature | Result |
|---|---|
| 0.0 | coherent, grouped by level |
| 2.0 | coherent, grouped by topic |

Finding: no real difference. At 2.0 a normal model would produce nonsense.
→ gpt-5-mini (reasoning model) most likely ignores temperature.
Reasoning effort is the more useful setting for this model.
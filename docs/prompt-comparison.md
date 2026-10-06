# Prompt comparison
Input: Technical · Java Backend Developer · "Give me interview questions about Spring Boot"

| Technique | Length | Format | Useful? (1-5) | Note |
|---|---|---|---|---|
| Zero-shot | long  | numbered list: short answer + key points; ends with follow-up offer | 4  | good content, but very detailed, no own structure defined |
| Few-shot | short | copies the example format "Question: … Good answer: …" as plain text | 4 | shortest; few-shot controls the format; no markdown structure |
| Chain-of-Thought | long | visible steps: 1. key skills → 2. three questions + "skill tested" → 3. why asked | 4 | transparent reasoning, but switches to interviewer view ("what to listen for") |
| Persona (strict) | very long | per question: strong answer / follow-ups / weak answer | 3 | strict tone works, but writes FOR an interviewer, not for the candidate (role confusion) |
| Structured output | long | exactly Question / Ideal answer / Common mistakes / Tip per question | 5 | most consistent, best for learning |


Best: Structured output, because the format is predictable and fits interview practice.
Problem found: Persona prompt does not say who the user is → model advises the interviewer.
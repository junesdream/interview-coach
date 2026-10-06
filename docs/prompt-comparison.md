# Prompt comparison

# Round 1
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

---

# Round 2
Changes vs. round 1:
- LENGTH_RULE added to all prompts ("Keep the whole answer under 250 words.")
- Persona prompt fixed: "The user is the candidate. Speak directly to the candidate."

Input: same as round 1

| Technique | Length | Format | Useful? (1-5) | Change vs. round 1 |
|---|---|---|---|---|
| Zero-shot | short | 3 questions + one key-point bullet each + tip | 4 | much shorter, no follow-up offer |
| Few-shot | short | numbered "Question: … Good answer: …" | 4 | almost the same (was already short) |
| Chain-of-Thought | medium | same 3 visible steps, but compact | 4 | shorter, still interviewer view |
| Persona (strict) | short | speaks to the candidate, weak answer per question | 4 | ✅ role fixed (was 3); questions harder (e.g. Kubernetes) |
| Structured output | short | ONE block for all 3 questions (not per question) | 4 | side effect: length limit merged the sections (was 5) |

Result:
- LENGTH_RULE worked: all answers shorter, no "If you want, I can…" offers
- Persona fix worked: model now talks to the candidate
- Trade-off: shorter limit made Structured output less clear
  → idea: "Repeat this format for each question."
Best: Persona (round 2) for mock-interview practice, Structured output for learning.
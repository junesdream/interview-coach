# Level and tone test (Easy 4 + Easy 7)
Changes: LEVEL_RULE (seniority) and STYLE_RULE (tone) appended to every system prompt.

## Test 1: Conflict test (Persona + Junior + friendly, with job description)
Result: questions still very hard (pgvector, AWS, streaming APIs), tone not friendly.
Finding: the Persona prompt ("strict", "challenging questions") overrides level and tone
→ conflicting instructions in one system prompt; the persona wins.

## Test 2: Seniority and tone
Same for all: Zero-shot · gpt-5-mini · Technical · Java Backend Developer ·
no job description · "Ask me one question about Spring Boot." · new interview each time

| # | Seniority | Tone | Question (short) | Result |
|---|---|---|---|---|
| 1 | Junior | neutral | What does @SpringBootApplication do, which 3 annotations does it combine? | easy, basic knowledge |
| 2 | Senior | neutral | Build, register and test a custom auto-configuration with conditions | hard, deep knowledge |
| 3 | Mid | friendly | How does auto-configuration work + 2 ways to disable it | medium |
| 4 | Mid | strict | How does auto-configuration work + 2 ways to disable it | medium, almost the same as 3 |

## Results
- ✅ Seniority works: clear difficulty difference between Junior and Senior.
- ⚠️ Tone is not visible: friendly and strict gave almost the same question.
  A single question has no room for tone; tone would show in the feedback
  after the candidate answers.
- ⚠️ Persona + friendly is a conflict: the persona prompt wins.

## Possible improvements
- Test tone with a feedback turn (answer the question, compare the feedback).
- Remove "strict" from the Persona prompt, or warn the user about the conflict.
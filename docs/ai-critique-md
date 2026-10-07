# AI critique (Easy 1)
Tool: Claude Code · Prompt: "Critique this project (app.py, prompts.py, guard.py)
from three sides: usability, security, prompt engineering. Max 3 points per side.
Do not change any files."

## Critique (summary)

### Usability
1. Changing a setting mid-chat silently changes the interviewer.
2. No "Start interview" button – the user has to ask for the first question.
3. Errors: empty answer from the model can break the next request;
   missing API key shows a traceback.

### Security
1. Keyword blocklist is easy to bypass and can block real job ads.
2. Role goes straight into the system prompt (highest trust).
3. Developer settings and the full system prompt are visible to every user;
   no limit on chat history length (cost).

### Prompt engineering
1. Most prompts do not describe a multi-turn interview
   ("ask one question, wait, then give feedback").
2. Few-shot examples are weak (only two short ones).
3. Job description is sent, but the model is never told to use it;
   temperature probably has no effect on gpt-5 models.

## My decision
- Fixed: empty answer is caught (reasoning tokens can use up max_tokens)
- Fixed: model is told to base questions on the job description
- Not fixed (known limitations): blocklist bypass, role in system prompt,
  developer settings visible to everyone, no limit on chat history
- Confirms my own finding: temperature has no effect (see settings-test.md)
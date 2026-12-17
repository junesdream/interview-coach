TECHNICAL = """| Criterion | What a strong answer shows | What a weak answer shows | Score (1-5) |
|---|---|---|---|
| Language & stack fundamentals | Correct use of the main language/tools of the target role | Unsure of basics, confuses concepts | 1-5 |
| Design & architecture | Clear structure, separation of concerns, concrete examples | Only buzzwords, no concrete examples | 1-5 |
| Data structures & algorithms | Picks fitting data structures, simple complexity estimate | Wrong choice, no runtime reasoning | 1-5 |
| APIs & integration | Clear interfaces, correct use of protocols and status codes | Mixes concepts, misunderstands contracts | 1-5 |
| Data & storage | Fitting storage choice, basic queries, transactions/indexes | No data knowledge, unsafe assumptions | 1-5 |
| Testing & debugging | Writes tests, uses logging, isolates bugs methodically | No tests, guesses instead of investigating | 1-5 |"""

BEHAVIORAL = """| Criterion | What a strong answer shows | What a weak answer shows | Score (1-5) |
|---|---|---|---|
| Communication | Explains decisions clearly, adapts to audience | Vague, overly technical, or confusing | 1-5 |
| Teamwork | Shares examples of collaboration/code reviews | Only solo work, avoids feedback | 1-5 |
| Problem-solving & learning | Breaks problems down, shows learning steps | Gives up quickly, resists learning | 1-5 |
| Prioritization & time mgmt | Gives realistic estimates, focuses on impact | No priorities, unrealistic timelines | 1-5 |
| Ownership & responsibility | Admits mistakes, proposes fixes | Blames others, shows no initiative | 1-5 |"""

RUBRICS = {"Technical": TECHNICAL, "Behavioral": BEHAVIORAL}

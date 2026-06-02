# Prompt Engineering Cheatsheet

Quick reference for techniques covered in Day 1.

---

## Core Techniques

### System Prompts
Define the LLM's role, constraints, and output format before the conversation starts.
```
You are a [ROLE].
Your job is to [PRIMARY TASK].
Always [RULE 1].
Never [RULE 2].
Return your answer as [FORMAT].
```

### Few-Shot (Examples in prompt)
Show the model what you want before asking for it.
```
Input: "buy groceries"    → Output: { "priority": "low", "tags": ["errand"] }
Input: "fix prod ASAP"    → Output: { "priority": "high", "tags": ["work", "urgent"] }
Input: "call doctor"      → Output: ???
```

### Chain-of-Thought
Add "Think step by step" or show reasoning in your examples.
```
Q: If I have 50 apples and sell 30%, how many remain?
Think step by step.

A: Step 1: 30% of 50 = 15.
   Step 2: 50 - 15 = 35.
   Answer: 35 apples remain.
```

### Output Format Control
Specify exactly what you want back.
```
Return ONLY a JSON object. No explanation, no markdown, no preamble.
Format: { "field": value }
```

---

## Temperature Guide

| Use Case | Temperature |
|---|---|
| JSON parsing, validation, extraction | 0.0 |
| Q&A, summarisation, analysis | 0.3 – 0.5 |
| Creative writing, brainstorming | 0.7 – 1.0 |
| Random/surprising outputs | 1.0 – 1.5 |

---

## Common Mistakes

❌ "Be helpful and answer questions"
✅ "Answer only questions about Python. If asked about other topics, say: 'I only help with Python.'"

❌ Vague format: "Return the answer as JSON"
✅ Exact format: "Return exactly this JSON shape, nothing else: { \"valid\": boolean, \"errors\": string[] }"

❌ No examples for complex tasks
✅ 2-3 examples showing input → expected output

---

## Testing Your Prompts

1. **Happy path** — does it work for the normal case?
2. **Edge cases** — empty input, very long input, wrong language
3. **Adversarial** — what if the user tries to "jailbreak" your prompt?
4. **Consistency** — run the same input 5 times. Same output each time? (Use temperature 0)

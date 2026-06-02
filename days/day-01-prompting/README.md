# Day 1 — Prompt Engineering & How LLMs Work

## 🎯 Today's Goal
Understand what an LLM actually does and write prompts that produce reliable, structured outputs.

---

## 📚 Morning Theory (90 min)

### What is an LLM really doing?
An LLM predicts the next token (word fragment) given everything before it.
It doesn't "know" things — it calculates probabilities based on training data.

**Key terms you must understand today:**
- **Token**: ~4 characters or 0.75 words. "Hello world" = 2 tokens. API costs are per token.
- **Context window**: The maximum text an LLM can "see" at once. GPT-4o: 128k tokens.
- **Temperature**: Controls randomness. `0` = deterministic, `1` = creative, `2` = chaos.
- **System prompt**: Instructions given *before* the conversation. The LLM treats these as ground rules.

### The Agent Loop
```
User Input
    ↓
[ THOUGHT ] — "What do I need to do?"
    ↓
[ ACTION ]  — Call a tool, search, calculate
    ↓
[ OBSERVATION ] — What did the tool return?
    ↓
[ THOUGHT ] — "Is the task done?"
    ↓ (if not done, loop back)
[ FINAL ANSWER ]
```

---

## 🔨 Afternoon Hands-on

### Tool: OpenAI Playground or Anthropic Workbench
- OpenAI: https://platform.openai.com/playground
- Anthropic: https://console.anthropic.com/workbench

### Exercise 1 — Temperature Experiment (20 min)
Ask the same question with temperature 0, 0.5, and 1.0:
```
"Write a one-sentence tagline for a coffee shop."
```
Notice how the output changes. Which temperature would you use for a JSON parser? Which for a creative writer?

### Exercise 2 — Few-Shot Prompting (30 min)
Few-shot means giving the model examples of what you want *before* asking your question.

**Zero-shot (no examples):**
```
Classify this email as spam or not spam: "Claim your free prize now!"
```

**Few-shot (with examples):**
```
Classify emails as SPAM or NOT_SPAM.

Email: "Meeting rescheduled to 3pm" → NOT_SPAM
Email: "Win $1000 now click here" → SPAM
Email: "Your invoice is attached" → NOT_SPAM

Email: "Claim your free prize now!" →
```
Try both. Which is more reliable?

### Exercise 3 — Chain-of-Thought (30 min)
Add "Think step by step" to a reasoning problem:

**Without CoT:**
```
A store has 50 apples. They sell 30% on Monday and 25% of what's left on Tuesday. How many remain?
```

**With CoT:**
```
A store has 50 apples. They sell 30% on Monday and 25% of what's left on Tuesday. How many remain?
Think step by step before giving your answer.
```

---

## 📦 Daily Deliverable

**Build a Database Schema Validator Prompt**

Write a system prompt that makes an LLM behave as a strict SQL schema validator.

Requirements:
- Accepts a CREATE TABLE statement
- Returns a structured JSON response (see format below)
- Catches at least these errors: missing primary key, invalid data types, missing NOT NULL on important fields

**Expected output format:**
```json
{
  "valid": false,
  "errors": [
    {
      "field": "user_id",
      "issue": "Missing PRIMARY KEY constraint",
      "suggestion": "Add PRIMARY KEY to user_id column"
    }
  ],
  "warnings": [],
  "score": 60
}
```

**Test your prompt with these inputs:**
```sql
-- Test 1: Should have errors
CREATE TABLE users (
  name VARCHAR(100),
  email VARCHAR(255)
);

-- Test 2: Should be valid
CREATE TABLE products (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

Save your system prompt in: `days/day-01-prompting/my-validator-prompt.txt`

---

## ✅ Peer Review
Swap your prompt with a classmate. Test it against their test cases.
Can you break each other's prompts?

---

## 💡 Key Takeaways
1. Prompts are software — treat them with the same care as code.
2. Temperature 0 for deterministic outputs (JSON, validation). Higher for creative tasks.
3. Few-shot examples dramatically improve reliability.
4. Chain-of-thought improves multi-step reasoning.
5. Always test your prompt with adversarial inputs — what happens when the user sends garbage?

---

## 📖 Resources
- [OpenAI Prompt Engineering Guide](https://platform.openai.com/docs/guides/prompt-engineering)
- [Anthropic Prompt Library](https://docs.anthropic.com/en/prompt-library/library)
- See `resources/cheatsheets/prompt-engineering.md` in this repo

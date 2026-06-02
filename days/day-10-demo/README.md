# Day 10 — Demo Day

## 🎯 Today's Format
5-minute live demo + 3-minute Q&A per team, in front of the full group and mentor panel.

---

## ⏱️ Pitch Structure (5 minutes)

**Minute 1 — The Problem**
- What problem does your project solve?
- Who is the user? What do they do today without your tool?

**Minutes 2–3 — Live Demo**
- Show the happy path (your best feature working perfectly)
- Show an edge case — what happens when the input is weird or wrong?
- Show a LangSmith trace — walk through one agent's thought process

**Minute 4 — Architecture**
- Draw or show your agent diagram
- How many agents? What does each one do?
- What tools do they have access to?
- Where is RAG used (if at all)?

**Minute 5 — Reflection**
- What's the hardest thing you had to debug?
- What would you build next with 2 more weeks?
- What did you learn that surprised you?

---

## 📊 Evaluation Rubric

| Category | Weight | What Judges Look For |
|---|---|---|
| **System Architecture** | 30% | Are agents genuinely specialised? Is the design justified? Does it make sense to use multi-agent vs. single-agent? |
| **Prompt Engineering** | 25% | Are prompts intentional and tested? Did you handle edge cases in the prompt? |
| **Hallucination Handling** | 20% | Does the system fail gracefully? Does RAG return source citations? What happens with bad input? |
| **Error Handling & Reliability** | 15% | What happens when the API is slow? When the user sends garbage? When Pinecone is unavailable? |
| **UI/UX** | 10% | Is the interface usable? Would a non-technical person understand what to do? |

---

## 🤔 Panel Questions (Practice These)

**Architecture:**
- "Why did you use two agents instead of one?"
- "Could Agent 2 run in parallel with Agent 1? Why didn't you?"
- "What's the bottleneck in your pipeline?"

**Prompt Engineering:**
- "Show me the exact system prompt for Agent 1. Why did you write it that way?"
- "What happens if you delete the last sentence of your system prompt?"
- "Did you test your prompt with adversarial inputs?"

**Reliability:**
- "I'm going to type complete nonsense into your app. Walk me through what happens."
- "What's your fallback when the LLM returns malformed JSON?"
- "How would you handle 100 users simultaneously? Would anything break?"

**Cost:**
- "How much did your OpenAI calls cost during development?"
- "What would it cost to run your app for 1000 users per day?"

---

## 🏆 Grades

**Pass:** Working deployed project, can explain architecture, handles at least one error case.

**Good:** Above + meaningful multi-agent collaboration, good prompts, RAG with citations.

**Excellent:** Above + polished UI, robust error handling throughout, clear thinking about cost and scale.

---

## 📝 After Demo Day

What to do with your project:
1. Add it to your GitHub profile — recruiters look at this
2. Write a short README explaining the architecture (use a diagram)
3. Add it to your resume: "Built a multi-agent RAG application using Next.js, LangChain, and Pinecone"
4. Deploy it and keep it live — it's a portfolio piece

What to do next:
- [LangChain docs](https://js.langchain.com/docs/) — go deep on agents and tools
- [LangSmith](https://smith.langchain.com) — learn evaluation and testing
- [Vercel AI SDK](https://sdk.vercel.ai) — more streaming patterns
- Build something you actually want to use

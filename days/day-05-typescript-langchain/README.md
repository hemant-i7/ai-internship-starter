# Day 5 — TypeScript + LangChain Basics

## 🎯 Today's Goal
Translate your low-code intuitions into real TypeScript code. Build a CLI chatbot with memory.

---

## 📚 Morning Theory (60 min)

### Why TypeScript for AI?
LLMs return unstructured text. In JavaScript, a missing field in the response silently becomes `undefined`. In TypeScript, the compiler catches it. When your agent handles payment data or medical records, this matters a lot.

### LangChain Architecture
```
User Input
    ↓
ChatPromptTemplate  ← Structures the prompt (system + history + user message)
    ↓
ChatOpenAI          ← Sends to OpenAI API
    ↓
OutputParser        ← Converts response to string / JSON / object
    ↓
Your Code
```

This chain is written as: `prompt.pipe(model).pipe(outputParser)`

### LangSmith — Your Debugging Superpower
Every time your chain runs, LangSmith logs:
- The exact prompt sent to the LLM
- The raw response
- Token usage and latency
- Any errors

**Set it up now** — you'll use it every day from here.
1. Go to https://smith.langchain.com
2. Create a free account
3. Copy your API key to `.env.local`

---

## 🔨 Hands-on

### Step 1: Run the starter chatbot
```bash
npm run day5:chatbot
```

If you see `❌ OPENAI_API_KEY not found`, add your key to `.env.local`.

### Step 2: Read chatbot.ts carefully
Every concept is annotated. Make sure you understand:
- How `loadMemory()` and `saveMemory()` work
- What `MessagesPlaceholder` does in the prompt
- Why we call `.splice(0, 2)` to trim the history

### Step 3: Make it your own
Try at least one of these exercises:
1. Change the `SYSTEM_PROMPT` to give the bot a personality
2. Add a `"history"` command that prints all past messages
3. Add a `"tokens"` estimate: count characters ÷ 4 ≈ tokens

---

## 📦 Daily Deliverable

A working CLI chatbot that:
- ✅ Accepts user input from the terminal
- ✅ Responds using an LLM
- ✅ Remembers the conversation (loads/saves `memory.json`)
- ✅ Shows up in LangSmith traces

**Stretch goal:** Add a `--model` flag:
```bash
npm run day5:chatbot -- --model gpt-4o
```

---

## 💡 Common Issues

**"Cannot find module '@langchain/openai'"**
→ Run `npm install` first

**"Rate limit exceeded"**
→ You're using gpt-4o. Switch to `gpt-4o-mini` in `.env.local`

**Traces not showing in LangSmith**
→ Check `LANGCHAIN_TRACING_V2=true` and `LANGCHAIN_API_KEY` in `.env.local`

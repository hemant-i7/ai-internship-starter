# 🤖 AI Engineering Internship — Starter Repository

> **10-day hands-on program** · From AI consumer → AI builder · Every student ships a live deployed project.

---

## 🗂️ Repository Structure

```
ai-internship-starter/
├── days/                    ← One folder per day (theory + exercises + solutions)
│   ├── day-01-prompting/
│   ├── day-02-n8n/
│   ├── day-03-multi-agent/
│   ├── day-04-rag/
│   ├── day-05-typescript-langchain/
│   ├── day-06-tools-structured-outputs/
│   ├── day-07-nextjs-streaming/
│   ├── day-08-rag-code/
│   ├── day-09-capstone/
│   └── day-10-demo/
├── src/                     ← The actual Next.js application (grows each day)
│   ├── app/
│   │   ├── api/chat/        ← Streaming chat API route
│   │   ├── api/upload/      ← File upload + RAG ingestion
│   │   └── chat/            ← Chat UI page
│   ├── components/          ← Reusable React components
│   ├── lib/
│   │   ├── langchain/       ← LangChain setup, chains, agents
│   │   └── utils/           ← Helpers and shared logic
│   └── types/               ← TypeScript interfaces
├── resources/
│   ├── cheatsheets/         ← Quick reference cards
│   └── templates/           ← n8n workflow JSON exports
└── scripts/                 ← Setup and utility scripts
```

---

## 🚀 Quick Setup (Do this on Day 1 or Day 0)

### Prerequisites
- Node.js 18+ → [nodejs.org](https://nodejs.org)
- Git → [git-scm.com](https://git-scm.com)
- VS Code + [Cursor](https://cursor.sh) (recommended AI coding assistant)

### 1. Clone & Install

```bash
git clone https://github.com/YOUR_USERNAME/ai-internship-starter.git
cd ai-internship-starter
npm install
```

### 2. Set Up Environment Variables

```bash
cp .env.example .env.local
```

Open `.env.local` and fill in your API keys:

```env
OPENAI_API_KEY=sk-...          # Get from platform.openai.com
ANTHROPIC_API_KEY=sk-ant-...   # Get from console.anthropic.com
LANGCHAIN_API_KEY=ls__...      # Get from smith.langchain.com (free)
LANGCHAIN_TRACING_V2=true
LANGCHAIN_PROJECT=ai-internship
```

### 3. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — you should see the starter page.

---

## 📅 Day-by-Day Guide

| Day | Topic | Key Deliverable |
|-----|-------|-----------------|
| 1 | Prompt Engineering | System prompt as a DB schema validator |
| 2 | n8n Automation | RSS → LLM → Slack digest |
| 3 | Multi-Agent Systems | Lead Generation Agent |
| 4 | RAG Basics (n8n) | Chat with your textbook |
| 5 | TypeScript + LangChain | CLI chatbot with memory |
| 6 | Tools + Structured Outputs | NL → JSON task parser |
| 7 | Next.js + Streaming | Streaming web chat UI |
| 8 | Code-based RAG | File upload + Q&A |
| 9 | Capstone Build | Live deployed URL |
| 10 | Demo Day | 5-min pitch to panel |

Navigate to each `days/day-XX-*/` folder and open `README.md` for that day's instructions.

---

## 📏 Programme Rules

1. **Use AI to write code.** Cursor, Copilot, Claude — all allowed. The skill is *direction*, not typing.
2. **No infinite loops.** Every agent must have a max iteration limit.
3. **No single-LLM wrappers.** Capstone must use RAG or 2+ distinct agents.
4. **Commit regularly.** Mentors review your commit history, not just the final product.
5. **Cite your sources.** Any RAG feature must surface the document chunk it retrieved.

---

## 🆘 Getting Stuck?

1. Read the error message fully — the answer is usually in the last 3 lines.
2. Check the `days/day-XX/` README for common issues.
3. Open LangSmith traces at [smith.langchain.com](https://smith.langchain.com) — see exactly what the LLM did.
4. Ask a mentor — but come with: what you tried, what the error says, what you expected.

---

## 💰 API Cost Warning

> LLM APIs cost real money. A poorly-designed loop can spend ₹1000+ in minutes.

Before running any agent:
- Set `maxIterations` (see `src/lib/langchain/agent.ts`)
- Use `gpt-4o-mini` or `claude-haiku` for development (10x cheaper)
- Switch to stronger models only for final demos

---

*Built for the AI Engineering Internship Program · Mentor: [Your Name]*

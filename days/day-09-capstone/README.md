# Day 9 — Capstone Build & Deployment

## 🎯 Today's Goal
Ship a live, working, deployed multi-agent project. Every team must have a public URL by end of day.

---

## ✅ Pre-Build Checklist

Before writing a single line of new code:

- [ ] You've chosen one of the 3 project archetypes (or got mentor approval for custom)
- [ ] You can explain your system architecture in 2 minutes
- [ ] You know which agents you'll build and what each one does
- [ ] You know how you'll prevent hallucinations
- [ ] You've estimated API costs for your expected demo usage

---

## 🏗️ Project Archetypes

### Option A — AI Project Manager
```
User: "I want to build a food delivery app"
      ↓
  Agent 1: Feature Roadmap Generator
      → Returns: list of features, grouped by phase
      ↓
  Agent 2: Database Schema Designer
      → Returns: SQL CREATE TABLE statements
      ↓
  Agent 3: GitHub Issue Creator
      → Creates real GitHub issues via GitHub API
      ↓
  Output: Link to GitHub repo with populated issues
```

**Minimum viable version:** Agents 1 + 2 with JSON output (no GitHub API needed)

### Option B — Market Researcher
```
User: "I want to launch a meal-prep subscription service"
      ↓
  Web Search Agent: Find top 5 competitors
      ↓
  Data Extraction Agent: Get pricing + features for each
      ↓
  Analysis Agent: SWOT analysis
      ↓
  Report Agent: Format as downloadable PDF
```

**Minimum viable version:** 2 competitors, SWOT in text (no PDF needed)

### Option C — Adaptive Tutor
```
User uploads: lecture notes PDF
      ↓
  RAG pipeline ingests it
      ↓
  Quiz Agent: generates 5 questions from the content
      ↓
  User answers each question
      ↓
  Evaluation Agent: scores answers, identifies weak areas
      ↓
  Feedback Agent: explains what the user got wrong
      ↓
  Saves weak topics to DB for next session
```

**Minimum viable version:** Quiz + evaluation (no persistence needed)

---

## 🚀 Deployment Guide

### Deploy Frontend to Vercel
```bash
# Install Vercel CLI
npm install -g vercel

# Deploy from project root
vercel

# Add environment variables (do this in Vercel dashboard, NOT in code)
# Go to: vercel.com → your project → Settings → Environment Variables
```

Add these in Vercel dashboard:
- `OPENAI_API_KEY`
- `LANGCHAIN_API_KEY`
- `LANGCHAIN_TRACING_V2` = `true`
- `PINECONE_API_KEY` (if using RAG)
- `PINECONE_INDEX_NAME`

### Deploy n8n Workflows (if using n8n)
Option 1: n8n Cloud (easiest) — https://n8n.io/cloud/
Option 2: Railway — https://railway.app (free tier available)

Export your workflow: n8n → Workflows → ··· → Export → Download as JSON
Save it to: `resources/templates/` in this repo

---

## ⏰ Day 9 Timeline

| Time | Milestone |
|------|-----------|
| 9:00 – 10:00 | Architecture planning + mentor check-in |
| 10:00 – 13:00 | Core agent logic — get it working locally |
| 13:00 – 14:00 | Lunch + short demo to a neighbour |
| 14:00 – 16:30 | UI polish + error handling |
| 16:30 – 17:30 | Deploy to Vercel + share URL in group chat |
| 17:30 – 18:00 | Prepare 5-minute pitch for tomorrow |

---

## 📋 Before You Leave Today

- [ ] Live URL works (share it in the group chat)
- [ ] GitHub repo is pushed and public
- [ ] Your 5-min pitch covers: problem → architecture → demo → what you'd add next
- [ ] You can answer: "What happens if the LLM returns garbage?"

---

## 💡 If You're Stuck

1. **Cut scope, not quality.** A working 2-agent system beats a broken 4-agent system.
2. **Hardcode one step.** If Agent 2 keeps failing, hardcode its output and move on.
3. **Check LangSmith.** The trace shows exactly what the LLM received and returned.
4. **Ask a mentor.** Come with the error message and what you've already tried.

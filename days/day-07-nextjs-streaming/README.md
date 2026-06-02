# Day 7 — Next.js Full-Stack AI Integration + Streaming

## 🎯 Today's Goal
Move from the terminal to the web. Build a streaming chat UI where responses appear token-by-token.

---

## 📚 Morning Theory (60 min)

### Why Streaming Matters for UX
Without streaming: user waits 5 seconds → full response appears at once → frustrating.
With streaming: text appears as it's generated, like watching someone type → feels alive.

### Next.js App Router — What You Need to Know
```
src/app/
├── page.tsx          ← "/" route  (React Server Component by default)
├── chat/
│   └── page.tsx      ← "/chat" route
└── api/
    └── chat/
        └── route.ts  ← POST /api/chat  (API endpoint, runs on server)
```

**Server Component** (default): rendered on the server, no React state, no event handlers.
**Client Component** (`"use client"` at top): runs in the browser, can use `useState`, `useEffect`, etc.

### The Vercel AI SDK `useChat` Hook
This one hook does a lot:
```typescript
const { messages, input, handleInputChange, handleSubmit, isLoading } = useChat({
  api: "/api/chat",
});
```
- `messages`: array of all conversation messages
- `input`: the current text in the input box
- `handleSubmit`: sends the message, streams the response
- `isLoading`: true while waiting for response

---

## 🔨 Hands-on

### Step 1: Start the dev server
```bash
npm run dev
```
Open http://localhost:3000/chat

### Step 2: Try to break it
- Type a message and send it
- Watch the Network tab in Chrome DevTools — see the streaming response
- Send a message before the previous one finishes — what happens?
- What shows if you turn off WiFi mid-response?

### Step 3: Read the source files
Open these files and read the comments:
- `src/app/chat/page.tsx` — the UI component
- `src/app/api/chat/route.ts` — the API route
- `src/lib/langchain/chat-chain.ts` — the LangChain chain

### Step 4: Customise the UI
Make at least one visual change:
- Change the color scheme
- Add a timestamp to each message
- Add a "copy" button on AI messages
- Show the model name somewhere

---

## 📦 Daily Deliverable

A working web chat that:
- ✅ Streams responses token-by-token (not all at once)
- ✅ Handles loading state (shows typing indicator)
- ✅ Handles errors (shows user-friendly message if API fails)
- ✅ Auto-scrolls to latest message
- ✅ Disables input while loading (prevents double-sends)

**Test your error handling:**
1. Add a fake API key to `.env.local`: `OPENAI_API_KEY=fake`
2. Send a message — does your UI show a helpful error or just crash?
3. Restore the real key

---

## 💡 Architecture Note

Why does the API route exist at all? Why not call OpenAI directly from the browser?

**Security**: Your OpenAI API key would be visible in the browser's JavaScript. Anyone could steal it and spend your money.

The API route runs on the server, where environment variables are safe.

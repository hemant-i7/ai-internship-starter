# Day 6 — Tool Calling & Structured Outputs

## 🎯 Today's Goal
Force an LLM to return exactly the data shape you need. Never parse LLM responses with regex again.

---

## 📚 Morning Theory (60 min)

### The Problem with LLM Text Output
```
User: "Add a task to call Mom tomorrow"
LLM:  "Sure! I've noted that you want to call your mother tomorrow. 
       This has been added to your task list with medium priority."
```
This is useless to your code. You can't query it, store it in a DB, or display it in a UI.

### The Solution: Structured Output + Zod
```typescript
// You define the shape:
const TaskSchema = z.object({
  title: z.string(),
  dueDate: z.string().nullable(),
  priority: z.enum(["low", "medium", "high"]),
});

// LangChain forces the LLM to fill it in:
const parser = StructuredOutputParser.fromZodSchema(TaskSchema);
```

Now the LLM returns:
```json
{
  "title": "Call Mom",
  "dueDate": "2025-07-16",
  "priority": "medium"
}
```

### Tool Calling vs Structured Output
| | Structured Output | Tool Calling |
|---|---|---|
| When to use | Parse text into a fixed shape | LLM decides when to call functions |
| Example | "Extract task from text" | "Search the web if needed" |
| In LangChain | `StructuredOutputParser` | `DynamicTool`, `tool()` |

Today we use **Structured Output**. Capstone projects often use **Tool Calling**.

---

## 🔨 Hands-on

### Step 1: Run the task agent
```bash
npm run day6:agent
```

Try these inputs:
- `"Call Mom tomorrow at 6pm, it's urgent"`
- `"Buy groceries someday"`
- `"Submit assignment by end of week"`
- `"fix the thing"` ← Ambiguous! What does the agent do?

### Step 2: Open task-agent.ts and find the Zod schema
Notice:
- `.describe()` on each field — these become instructions to the LLM
- `z.enum(["low", "medium", "high"])` — only these 3 values are valid
- `z.string().nullable()` — allows null if no date is mentioned

### Step 3: Change the schema
Add a new field: `estimatedMinutes: z.number().nullable()`

Does the LLM correctly infer that "quick call" → 5 mins, "team meeting" → 60 mins?

---

## 📦 Daily Deliverable

A working task agent that:
- ✅ Parses natural language → typed `Task` object
- ✅ Validates with Zod (crashes nicely if LLM returns wrong shape)
- ✅ Saves tasks to `tasks.json`
- ✅ Lists tasks with the `list` command
- ✅ Handles ambiguous input gracefully (doesn't crash)

**Stretch goal:**
Add a `deleteTask` command: user types `"delete 2"`, and task #2 is removed.

---

## 💡 Key Insight
`temperature: 0` for parsing tasks. Why?
You want the same input to always produce the same output.
If temperature is high, "Call Mom tomorrow" might return "high" priority sometimes and "low" priority other times. That's a bug, not a feature.

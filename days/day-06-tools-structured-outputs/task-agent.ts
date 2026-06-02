// days/day-06-tools-structured-outputs/task-agent.ts
//
// ═══════════════════════════════════════════════════════════════
// DAY 6 DELIVERABLE — Natural Language → Structured Task
// ═══════════════════════════════════════════════════════════════
//
// Run this with: npm run day6:agent
//
// This agent:
//   1. Takes natural language input ("Call Priya tomorrow at 5pm")
//   2. Uses an LLM + Zod schema to parse it into structured JSON
//   3. Validates the output — if LLM returns wrong shape, Zod catches it
//   4. "Saves" the task (prints it — extend this to write to a DB!)
//
// Key concepts:
//   - Tool calling: LLM decides WHEN to call a function and with WHAT args
//   - Zod: TypeScript-first schema validation
//   - StructuredOutputParser: forces LLM output to match a schema
//
// Exercise:
//   1. Add a "listTasks" tool that prints all saved tasks
//   2. Add a "deleteTask" tool that removes a task by title
//   3. Connect to a real database (SQLite with better-sqlite3 is easiest)
//   4. Handle ambiguous inputs: "remind me about the thing" → ask for clarification
// ═══════════════════════════════════════════════════════════════

import * as readline from "readline";
import * as fs from "fs";
import * as path from "path";
import * as dotenv from "dotenv";
import { ChatOpenAI } from "@langchain/openai";
import { StructuredOutputParser } from "langchain/output_parsers";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { z } from "zod";

dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });

// ── Zod Schema — The LLM MUST return data matching this shape ────
const TaskSchema = z.object({
  title: z
    .string()
    .describe("Short imperative title, e.g. 'Call Priya'"),
  description: z
    .string()
    .describe("Full description of the task"),
  dueDate: z
    .string()
    .nullable()
    .describe("ISO 8601 date-time string, e.g. '2025-07-15T17:00:00'. Null if no date mentioned."),
  priority: z
    .enum(["low", "medium", "high"])
    .describe("Infer from urgency words: 'urgent'/'ASAP' → high, 'someday' → low, otherwise medium"),
  tags: z
    .array(z.string())
    .describe("Relevant tags, e.g. ['personal', 'call', 'meeting']"),
});

type Task = z.infer<typeof TaskSchema>;

// ── In-memory task store (replace with a real DB for the capstone) ──
const tasks: Task[] = [];

// ── Load existing tasks from file ────────────────────────────────
const TASKS_FILE = path.join(__dirname, "tasks.json");
if (fs.existsSync(TASKS_FILE)) {
  const saved = JSON.parse(fs.readFileSync(TASKS_FILE, "utf-8")) as Task[];
  tasks.push(...saved);
}

function saveTasks() {
  fs.writeFileSync(TASKS_FILE, JSON.stringify(tasks, null, 2));
}

// ── Tools (functions the LLM can call) ───────────────────────────
function saveTask(task: Task): string {
  tasks.push(task);
  saveTasks();
  return `✅ Task saved: "${task.title}" (${task.priority} priority)${
    task.dueDate ? ` · Due: ${task.dueDate}` : ""
  }`;
}

function listTasks(): string {
  if (tasks.length === 0) return "📭 No tasks yet.";
  return tasks
    .map(
      (t, i) =>
        `${i + 1}. [${t.priority.toUpperCase()}] ${t.title}${
          t.dueDate ? ` — ${t.dueDate}` : ""
        }`
    )
    .join("\n");
}

// ── Main Agent ───────────────────────────────────────────────────
async function parseAndSaveTask(userInput: string): Promise<void> {
  const model = new ChatOpenAI({
    modelName: process.env.NEXT_PUBLIC_DEFAULT_MODEL ?? "gpt-4o-mini",
    temperature: 0, // 0 = deterministic — good for structured parsing
  });

  // Parser enforces the Zod schema on the LLM's response
  const parser = StructuredOutputParser.fromZodSchema(TaskSchema);

  const prompt = ChatPromptTemplate.fromMessages([
    [
      "system",
      `You are a task parsing assistant. Extract task details from the user's natural language input.
Today's date is {currentDate}.
{format_instructions}`,
    ],
    ["human", "{input}"],
  ]);

  const chain = prompt.pipe(model).pipe(parser);

  try {
    console.log("\n🔍 Parsing your input...");

    const task = await chain.invoke({
      input: userInput,
      currentDate: new Date().toISOString().split("T")[0],
      format_instructions: parser.getFormatInstructions(),
    });

    // At this point, `task` is fully typed as Task — TypeScript knows the exact shape
    console.log("\n📋 Parsed task:");
    console.log(JSON.stringify(task, null, 2));

    const result = saveTask(task);
    console.log("\n" + result);
  } catch (error) {
    if (error instanceof z.ZodError) {
      // The LLM returned something that doesn't match our schema
      console.error("\n❌ Schema validation failed (LLM returned wrong format):");
      console.error(error.errors);
    } else {
      throw error;
    }
  }
}

async function main() {
  console.log("📝 Task Agent — Day 6 (Tools + Structured Outputs)");
  console.log("   Commands: 'list', 'quit', or just describe a task\n");
  console.log("   Try: 'Call Mom tomorrow at 6pm - urgent'");
  console.log("   Try: 'Buy groceries this weekend'\n");

  if (!process.env.OPENAI_API_KEY) {
    console.error("❌ OPENAI_API_KEY not found in .env.local");
    process.exit(1);
  }

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const ask = (q: string): Promise<string> =>
    new Promise((resolve) => rl.question(q, resolve));

  while (true) {
    const input = await ask("You: ");
    if (!input.trim()) continue;

    if (input.toLowerCase() === "quit") {
      console.log("\n👋 Goodbye!");
      rl.close();
      break;
    }

    if (input.toLowerCase() === "list") {
      console.log("\n" + listTasks() + "\n");
      continue;
    }

    await parseAndSaveTask(input);
    console.log();
  }
}

main();

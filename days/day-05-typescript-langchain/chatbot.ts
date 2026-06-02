// days/day-05-typescript-langchain/chatbot.ts
//
// ═══════════════════════════════════════════════════════════════
// DAY 5 DELIVERABLE — CLI Chatbot with Persistent Memory
// ═══════════════════════════════════════════════════════════════
//
// Run this with: npm run day5:chatbot
//
// This chatbot:
//   1. Loads previous conversation from memory.json (if it exists)
//   2. Lets you chat via the terminal
//   3. Saves conversation history to memory.json after each message
//   4. Logs every LLM call to LangSmith (if LANGCHAIN_API_KEY is set)
//
// Concepts:
//   - ChatOpenAI: wraps the OpenAI API in a LangChain-friendly format
//   - HumanMessage / AIMessage: typed message objects
//   - ChatPromptTemplate: structured prompt with variable injection
//   - LangSmith tracing: automatic logging of every chain run
//
// Exercise:
//   1. Change the system prompt to make the bot a strict code reviewer
//   2. Add a "clear" command that deletes memory.json
//   3. Add token counting — log how many tokens each response uses
//   4. Add a "--model" flag to switch between gpt-4o-mini and gpt-4o
// ═══════════════════════════════════════════════════════════════

import * as readline from "readline";
import * as fs from "fs";
import * as path from "path";
import * as dotenv from "dotenv";
import { ChatOpenAI } from "@langchain/openai";
import { ChatPromptTemplate, MessagesPlaceholder } from "@langchain/core/prompts";
import { HumanMessage, AIMessage, BaseMessage } from "@langchain/core/messages";
import { StringOutputParser } from "@langchain/core/output_parsers";

// Load environment variables from .env.local
dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });

// ── Config ───────────────────────────────────────────────────────
const MEMORY_FILE = path.join(__dirname, "memory.json");
const MODEL = process.env.NEXT_PUBLIC_DEFAULT_MODEL ?? "gpt-4o-mini";

const SYSTEM_PROMPT = `You are a helpful assistant for engineering students learning to build AI applications.
You are concise, practical, and give code examples when helpful.
You remember the context of our conversation.`;

// ── Types ────────────────────────────────────────────────────────
interface StoredMessage {
  role: "human" | "ai";
  content: string;
}

// ── Memory: Load & Save ──────────────────────────────────────────
function loadMemory(): BaseMessage[] {
  if (!fs.existsSync(MEMORY_FILE)) return [];

  try {
    const raw = fs.readFileSync(MEMORY_FILE, "utf-8");
    const stored: StoredMessage[] = JSON.parse(raw);
    return stored.map((msg) =>
      msg.role === "human"
        ? new HumanMessage(msg.content)
        : new AIMessage(msg.content)
    );
  } catch {
    console.warn("⚠️  Could not load memory.json, starting fresh.");
    return [];
  }
}

function saveMemory(messages: BaseMessage[]): void {
  const stored: StoredMessage[] = messages.map((msg) => ({
    role: msg._getType() === "human" ? "human" : "ai",
    content: typeof msg.content === "string" ? msg.content : "",
  }));
  fs.writeFileSync(MEMORY_FILE, JSON.stringify(stored, null, 2));
}

// ── Main Chatbot ─────────────────────────────────────────────────
async function main() {
  console.log("🤖 AI Chatbot — Day 5 (TypeScript + LangChain)");
  console.log(`   Model: ${MODEL}`);
  console.log(`   Memory: ${MEMORY_FILE}`);
  console.log("   Type 'quit' to exit, 'clear' to reset memory\n");

  // Check for API key
  if (!process.env.OPENAI_API_KEY) {
    console.error("❌ OPENAI_API_KEY not found in .env.local");
    process.exit(1);
  }

  // 1. Load conversation history
  const messageHistory: BaseMessage[] = loadMemory();

  if (messageHistory.length > 0) {
    console.log(
      `📂 Loaded ${messageHistory.length} messages from previous session\n`
    );
  }

  // 2. Set up the model and prompt
  const model = new ChatOpenAI({
    modelName: MODEL,
    temperature: 0.7,
    maxTokens: 500, // Keep CLI responses short
  });

  const prompt = ChatPromptTemplate.fromMessages([
    ["system", SYSTEM_PROMPT],
    new MessagesPlaceholder("history"),
    ["human", "{input}"],
  ]);

  const chain = prompt.pipe(model).pipe(new StringOutputParser());

  // 3. Set up readline for terminal input
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const askQuestion = (query: string): Promise<string> =>
    new Promise((resolve) => rl.question(query, resolve));

  // 4. Chat loop
  while (true) {
    const userInput = await askQuestion("You: ");

    if (!userInput.trim()) continue;

    if (userInput.toLowerCase() === "quit") {
      console.log("\n👋 Goodbye! Memory saved.");
      saveMemory(messageHistory);
      rl.close();
      break;
    }

    if (userInput.toLowerCase() === "clear") {
      messageHistory.length = 0;
      if (fs.existsSync(MEMORY_FILE)) fs.unlinkSync(MEMORY_FILE);
      console.log("🗑️  Memory cleared.\n");
      continue;
    }

    // 5. Invoke the chain
    console.log("\nAI: ");
    try {
      const response = await chain.invoke({
        history: messageHistory,
        input: userInput,
      });

      console.log(response);
      console.log();

      // 6. Update and save history
      messageHistory.push(new HumanMessage(userInput));
      messageHistory.push(new AIMessage(response));
      saveMemory(messageHistory);

      // Keep history to last 20 messages to avoid context overflow
      // (10 exchanges = 20 messages)
      if (messageHistory.length > 20) {
        messageHistory.splice(0, 2); // Remove oldest exchange
      }
    } catch (error) {
      console.error("❌ Error:", error instanceof Error ? error.message : error);
      console.log("   Check your API key and try again.\n");
    }
  }
}

main();

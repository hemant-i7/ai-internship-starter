// src/lib/langchain/chat-chain.ts
//
// ═══════════════════════════════════════════════════════════════
// Core LangChain chain builder
// Used by the /api/chat route
// ═══════════════════════════════════════════════════════════════
//
// A "chain" in LangChain is a sequence of steps:
//   prompt → model → output parser
//
// LCEL (LangChain Expression Language) uses the pipe operator:
//   const chain = prompt.pipe(model).pipe(outputParser)
//
// Exercise: Try adding a second prompt that summarises the answer
//           before returning it. (Hint: pipe to another chain)
// ═══════════════════════════════════════════════════════════════

import { ChatOpenAI } from "@langchain/openai";
import { ChatPromptTemplate, MessagesPlaceholder } from "@langchain/core/prompts";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { getVectorStoreRetriever } from "./rag-pipeline";
import { RunnableSequence, RunnablePassthrough } from "@langchain/core/runnables";
import { formatDocumentsAsString } from "langchain/util/document";
import type { BaseMessage } from "@langchain/core/messages";

const SYSTEM_PROMPT_DEFAULT = `You are a helpful AI assistant for an engineering internship program.
You explain technical concepts clearly and concisely.
When you don't know something, say so — never make things up.
Keep responses focused and practical.`;

const SYSTEM_PROMPT_RAG = `You are a helpful assistant that answers questions based on provided documents.
Use ONLY the context below to answer. If the answer isn't in the context, say:
"I couldn't find that in the uploaded document. Try asking something else."

Always cite which part of the document you're referencing.

Context:
{context}`;

interface BuildChainOptions {
  useRag?: boolean;
}

export async function buildChatChain({ useRag = false }: BuildChainOptions) {
  // ── Model Setup ─────────────────────────────────────────────
  const model = new ChatOpenAI({
    modelName: process.env.NEXT_PUBLIC_DEFAULT_MODEL ?? "gpt-4o-mini",
    streaming: true,
    temperature: 0.7,
    // SAFETY: prevents runaway costs from unexpected long responses
    maxTokens: 1000,
  });

  if (!useRag) {
    // ── Standard Chat Chain ──────────────────────────────────
    const prompt = ChatPromptTemplate.fromMessages([
      ["system", SYSTEM_PROMPT_DEFAULT],
      new MessagesPlaceholder("messages"),
    ]);

    return prompt.pipe(model).pipe(new StringOutputParser());
  }

  // ── RAG Chain ────────────────────────────────────────────────
  // Step 1: Retrieve relevant document chunks
  const retriever = await getVectorStoreRetriever();

  const prompt = ChatPromptTemplate.fromMessages([
    ["system", SYSTEM_PROMPT_RAG],
    new MessagesPlaceholder("messages"),
  ]);

  // Step 2: Build a chain that injects retrieved context into the prompt
  const ragChain = RunnableSequence.from([
    RunnablePassthrough.assign({
      context: async (input: { messages: BaseMessage[] }) => {
        // Get the last user message to use as the retrieval query
        const lastMessage = input.messages[input.messages.length - 1];
        const query =
          typeof lastMessage.content === "string"
            ? lastMessage.content
            : "general query";

        const docs = await retriever.getRelevantDocuments(query);
        return formatDocumentsAsString(docs);
      },
    }),
    prompt,
    model,
    new StringOutputParser(),
  ]);

  return ragChain;
}

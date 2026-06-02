// src/app/api/chat/route.ts
//
// ═══════════════════════════════════════════════════════════════
// DAY 7 DELIVERABLE — Streaming Chat API Route
// ═══════════════════════════════════════════════════════════════
//
// This route receives a chat message and streams the LLM response
// back to the frontend token-by-token using the Vercel AI SDK.
//
// Concepts demonstrated:
//   • Next.js App Router API routes (POST handler)
//   • LangChain chat model + message history
//   • Streaming with StreamingTextResponse
//   • Basic error handling with proper HTTP status codes
//
// Exercise: After understanding this file, try:
//   1. Add a system prompt that changes the assistant's persona
//   2. Add a "model" parameter so the frontend can switch models
//   3. Add token counting and log it to the console
// ═══════════════════════════════════════════════════════════════

import { NextRequest, NextResponse } from "next/server";
import { LangChainStream, StreamingTextResponse, Message } from "ai";
import { buildChatChain } from "@/lib/langchain/chat-chain";
import { formatMessagesForLangChain } from "@/lib/utils/messages";

export const runtime = "nodejs"; // Required for LangChain (not edge)

export async function POST(req: NextRequest) {
  try {
    // 1. Parse the incoming request body
    const body = await req.json();
    const { messages, useRag = false } = body as {
      messages: Message[];
      useRag?: boolean;
    };

    // Validate input
    if (!messages || messages.length === 0) {
      return NextResponse.json(
        { error: "No messages provided" },
        { status: 400 }
      );
    }

    // 2. Set up the streaming handler
    //    LangChainStream gives us two objects:
    //    - stream: the readable stream to send to the client
    //    - handlers: LangChain callbacks that write to the stream
    const { stream, handlers } = LangChainStream();

    // 3. Format message history for LangChain
    const formattedMessages = formatMessagesForLangChain(messages);

    // 4. Build and invoke the chain (non-blocking — we stream the response)
    const chain = await buildChatChain({ useRag });

    // Fire and forget — the handlers write to the stream as tokens arrive
    chain
      .invoke(
        { messages: formattedMessages },
        { callbacks: [handlers] }
      )
      .catch((error) => {
        console.error("Chain invocation error:", error);
        // The stream will close with an error — the client handles this
      });

    // 5. Return the stream to the client
    return new StreamingTextResponse(stream);
  } catch (error) {
    console.error("API route error:", error);
    return NextResponse.json(
      {
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

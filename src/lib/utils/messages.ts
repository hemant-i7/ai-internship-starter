// src/lib/utils/messages.ts
//
// Utility: Convert Vercel AI SDK message format → LangChain message format
//
// Vercel AI SDK uses: { role: "user" | "assistant", content: string }
// LangChain uses:     HumanMessage | AIMessage objects
//
// This adapter lives here so we can change it in one place.

import { HumanMessage, AIMessage, SystemMessage } from "@langchain/core/messages";
import type { Message } from "ai";

export function formatMessagesForLangChain(messages: Message[]) {
  return messages.map((msg) => {
    switch (msg.role) {
      case "user":
        return new HumanMessage(msg.content);
      case "assistant":
        return new AIMessage(msg.content);
      case "system":
        return new SystemMessage(msg.content);
      default:
        return new HumanMessage(msg.content);
    }
  });
}

"use client";

// src/app/chat/page.tsx
//
// ═══════════════════════════════════════════════════════════════
// DAY 7 DELIVERABLE — Streaming Chat UI
// DAY 8 UPGRADE — Add file upload for RAG
// ═══════════════════════════════════════════════════════════════
//
// This component uses the Vercel AI SDK's `useChat` hook which:
//   • Manages message history in state
//   • Sends messages to /api/chat
//   • Streams the response token-by-token into the UI
//   • Handles loading and error states
//
// Exercise (Day 7): Try changing the UI — add avatars, timestamps
// Exercise (Day 8): The file upload button (below) connects to RAG
// ═══════════════════════════════════════════════════════════════

import { useChat } from "ai/react";
import { useRef, useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";

export default function ChatPage() {
  const searchParams = useSearchParams();
  const useRag = searchParams.get("rag") === "true";

  const { messages, input, handleInputChange, handleSubmit, isLoading, error } =
    useChat({
      api: "/api/chat",
      body: { useRag },
    });

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // ── File Upload Handler (Day 8) ─────────────────────────────
  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadStatus(`Uploading "${file.name}"...`);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (res.ok) {
        setUploadStatus(`✅ "${file.name}" ingested (${data.chunksCreated} chunks). Now ask questions about it!`);
      } else {
        setUploadStatus(`❌ Upload failed: ${data.error}`);
      }
    } catch {
      setUploadStatus("❌ Upload failed: network error");
    }

    // Reset the input
    e.target.value = "";
  }

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">
            {useRag ? "📄 Chat with Document" : "💬 AI Chat"}
          </h1>
          <p className="text-sm text-gray-500">
            {useRag ? "Day 8 — RAG-powered Q&A" : "Day 7 — Streaming responses"}
          </p>
        </div>
        <a href="/" className="text-sm text-gray-500 hover:text-gray-800">
          ← Back
        </a>
      </header>

      {/* RAG Upload Area (only shown on /chat?rag=true) */}
      {useRag && (
        <div className="bg-blue-50 border-b border-blue-100 px-6 py-3">
          <div className="flex items-center gap-4">
            <label className="cursor-pointer bg-blue-600 text-white text-sm px-4 py-2 rounded-md hover:bg-blue-700 transition-colors">
              📎 Upload .txt or .pdf
              <input
                type="file"
                accept=".txt,.pdf"
                className="hidden"
                onChange={handleFileUpload}
              />
            </label>
            {uploadStatus && (
              <p className="text-sm text-blue-700">{uploadStatus}</p>
            )}
          </div>
        </div>
      )}

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto px-6 py-6 space-y-4">
        {messages.length === 0 && (
          <div className="text-center text-gray-400 mt-16">
            <p className="text-4xl mb-4">🤖</p>
            <p className="text-lg font-medium text-gray-500">
              {useRag
                ? "Upload a document above, then ask questions about it."
                : "Start a conversation. Responses stream in real-time."}
            </p>
            <p className="text-sm mt-2">
              Try: &quot;Explain the difference between RAG and fine-tuning&quot;
            </p>
          </div>
        )}

        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                message.role === "user"
                  ? "bg-gray-900 text-white rounded-tr-sm"
                  : "bg-white border border-gray-200 text-gray-800 rounded-tl-sm shadow-sm"
              }`}
            >
              {/* Role label for assistant */}
              {message.role === "assistant" && (
                <p className="text-xs text-gray-400 mb-1 font-medium">AI</p>
              )}
              <p className="whitespace-pre-wrap">{message.content}</p>
            </div>
          </div>
        ))}

        {/* Loading indicator */}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white border border-gray-200 rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm">
              <div className="flex gap-1 items-center h-5">
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:0ms]" />
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:150ms]" />
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:300ms]" />
              </div>
            </div>
          </div>
        )}

        {/* Error message */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm">
            ⚠️ Error: {error.message}. Check your API key in .env.local.
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="bg-white border-t border-gray-200 px-6 py-4">
        <form onSubmit={handleSubmit} className="flex gap-3">
          <input
            value={input}
            onChange={handleInputChange}
            placeholder={
              useRag ? "Ask a question about your document..." : "Type a message..."
            }
            className="flex-1 bg-gray-100 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-gray-900 transition-all"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="bg-gray-900 text-white px-5 py-3 rounded-xl text-sm font-medium hover:bg-gray-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            Send
          </button>
        </form>
        <p className="text-xs text-gray-400 mt-2 text-center">
          Model: {process.env.NEXT_PUBLIC_DEFAULT_MODEL ?? "gpt-4o-mini"} ·{" "}
          <a
            href="https://smith.langchain.com"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-gray-600"
          >
            View LangSmith traces →
          </a>
        </p>
      </div>
    </div>
  );
}

// src/types/index.ts
//
// ═══════════════════════════════════════════════════════════════
// Shared TypeScript Types
// ═══════════════════════════════════════════════════════════════
//
// DAY 6 CONCEPT: Zod + TypeScript for structured LLM outputs
//
// Why this matters: LLMs return unstructured text by default.
// We use Zod schemas to FORCE the LLM to return valid, typed JSON.
// If the LLM returns something wrong, Zod catches it at runtime.
//
// Pattern:
//   1. Define a Zod schema (source of truth)
//   2. Derive the TypeScript type from it: z.infer<typeof schema>
//   3. Pass the schema to LangChain's structured output parser
// ═══════════════════════════════════════════════════════════════

import { z } from "zod";

// ── Task (Day 6 Exercise) ────────────────────────────────────────
// The LLM must parse natural language into this exact shape
export const TaskSchema = z.object({
  title: z.string().describe("Short title of the task"),
  description: z.string().describe("Detailed description of what needs to be done"),
  dueDate: z
    .string()
    .nullable()
    .describe("ISO 8601 date string, or null if no date was mentioned"),
  priority: z
    .enum(["low", "medium", "high"])
    .describe("Inferred priority based on urgency language"),
  tags: z
    .array(z.string())
    .describe("Relevant tags, e.g. ['personal', 'call', 'finance']"),
});

export type Task = z.infer<typeof TaskSchema>;

// ── Chat Message ─────────────────────────────────────────────────
export const ChatMessageSchema = z.object({
  id: z.string(),
  role: z.enum(["user", "assistant", "system"]),
  content: z.string(),
  timestamp: z.date(),
  metadata: z
    .object({
      model: z.string().optional(),
      tokensUsed: z.number().optional(),
      fromDocument: z.boolean().optional(), // Day 8: was this from RAG?
    })
    .optional(),
});

export type ChatMessage = z.infer<typeof ChatMessageSchema>;

// ── Document Ingestion Result ─────────────────────────────────────
export const IngestionResultSchema = z.object({
  success: z.boolean(),
  fileName: z.string(),
  chunksCreated: z.number(),
  message: z.string(),
});

export type IngestionResult = z.infer<typeof IngestionResultSchema>;

// ── Research Agent Output (Day 3 / Capstone reference) ───────────
export const ResearchReportSchema = z.object({
  companyName: z.string(),
  summary: z.string().describe("2-3 sentence company overview"),
  recentNews: z
    .array(
      z.object({
        headline: z.string(),
        date: z.string(),
        relevance: z.string(),
      })
    )
    .max(5),
  outreachEmail: z.object({
    subject: z.string(),
    body: z.string(),
    callToAction: z.string(),
  }),
});

export type ResearchReport = z.infer<typeof ResearchReportSchema>;

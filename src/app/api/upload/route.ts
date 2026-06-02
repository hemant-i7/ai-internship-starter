// src/app/api/upload/route.ts
//
// ═══════════════════════════════════════════════════════════════
// DAY 8 DELIVERABLE — File Upload + RAG Ingestion Route
// ═══════════════════════════════════════════════════════════════
//
// This route accepts a .txt or .pdf file, chunks it, creates
// embeddings, and stores them in a vector database (Pinecone).
//
// RAG Pipeline:
//   File → Parse Text → Split into Chunks → Embed → Store in DB
//
// Concepts demonstrated:
//   • Next.js FormData handling
//   • LangChain document loaders
//   • Text splitter configuration
//   • OpenAI embeddings
//   • Pinecone vector store upsert
//
// Exercise: After understanding this, try:
//   1. Add support for .docx files (hint: look at mammoth.js)
//   2. Return the number of chunks created to the frontend
//   3. Add a "namespace" parameter to separate different users' docs
// ═══════════════════════════════════════════════════════════════

import { NextRequest, NextResponse } from "next/server";
import { ingestDocument } from "@/lib/langchain/rag-pipeline";

export const runtime = "nodejs";

// Max file size: 10MB
const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ALLOWED_TYPES = ["text/plain", "application/pdf"];

export async function POST(req: NextRequest) {
  try {
    // 1. Parse the multipart form data
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    // 2. Validate file type and size
    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json(
        { error: `Unsupported file type: ${file.type}. Allowed: .txt, .pdf` },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: "File too large. Maximum size: 10MB" },
        { status: 400 }
      );
    }

    // 3. Convert file to buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // 4. Run the RAG ingestion pipeline
    const result = await ingestDocument({
      buffer,
      fileName: file.name,
      fileType: file.type,
    });

    return NextResponse.json({
      success: true,
      fileName: file.name,
      chunksCreated: result.chunksCreated,
      message: `Successfully ingested ${result.chunksCreated} chunks from "${file.name}"`,
    });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json(
      {
        error: "Failed to process file",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

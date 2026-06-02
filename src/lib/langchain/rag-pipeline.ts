// src/lib/langchain/rag-pipeline.ts
//
// ═══════════════════════════════════════════════════════════════
// RAG Pipeline — Ingest documents & retrieve relevant chunks
// ═══════════════════════════════════════════════════════════════
//
// RAG = Retrieval Augmented Generation
//
// The pipeline has two phases:
//
// INGESTION (write):
//   File → Parse → Split into Chunks → Embed → Store in Pinecone
//
// RETRIEVAL (read):
//   User Query → Embed Query → Similarity Search → Top-K Chunks
//   Those chunks are then passed to the LLM as context.
//
// Key concept: CHUNKING STRATEGY matters a lot.
//   Too small chunks = lose context ("the king" without "the king of France")
//   Too large chunks = noisy retrieval + hit token limits
//   Sweet spot: ~500 tokens with 50-token overlap
//
// Exercise: Try different chunk sizes (200, 500, 1000) and see how
//           the quality of answers changes.
// ═══════════════════════════════════════════════════════════════

import { OpenAIEmbeddings } from "@langchain/openai";
import { PineconeStore } from "@langchain/pinecone";
import { Pinecone } from "@pinecone-database/pinecone";
import { RecursiveCharacterTextSplitter } from "langchain/text_splitter";
import { Document } from "@langchain/core/documents";

// ── Pinecone client (lazy singleton) ────────────────────────────
let pineconeClient: Pinecone | null = null;

function getPineconeClient(): Pinecone {
  if (!pineconeClient) {
    if (!process.env.PINECONE_API_KEY) {
      throw new Error(
        "PINECONE_API_KEY is not set. Add it to .env.local\n" +
          "Get your key at: https://app.pinecone.io/"
      );
    }
    pineconeClient = new Pinecone({ apiKey: process.env.PINECONE_API_KEY });
  }
  return pineconeClient;
}

// ── Embeddings model ─────────────────────────────────────────────
// text-embedding-3-small is cheap and good enough for demos
function getEmbeddings(): OpenAIEmbeddings {
  return new OpenAIEmbeddings({
    modelName: "text-embedding-3-small",
  });
}

// ── INGESTION ────────────────────────────────────────────────────
interface IngestOptions {
  buffer: Buffer;
  fileName: string;
  fileType: string;
}

interface IngestResult {
  chunksCreated: number;
}

export async function ingestDocument({
  buffer,
  fileName,
  fileType,
}: IngestOptions): Promise<IngestResult> {
  // Step 1: Parse the file to plain text
  let rawText = "";

  if (fileType === "text/plain") {
    rawText = buffer.toString("utf-8");
  } else if (fileType === "application/pdf") {
    // Dynamic import to avoid bundling issues
    const pdfParse = (await import("pdf-parse")).default;
    const pdfData = await pdfParse(buffer);
    rawText = pdfData.text;
  } else {
    throw new Error(`Unsupported file type: ${fileType}`);
  }

  if (!rawText.trim()) {
    throw new Error("File appears to be empty or could not be parsed");
  }

  // Step 2: Split into chunks
  // RecursiveCharacterTextSplitter tries to split on paragraphs,
  // then sentences, then words — keeping semantic units together
  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: 500,      // ~500 characters per chunk (≈ 125 tokens)
    chunkOverlap: 50,    // 50 char overlap so context isn't lost at chunk boundaries
    separators: ["\n\n", "\n", ". ", " ", ""],
  });

  const docs = await splitter.createDocuments(
    [rawText],
    [{ source: fileName, uploadedAt: new Date().toISOString() }]
  );

  // Step 3: Store in Pinecone
  const pinecone = getPineconeClient();
  const index = pinecone.Index(
    process.env.PINECONE_INDEX_NAME ?? "ai-internship"
  );

  await PineconeStore.fromDocuments(docs, getEmbeddings(), {
    pineconeIndex: index,
    namespace: "default", // Exercise: use user ID here for multi-user support
  });

  console.log(
    `[RAG] Ingested "${fileName}": ${docs.length} chunks stored in Pinecone`
  );

  return { chunksCreated: docs.length };
}

// ── RETRIEVAL ────────────────────────────────────────────────────
export async function getVectorStoreRetriever() {
  const pinecone = getPineconeClient();
  const index = pinecone.Index(
    process.env.PINECONE_INDEX_NAME ?? "ai-internship"
  );

  const vectorStore = await PineconeStore.fromExistingIndex(getEmbeddings(), {
    pineconeIndex: index,
    namespace: "default",
  });

  // Return top 4 most relevant chunks for each query
  return vectorStore.asRetriever({ k: 4 });
}

// ── MOCK (for local dev without Pinecone) ──────────────────────
// Uncomment this and replace the functions above to test without Pinecone
//
// export async function ingestDocument() {
//   return { chunksCreated: 3 }; // fake it
// }
//
// export async function getVectorStoreRetriever() {
//   return {
//     getRelevantDocuments: async () => [
//       new Document({ pageContent: "This is a mock chunk for local testing." }),
//     ],
//   };
// }

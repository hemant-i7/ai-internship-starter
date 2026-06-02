# Day 8 — Code-Based RAG & File Upload

## 🎯 Today's Goal
Let users upload a document and ask questions about it. The LLM answers from the document, not from its training data.

---

## 📚 Morning Theory (45 min)

### The RAG Pipeline (Code version)
```
INGESTION (write once):
  File Upload
      ↓
  Parse text  (pdf-parse for PDF, Buffer.toString for .txt)
      ↓
  Split into chunks  (RecursiveCharacterTextSplitter)
      ↓
  Embed each chunk  (OpenAI text-embedding-3-small)
      ↓
  Store in Pinecone  (vector DB)

RETRIEVAL (every query):
  User Question
      ↓
  Embed the question  (same embedding model)
      ↓
  Find similar chunks  (cosine similarity in Pinecone)
      ↓
  Top 4 chunks → injected into system prompt
      ↓
  LLM answers using ONLY those chunks
```

### Chunking Strategy
This is where most people get it wrong.

| Chunk Size | Problem |
|---|---|
| Too small (100 chars) | "the king" without "the king of France" |
| Too large (5000 chars) | Noisy, hits token limits, expensive |
| **Good (500 chars + 50 overlap)** | Semantic units preserved |

`overlap` means consecutive chunks share 50 characters. This prevents losing context at boundaries.

### Pinecone Setup
1. Go to https://app.pinecone.io
2. Create a free account
3. Create an index: name=`ai-internship`, dimensions=`1536`, metric=`cosine`
4. Copy your API key to `.env.local`

---

## 🔨 Hands-on

### Step 1: Set up Pinecone
Add to `.env.local`:
```
PINECONE_API_KEY=your-key-here
PINECONE_INDEX_NAME=ai-internship
```

### Step 2: Open the RAG-enabled chat
```
http://localhost:3000/chat?rag=true
```

### Step 3: Upload and test
1. Click "Upload .txt or .pdf"
2. Upload a document (try any lecture PDF or text file)
3. Ask specific questions about the content
4. Ask something NOT in the document — does the LLM admit it doesn't know?

### Step 4: Read the source
- `src/lib/langchain/rag-pipeline.ts` — ingestion + retrieval
- `src/app/api/upload/route.ts` — file validation + ingestion trigger

---

## 📦 Daily Deliverable

RAG-enabled chat that:
- ✅ Accepts .txt and .pdf uploads (with size validation)
- ✅ Chunks and embeds the document into Pinecone
- ✅ Answers questions from document content
- ✅ Tells the user when something isn't in the document
- ✅ Shows a count of how many chunks were created after upload

**Test your system:**
Upload this sentence as a .txt file:
```
The secret code is BANANA42.
```
Ask: "What is the secret code?"
The answer should be BANANA42.

Now ask: "What is the capital of France?"
The LLM should say it can't find that in the document.

---

## 💡 Without Pinecone
If you don't have a Pinecone account yet, look at the bottom of `rag-pipeline.ts` — there's a mock implementation you can uncomment for local testing.

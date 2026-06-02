# LangChain Cheatsheet (TypeScript)

Quick reference for Days 5–8.

---

## Setup

```typescript
import { ChatOpenAI } from "@langchain/openai";
import { ChatPromptTemplate, MessagesPlaceholder } from "@langchain/core/prompts";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { HumanMessage, AIMessage, SystemMessage } from "@langchain/core/messages";
```

---

## Basic Chain

```typescript
const model = new ChatOpenAI({ modelName: "gpt-4o-mini", temperature: 0 });
const prompt = ChatPromptTemplate.fromMessages([
  ["system", "You are a helpful assistant."],
  ["human", "{input}"],
]);
const chain = prompt.pipe(model).pipe(new StringOutputParser());

const result = await chain.invoke({ input: "Hello!" });
```

---

## Chat with History

```typescript
const prompt = ChatPromptTemplate.fromMessages([
  ["system", "You are helpful."],
  new MessagesPlaceholder("history"),  // ← injects message array here
  ["human", "{input}"],
]);

await chain.invoke({
  history: [
    new HumanMessage("My name is Arjun"),
    new AIMessage("Nice to meet you, Arjun!"),
  ],
  input: "What's my name?",
});
// → "Your name is Arjun."
```

---

## Structured Output with Zod

```typescript
import { z } from "zod";
import { StructuredOutputParser } from "langchain/output_parsers";

const schema = z.object({
  name: z.string(),
  age: z.number(),
  tags: z.array(z.string()),
});

const parser = StructuredOutputParser.fromZodSchema(schema);

const prompt = ChatPromptTemplate.fromTemplate(
  `Extract person info. {format_instructions}\n\nText: {input}`
);

const chain = prompt.pipe(model).pipe(parser);

const result = await chain.invoke({
  input: "Priya is 24 years old and loves hiking and cooking.",
  format_instructions: parser.getFormatInstructions(),
});
// result is typed as { name: string, age: number, tags: string[] }
```

---

## Streaming

```typescript
const stream = await chain.stream({ input: "Tell me a story" });

for await (const chunk of stream) {
  process.stdout.write(chunk); // prints each token as it arrives
}
```

---

## LangSmith Tracing

```env
# .env.local
LANGCHAIN_API_KEY=ls__your_key
LANGCHAIN_TRACING_V2=true
LANGCHAIN_PROJECT=my-project
```

That's all — tracing is automatic once these are set.
View traces at: https://smith.langchain.com

---

## Cost-Saving Tips

```typescript
// Development: use cheap model
const model = new ChatOpenAI({ modelName: "gpt-4o-mini" }); // ~30x cheaper than gpt-4o

// Always set maxTokens
const model = new ChatOpenAI({ maxTokens: 500 });

// Cache repeated identical calls (coming in LangChain 0.3)
// For now: cache manually with a Map keyed on prompt hash
```

---

## Debug Checklist

1. Check LangSmith trace — what exact prompt did the LLM receive?
2. Check `.env.local` — is the API key actually set?
3. Check model name spelling — `"gpt-4o-mini"` not `"gpt4-o-mini"`
4. Check `await` — every LangChain call is async
5. Check temperature — for JSON parsing, use `0`

import Link from "next/link";

const days = [
  { day: 1, title: "Prompt Engineering", status: "theory", path: null },
  { day: 2, title: "n8n Automation", status: "theory", path: null },
  { day: 3, title: "Multi-Agent Systems", status: "theory", path: null },
  { day: 4, title: "RAG Basics", status: "theory", path: null },
  { day: 5, title: "TypeScript + LangChain", status: "code", path: null },
  { day: 6, title: "Tools + Structured Outputs", status: "code", path: null },
  { day: 7, title: "Next.js Streaming Chat", status: "app", path: "/chat" },
  { day: 8, title: "Code-Based RAG", status: "app", path: "/chat?rag=true" },
  { day: 9, title: "Capstone Build", status: "capstone", path: null },
  { day: 10, title: "Demo Day", status: "capstone", path: null },
];

const statusColors: Record<string, string> = {
  theory: "bg-blue-100 text-blue-700",
  code: "bg-purple-100 text-purple-700",
  app: "bg-green-100 text-green-700",
  capstone: "bg-orange-100 text-orange-700",
};

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="mb-10">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            🤖 AI Engineering Internship
          </h1>
          <p className="text-gray-500 text-lg">
            10-day program · From AI consumer → AI builder
          </p>
        </div>

        {/* Setup banner */}
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-8">
          <h2 className="font-semibold text-amber-800 mb-1">⚙️ First time here?</h2>
          <p className="text-amber-700 text-sm">
            Copy <code className="bg-amber-100 px-1 rounded">.env.example</code> →{" "}
            <code className="bg-amber-100 px-1 rounded">.env.local</code> and add
            your API keys. Then run{" "}
            <code className="bg-amber-100 px-1 rounded">npm install && npm run dev</code>.
          </p>
        </div>

        {/* Day cards */}
        <div className="grid gap-3">
          {days.map(({ day, title, status, path }) => (
            <div
              key={day}
              className="bg-white border border-gray-200 rounded-lg p-4 flex items-center justify-between hover:border-gray-300 transition-colors"
            >
              <div className="flex items-center gap-4">
                <span className="text-2xl font-bold text-gray-300 w-8">
                  {day}
                </span>
                <div>
                  <p className="font-medium text-gray-800">{title}</p>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColors[status]}`}
                  >
                    {status === "theory" && "📚 Phase 1 · Low-code"}
                    {status === "code" && "💻 Phase 2 · TypeScript"}
                    {status === "app" && "🚀 Phase 2 · Full-stack"}
                    {status === "capstone" && "🏆 Phase 3 · Capstone"}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {path ? (
                  <Link
                    href={path}
                    className="text-sm bg-gray-900 text-white px-3 py-1.5 rounded-md hover:bg-gray-700 transition-colors"
                  >
                    Open App →
                  </Link>
                ) : (
                  <span className="text-xs text-gray-400">See days/ folder</span>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Footer links */}
        <div className="mt-10 flex gap-6 text-sm text-gray-500">
          <a
            href="https://smith.langchain.com"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-gray-800"
          >
            📊 LangSmith Traces
          </a>
          <a
            href="https://platform.openai.com/usage"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-gray-800"
          >
            💰 OpenAI Usage
          </a>
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-gray-800"
          >
            📁 GitHub Repo
          </a>
        </div>
      </div>
    </main>
  );
}

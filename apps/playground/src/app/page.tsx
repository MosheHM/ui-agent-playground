import Link from "next/link";

interface DemoCard {
  href: string;
  protocol: string;
  color: string;
  dotColor: string;
  borderColor: string;
  emoji: string;
  title: string;
  description: string;
  tags: string[];
  pros: string[];
  cons: string[];
}

const DEMOS: DemoCard[] = [
  {
    href: "/demo/mcp",
    protocol: "MCP",
    color: "from-orange-900/40 to-orange-950/60",
    dotColor: "bg-orange-500",
    borderColor: "border-orange-700/40 hover:border-orange-500/70",
    emoji: "🔌",
    title: "MCP-Apps Technology",
    description:
      "Model Context Protocol — an open standard where the AI calls tools on external MCP servers. Each tool returns a typed UI payload that the chat front-end renders.",
    tags: ["@modelcontextprotocol/sdk", "JSON-RPC 2.0", "Tool Calling"],
    pros: ["Open standard", "Works with any provider", "External service integration"],
    cons: ["Requires MCP server setup", "Extra network hop"],
  },
  {
    href: "/demo/a2ui",
    protocol: "A2UI",
    color: "from-blue-900/40 to-blue-950/60",
    dotColor: "bg-blue-500",
    borderColor: "border-blue-700/40 hover:border-blue-500/70",
    emoji: "🌊",
    title: "Google A2UI Protocol",
    description:
      "Agent-to-UI — the AI streams interleaved text and typed UI events over SSE. The front-end progressively renders rich components as events arrive in real time.",
    tags: ["@ai-sdk/google", "SSE Streaming", "Gemini"],
    pros: ["Progressive rendering", "Native streaming", "Typed events"],
    cons: ["Google-centric", "Newer spec"],
  },
  {
    href: "/demo/classic",
    protocol: "Classic",
    color: "from-green-900/40 to-green-950/60",
    dotColor: "bg-green-500",
    borderColor: "border-green-700/40 hover:border-green-500/70",
    emoji: "⚡",
    title: "Classic Conditional Rendering",
    description:
      "The LLM is given a component catalog in its system prompt and returns structured JSON selecting a component and its props. A static registry maps the name to a React component.",
    tags: ["Zod Schemas", "generateObject", "Component Registry"],
    pros: ["Simple", "Any provider", "Full type safety"],
    cons: ["No streaming UI", "Catalog size limits context"],
  },
];

const COMPARISON = [
  { dimension: "Standardization", mcp: "Open (IETF draft)", a2ui: "Google spec", classic: "Ad-hoc / convention" },
  { dimension: "Transport", mcp: "JSON-RPC / HTTP-SSE", a2ui: "SSE / WebSocket", classic: "HTTP JSON" },
  { dimension: "Type Safety", mcp: "Tool schemas", a2ui: "Proto / JSON Schema", classic: "Zod" },
  { dimension: "Progressive UI", mcp: "Partial", a2ui: "Native ✓", classic: "Limited" },
  { dimension: "Multi-provider", mcp: "Yes ✓", a2ui: "Gemini-centric", classic: "Yes ✓" },
  { dimension: "Complexity", mcp: "Medium", a2ui: "Low–Medium", classic: "Low ✓" },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gray-950 text-gray-100">
      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 pt-20 pb-12 text-center">
        <div className="inline-flex items-center gap-2 text-xs text-gray-400 bg-gray-800 border border-gray-700 rounded-full px-4 py-1.5 mb-6">
          <span className="w-2 h-2 bg-green-400 rounded-full" />
          Demo Mode Active — No API key required
        </div>

        <h1 className="text-5xl font-black tracking-tight mb-4">
          <span className="text-white">UI Generation</span>{" "}
          <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-purple-400 bg-clip-text text-transparent">
            Playground
          </span>
        </h1>

        <p className="text-xl text-gray-400 max-w-2xl mx-auto leading-relaxed">
          Explore three protocols for rendering{" "}
          <span className="text-white font-medium">rich, interactive UI</span> directly inside an AI
          chat interface — side by side, with full protocol inspection.
        </p>

        <div className="flex flex-wrap justify-center gap-3 mt-8 text-sm text-gray-300">
          {["Weather Dashboards", "Stock Tickers", "Analytics Tables", "Multi-Step Forms"].map(
            (tag) => (
              <span key={tag} className="bg-gray-800 border border-gray-700 rounded-full px-3 py-1">
                {tag}
              </span>
            )
          )}
        </div>
      </section>

      {/* Demo cards */}
      <section className="max-w-6xl mx-auto px-6 pb-16">
        <div className="grid md:grid-cols-3 gap-6">
          {DEMOS.map((demo) => (
            <Link
              key={demo.href}
              href={demo.href}
              className={`rounded-2xl border ${demo.borderColor} bg-gradient-to-b ${demo.color} p-6 flex flex-col gap-4 transition-all hover:scale-[1.02] hover:shadow-2xl`}
            >
              <div className="flex items-center justify-between">
                <span className="text-3xl">{demo.emoji}</span>
                <span
                  className={`w-2.5 h-2.5 rounded-full ${demo.dotColor}`}
                  title={demo.protocol}
                />
              </div>

              <div>
                <p className="text-xs text-gray-400 font-mono mb-1">{demo.protocol}</p>
                <h2 className="text-white font-bold text-lg leading-snug">{demo.title}</h2>
                <p className="text-gray-400 text-sm mt-2 leading-relaxed">{demo.description}</p>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {demo.tags.map((t) => (
                  <span key={t} className="text-[10px] bg-black/30 text-gray-300 rounded-full px-2 py-0.5 font-mono">
                    {t}
                  </span>
                ))}
              </div>

              <div className="mt-auto grid grid-cols-2 gap-3 text-xs">
                <div>
                  <p className="text-green-400 font-medium mb-1">Pros</p>
                  {demo.pros.map((p) => (
                    <p key={p} className="text-gray-400">+ {p}</p>
                  ))}
                </div>
                <div>
                  <p className="text-red-400 font-medium mb-1">Cons</p>
                  {demo.cons.map((c) => (
                    <p key={c} className="text-gray-400">− {c}</p>
                  ))}
                </div>
              </div>

              <div className="text-indigo-400 text-sm font-medium">
                Open demo →
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Comparison table */}
      <section className="max-w-6xl mx-auto px-6 pb-20">
        <h2 className="text-white text-2xl font-bold mb-6 text-center">Protocol Comparison</h2>
        <div className="rounded-2xl border border-gray-800 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-900 border-b border-gray-800">
                <th className="px-5 py-3.5 text-left text-gray-400 font-medium">Dimension</th>
                <th className="px-5 py-3.5 text-left text-orange-400 font-medium">🔌 MCP</th>
                <th className="px-5 py-3.5 text-left text-blue-400 font-medium">🌊 A2UI</th>
                <th className="px-5 py-3.5 text-left text-green-400 font-medium">⚡ Classic</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {COMPARISON.map((row) => (
                <tr key={row.dimension} className="hover:bg-gray-900/50 transition-colors">
                  <td className="px-5 py-3 text-gray-300 font-medium">{row.dimension}</td>
                  <td className="px-5 py-3 text-gray-400">{row.mcp}</td>
                  <td className="px-5 py-3 text-gray-400">{row.a2ui}</td>
                  <td className="px-5 py-3 text-gray-400">{row.classic}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-800 py-6 text-center text-xs text-gray-500">
        UI Generation Playground · Built with Next.js 14, Vercel AI SDK, Recharts, TailwindCSS
      </footer>
    </div>
  );
}

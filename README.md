# ui-agent-playground

A hands-on playground demonstrating **three protocols for rendering rich, interactive UI directly inside an AI chat application**.

---

## What's Inside

| Demo | Protocol | Description |
|------|----------|-------------|
| 🔌 [MCP](apps/playground/src/app/demo/mcp/) | Model Context Protocol | AI calls tools on MCP servers; tool results contain the UI component payload |
| 🌊 [A2UI](apps/playground/src/app/demo/a2ui/) | Google Agent-to-UI | AI streams typed UI events interleaved with text; front-end renders components progressively |
| ⚡ [Classic](apps/playground/src/app/demo/classic/) | Conditional Rendering | LLM receives a component catalog in system prompt and returns structured JSON |

See **[PLAN.md](PLAN.md)** for the full architecture document.

---

## Shared Complex UI Components

All three demos render the same components so the only variable is the rendering protocol:

- 🌤️ **WeatherDashboard** — 7-day forecast, temperature area chart, wind/humidity
- 📈 **StockTicker** — Live-style sparklines, % change badges, market cap
- 📊 **AnalyticsTable** — Sortable/filterable table with CSV export
- 📝 **FormWizard** — Multi-step form with validation, progress bar, summary step

---

## Quick Start

```bash
cd apps/playground
npm install
npm run dev
# Open http://localhost:3000
```

**Demo mode** — works without any API key, using pre-scripted responses.

**With a real LLM** — add your key to `apps/playground/.env.local`:
```bash
OPENAI_API_KEY=sk-...           # for MCP + Classic demos
GOOGLE_GENERATIVE_AI_API_KEY=…  # for A2UI demo (Gemini)
```

---

## Tech Stack

Next.js 14 · Vercel AI SDK · Recharts · TailwindCSS · Zod · @modelcontextprotocol/sdk

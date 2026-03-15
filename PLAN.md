# UI Generation Playground — Architecture Plan

## Vision

A hands-on playground that demonstrates **how AI chat applications can render rich, interactive UI** beyond plain text.  
Each of the three sections below uses a *different protocol / pattern* to let the AI decide what to show, while sharing the same set of "complex UI components" (weather dashboard, stock ticker, analytics table, multi-step form wizard) so you can compare the approaches side-by-side.

---

## The Three Rendering Approaches

### 1. MCP-Apps Technology (Model Context Protocol)

**What it is**  
[Model Context Protocol](https://modelcontextprotocol.io/) (MCP) is an open standard pioneered by Anthropic that lets an AI model talk to external *tool servers* over a standardised JSON-RPC protocol.  
In the UI context, those tool servers **return structured data** (or even serialised component trees) that the chat front-end knows how to render.

**How it works in this playground**

```
User message
   │
   ▼
Chat route (Next.js API route)
   │  streamText({ model, tools: mcpClient.tools() })
   ▼
AI model calls an MCP tool (e.g. "render_weather_widget")
   │
   ▼
MCP Server (local Node.js process or remote HTTP server)
   │  returns { component: "WeatherDashboard", props: { city: "NY", … } }
   ▼
Chat UI reads tool result → mounts <WeatherDashboard … />
```

**Key packages**
- `@modelcontextprotocol/sdk` — MCP client + server
- `ai` (Vercel AI SDK) — `streamText`, `experimental_createMCPClient`
- Next.js App Router API route as the chat back-end

**Demo scenario**  
User types *"Show me the weather in Tokyo and compare it with London"* → AI calls the `render_weather_widget` MCP tool twice → chat stream embeds two `<WeatherDashboard>` cards side-by-side.

---

### 2. Google A2UI Protocol (Agent-to-UI)

**What it is**  
Google's **Agent-to-UI (A2UI)** is a specification (part of the Agent Development Kit / Vertex AI Agent Builder ecosystem) where an agent emits *typed UI events* alongside text.  
Each event carries a `component` discriminant and a typed `data` payload; the front-end maps these events to React components.  
The protocol is transport-agnostic (can run over Server-Sent Events, WebSockets, or gRPC streaming).

**How it works in this playground**

```
User message
   │
   ▼
Chat route — calls Gemini / Vertex AI (streaming)
   │  model emits interleaved TextPart + FunctionCallPart (A2UI events)
   ▼
SSE stream parsed by useChat / custom hook
   │
   ▼
A2UIRenderer component
   │  switch(event.component) { case "StockTicker": … }
   ▼
Rendered <StockTicker symbol="GOOG" … />
```

**Key packages**
- `@google/generative-ai` or `@google-cloud/vertexai`
- `ai` (Vercel AI SDK) — Gemini provider
- Custom `A2UIRenderer` that maps event payloads → React components

**Demo scenario**  
User types *"Give me a live overview of the top 5 tech stocks"* → Gemini streams text + A2UI events → front-end progressively renders `<StockTicker>` cards as they arrive.

---

### 3. Classic Conditional Rendering (Component Registry)

**What it is**  
The simplest and most widely-used approach.  
The system prompt tells the LLM exactly which React components are available (name, description, JSON Schema of props).  
The LLM outputs a **structured JSON response** (via `tool_calls` or `response_format: json_object`) that names the component and provides its props.  
The front-end has a static **component registry** and renders `registry[name](props)`.

**How it works in this playground**

```
System prompt includes component catalog:
  { "WeatherDashboard": { props: { city, unit } },
    "AnalyticsTable": { props: { dataset, columns } },
    "FormWizard": { props: { steps[] } },
    … }

User message
   │
   ▼
Chat route — streamObject / generateObject with JSON schema
   │
   ▼
AI returns { component: "AnalyticsTable", props: { … } }
   │
   ▼
ComponentRegistry[component](props) → <AnalyticsTable … />
```

**Key packages**
- `ai` (Vercel AI SDK) — `streamObject`, `generateObject`, `tool`
- `zod` — schema definitions that double as TypeScript types and LLM constraints

**Demo scenario**  
User types *"Analyse my sales data and show the breakdown by region"* → LLM picks `<AnalyticsTable>` with the right columns → table appears in the chat; user can ask follow-up questions.

---

## Shared "Complex UI" Components

These components are **shared across all three demos** so the rendering protocol is the only variable:

| Component | Description | Props |
|-----------|-------------|-------|
| `WeatherDashboard` | 7-day forecast, temperature chart (Recharts), wind/humidity gauges | `city`, `unit`, `forecast[]` |
| `StockTicker` | Real-time-style sparkline, % change badge, market cap | `symbol`, `name`, `price`, `change`, `history[]` |
| `AnalyticsTable` | Sortable/filterable table with pagination, export to CSV | `columns[]`, `rows[]`, `title` |
| `FormWizard` | Multi-step form with validation, progress bar, summary step | `steps[]`, `onComplete` |
| `MapEmbed` | Interactive map with markers + info cards | `center`, `zoom`, `markers[]` |

---

## Project Structure

```
ui-agent-playground/
├── PLAN.md                     ← this file
├── apps/
│   └── playground/             ← Next.js 14 App Router app
│       ├── app/
│       │   ├── page.tsx                ← Landing / navigation page
│       │   ├── layout.tsx
│       │   ├── demo/
│       │   │   ├── mcp/
│       │   │   │   ├── page.tsx        ← MCP demo chat UI
│       │   │   │   └── route.ts        ← /api/chat/mcp  (Next.js route handler)
│       │   │   ├── a2ui/
│       │   │   │   ├── page.tsx        ← A2UI demo chat UI
│       │   │   │   └── route.ts        ← /api/chat/a2ui
│       │   │   └── classic/
│       │   │       ├── page.tsx        ← Classic demo chat UI
│       │   │       └── route.ts        ← /api/chat/classic
│       │   └── api/
│       │       └── mcp-server/
│       │           └── route.ts        ← Lightweight in-process MCP server
│       ├── components/
│       │   ├── ui/                     ← shadcn/ui base components
│       │   ├── shared/
│       │   │   ├── WeatherDashboard.tsx
│       │   │   ├── StockTicker.tsx
│       │   │   ├── AnalyticsTable.tsx
│       │   │   ├── FormWizard.tsx
│       │   │   └── MapEmbed.tsx
│       │   ├── chat/
│       │   │   ├── ChatWindow.tsx      ← reusable chat UI shell
│       │   │   ├── MessageBubble.tsx
│       │   │   └── ToolResultFrame.tsx ← renders the AI-chosen component
│       │   ├── mcp/
│       │   │   └── MCPToolResult.tsx
│       │   ├── a2ui/
│       │   │   └── A2UIRenderer.tsx
│       │   └── classic/
│       │       └── ComponentRegistry.tsx
│       ├── lib/
│       │   ├── mcp-client.ts           ← MCP client singleton
│       │   ├── a2ui-parser.ts          ← A2UI event stream parser
│       │   ├── component-registry.ts   ← name → component map + Zod schemas
│       │   └── ai-providers.ts         ← provider factory (OpenAI / Gemini)
│       └── package.json
├── mcp-server/                 ← standalone MCP server (Node.js)
│   ├── src/
│   │   ├── index.ts
│   │   └── tools/
│   │       ├── weather.ts
│   │       ├── stocks.ts
│   │       └── analytics.ts
│   └── package.json
└── README.md
```

---

## Technology Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 (App Router) |
| AI Orchestration | Vercel AI SDK (`ai` v3/v4) |
| AI Providers | OpenAI GPT-4o, Google Gemini 1.5 Pro |
| MCP | `@modelcontextprotocol/sdk` |
| Styling | TailwindCSS + shadcn/ui |
| Charts | Recharts |
| Schema / Validation | Zod |
| State | Zustand (global), React hooks (local) |
| Maps | React Leaflet (or Mapbox GL) |

---

## Implementation Phases

### Phase 1 — Foundation (Week 1)
- [ ] Scaffold Next.js 14 app (`create-next-app`)
- [ ] Add TailwindCSS, shadcn/ui
- [ ] Build shared complex UI components (static / mock data first)
- [ ] Build `ChatWindow` shell with streaming text support

### Phase 2 — Classic Conditional Rendering (Week 1–2)
- [ ] Define Zod schemas for each component's props
- [ ] Build `ComponentRegistry`
- [ ] Implement `/api/chat/classic` route using `streamObject`
- [ ] Wire up `ComponentRegistry` in chat UI
- [ ] Demo: analytics table + form wizard scenarios

### Phase 3 — Google A2UI (Week 2)
- [ ] Research / implement A2UI event schema
- [ ] Build `A2UIRenderer` component
- [ ] Implement `/api/chat/a2ui` route using Gemini provider
- [ ] Demo: stock ticker scenario

### Phase 4 — MCP (Week 2–3)
- [ ] Build standalone MCP server with weather/stocks/analytics tools
- [ ] Implement MCP client in Next.js back-end
- [ ] Implement `/api/chat/mcp` route wiring MCP tools to AI model
- [ ] Build `MCPToolResult` display component
- [ ] Demo: multi-city weather comparison

### Phase 5 — Polish & Comparison Page (Week 3)
- [ ] Landing page with demo navigation + feature comparison table
- [ ] Add "how it works" code-view panel per demo (shows the actual JSON the AI returned)
- [ ] Add latency / token usage stats panel
- [ ] Mobile-responsive layout
- [ ] Write detailed README

---

## Key Design Decisions

### Why Vercel AI SDK for all three?
The AI SDK provides a unified streaming interface. For MCP we use `experimental_createMCPClient`; for A2UI we use the Gemini provider with structured streaming; for classic we use `streamObject`. This keeps the chat UI layer consistent.

### Why share UI components across approaches?
Isolating the *rendering protocol* as the only variable makes it easy to evaluate trade-offs without changing what's being rendered. The same `<WeatherDashboard>` looks identical whether it was triggered by MCP, A2UI, or classic JSON.

### Mock vs. real data
Phase 1–4 use realistic mock data (generated by the AI or hardcoded fixtures). Phase 5 can swap in real API keys (OpenWeatherMap, Alpha Vantage, etc.) without changing any component code.

---

## Comparison of Approaches

| Dimension | MCP | A2UI | Classic |
|-----------|-----|------|---------|
| Standardization | Open standard (IETF draft) | Google-proprietary | Ad-hoc / convention |
| Transport | JSON-RPC over stdio / HTTP-SSE | SSE / WebSocket | HTTP JSON |
| Type safety | Tool input/output schemas | Proto / JSON schema | Zod schema |
| Streaming UI | Possible (tool streams) | Native (progressive events) | Limited (object stream) |
| Multi-provider | Yes | Gemini-centric | Yes |
| Complexity | Medium (MCP server needed) | Low–Medium | Low |
| Best for | Connecting to external services | Rich progressive UI | Simple structured output |

---

## Next Steps

1. Review this plan and confirm scope / priorities.
2. Decide which AI provider API keys are available (OpenAI / Google / Anthropic).
3. Kick off Phase 1 — scaffold the Next.js app.

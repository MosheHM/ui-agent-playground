import { NextRequest, NextResponse } from "next/server";
import { DEMO_SCENARIOS } from "@/lib/mock-data";

// This route demonstrates the MCP (Model Context Protocol) approach.
// The AI model calls tools served by an MCP server; each tool returns
// structured data that the front-end maps to a UI component.
//
// In demo mode (no OPENAI_API_KEY) we simulate the full MCP tool-call
// round-trip so the UI behaviour is identical.

function pickDemoScenario(userMsg: string) {
  const lower = userMsg.toLowerCase();
  return (
    DEMO_SCENARIOS.classic.find((s) => s.keywords.some((k) => lower.includes(k))) ?? null
  );
}

// Simulated MCP tool call trace shown in the inspector
function buildMCPTrace(component: string, props: unknown) {
  const toolMap: Record<string, string> = {
    WeatherDashboard: "render_weather_widget",
    StockTicker: "render_stock_ticker",
    AnalyticsTable: "render_analytics_table",
    FormWizard: "render_form_wizard",
  };
  return {
    jsonrpc: "2.0",
    method: "tools/call",
    params: {
      name: toolMap[component] ?? "render_unknown",
      arguments: props,
    },
    result: { component, props },
  };
}

export async function POST(req: NextRequest) {
  const { messages } = await req.json() as { messages: { role: string; content: string }[] };
  const lastUserMsg = [...messages].reverse().find((m) => m.role === "user")?.content ?? "";

  // ── DEMO MODE ─────────────────────────────────────────────────────────────
  if (!process.env.OPENAI_API_KEY) {
    const scenario = pickDemoScenario(lastUserMsg);

    if (!scenario) {
      return NextResponse.json({
        text: "I'm in demo mode! Try asking about weather, stocks, sales data, or forms.",
        component: null,
      });
    }

    return NextResponse.json({
      text: scenario.response,
      component: scenario.component,
      props: scenario.props,
      protocolPayload: buildMCPTrace(scenario.component, scenario.props),
    });
  }

  // ── REAL MODE (OpenAI + MCP) ───────────────────────────────────────────────
  // Real implementation would use:
  //   const mcpClient = await experimental_createMCPClient({ transport: { … } });
  //   const tools = await mcpClient.tools();
  //   const result = await streamText({ model, tools, messages });
  // For brevity, we reuse the classic approach here; swap with real MCP when
  // your MCP server is running (see /mcp-server in the repo root).
  const { createOpenAI } = await import("@ai-sdk/openai");
  const { generateObject } = await import("ai");
  const { ComponentSelectorSchema, COMPONENT_CATALOG } = await import("@/lib/component-registry");

  const openai = createOpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const result = await generateObject({
    model: openai("gpt-4o-mini"),
    schema: ComponentSelectorSchema,
    system: `You are a helpful AI assistant with access to MCP tool servers that render UI components.\n\n${COMPONENT_CATALOG}`,
    messages: messages as { role: "user" | "assistant"; content: string }[],
  });

  const sel = result.object;
  return NextResponse.json({
    text: sel.component === "none" ? "Here you go!" : `Here's the ${sel.component}:`,
    component: sel.component === "none" ? null : sel.component,
    props: sel.component === "none" ? null : sel.props,
    protocolPayload: buildMCPTrace(sel.component, sel.props),
  });
}

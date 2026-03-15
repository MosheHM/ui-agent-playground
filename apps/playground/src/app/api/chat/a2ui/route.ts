import { NextRequest, NextResponse } from "next/server";
import { DEMO_SCENARIOS } from "@/lib/mock-data";

// This route demonstrates the Google A2UI (Agent-to-UI) approach.
// The AI streams interleaved text + typed UI events; the front-end
// progressively renders components as the stream arrives.
//
// A2UI event format (simplified):
//   { type: "ui_event", component: string, data: object, eventId: string }
//
// In demo mode we return the same data but wrapped in the A2UI envelope
// so the A2UIRenderer on the client sees the correct payload shape.

function pickDemoScenario(userMsg: string) {
  const lower = userMsg.toLowerCase();
  return (
    DEMO_SCENARIOS.classic.find((s) => s.keywords.some((k) => lower.includes(k))) ?? null
  );
}

function buildA2UIPayload(component: string, props: unknown) {
  return {
    // Simulates the A2UI stream envelope
    events: [
      {
        type: "ui_event",
        eventId: `evt_${Date.now()}`,
        component,
        data: props,
        // A2UI metadata fields
        agentId: "playground-agent-v1",
        sessionId: "demo",
        renderMode: "replace",
      },
    ],
  };
}

export async function POST(req: NextRequest) {
  const { messages } = await req.json() as { messages: { role: string; content: string }[] };
  const lastUserMsg = [...messages].reverse().find((m) => m.role === "user")?.content ?? "";

  // ── DEMO MODE ─────────────────────────────────────────────────────────────
  if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY && !process.env.OPENAI_API_KEY) {
    const scenario = pickDemoScenario(lastUserMsg);

    if (!scenario) {
      return NextResponse.json({
        text: "I'm in demo mode! Try asking about weather, stocks, sales data, or forms.",
        component: null,
      });
    }

    const a2uiPayload = buildA2UIPayload(scenario.component, scenario.props);

    return NextResponse.json({
      text: scenario.response,
      component: scenario.component,
      props: scenario.props,
      protocolPayload: a2uiPayload,
    });
  }

  // ── REAL MODE (Gemini / Google Generative AI) ─────────────────────────────
  // Uses Vercel AI SDK with the Google provider.
  // The model is instructed to emit A2UI events as function calls.
  const { createGoogleGenerativeAI } = await import("@ai-sdk/google");
  const { generateObject } = await import("ai");
  const { ComponentSelectorSchema, COMPONENT_CATALOG } = await import("@/lib/component-registry");

  const google = createGoogleGenerativeAI({
    apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY ?? process.env.OPENAI_API_KEY,
  });

  const result = await generateObject({
    model: google("gemini-1.5-flash"),
    schema: ComponentSelectorSchema,
    system: `You are a helpful AI assistant using the Google A2UI protocol to emit rich UI events.\n\n${COMPONENT_CATALOG}`,
    messages: messages as { role: "user" | "assistant"; content: string }[],
  });

  const sel = result.object;
  const a2uiPayload = sel.component === "none" ? null : buildA2UIPayload(sel.component, sel.props);

  return NextResponse.json({
    text: sel.component === "none" ? "Here you go!" : `Here's the ${sel.component}:`,
    component: sel.component === "none" ? null : sel.component,
    props: sel.component === "none" ? null : sel.props,
    protocolPayload: a2uiPayload,
  });
}

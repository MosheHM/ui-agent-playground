import { NextRequest, NextResponse } from "next/server";
import { DEMO_SCENARIOS } from "@/lib/mock-data";
import { COMPONENT_CATALOG } from "@/lib/component-registry";

// This route demonstrates the Classic Conditional Rendering approach.
// When OPENAI_API_KEY is set, it calls OpenAI with a component-catalog system prompt
// and parses the structured JSON response. Without a key it returns a pre-scripted
// demo response so the UI still works in development / playground mode.

function pickDemoScenario(userMsg: string) {
  const lower = userMsg.toLowerCase();
  const hit = DEMO_SCENARIOS.classic.find((s) =>
    s.keywords.some((k) => lower.includes(k))
  );
  return hit ?? null;
}

export async function POST(req: NextRequest) {
  const { messages } = await req.json() as { messages: { role: string; content: string }[] };
  const lastUserMsg = [...messages].reverse().find((m) => m.role === "user")?.content ?? "";

  // ── DEMO MODE (no API key) ────────────────────────────────────────────────
  if (!process.env.OPENAI_API_KEY) {
    const scenario = pickDemoScenario(lastUserMsg);

    if (!scenario) {
      return NextResponse.json({
        text: "I'm in demo mode! Try asking about weather, stocks, sales data, or onboarding forms.",
        component: null,
      });
    }

    return NextResponse.json({
      text: scenario.response,
      component: scenario.component,
      props: scenario.props,
      // Show what the LLM JSON would look like
      protocolPayload: { component: scenario.component, props: scenario.props },
    });
  }

  // ── REAL MODE (OpenAI) ────────────────────────────────────────────────────
  const { createOpenAI } = await import("@ai-sdk/openai");
  const { generateObject } = await import("ai");
  const { z } = await import("zod");
  const { ComponentSelectorSchema } = await import("@/lib/component-registry");

  const openai = createOpenAI({ apiKey: process.env.OPENAI_API_KEY });

  const result = await generateObject({
    model: openai("gpt-4o-mini"),
    schema: ComponentSelectorSchema,
    system: `You are a helpful AI assistant embedded in a UI playground.\n\n${COMPONENT_CATALOG}\n\nFor weather data, generate realistic mock data. For stocks, use the 5 most common US tech stocks with realistic prices. For analytics tables, make up realistic business data.`,
    messages: messages as { role: "user" | "assistant"; content: string }[],
  });

  const selection = result.object;

  return NextResponse.json({
    text:
      selection.component === "none"
        ? "Here you go!"
        : `Here's the ${selection.component} you requested:`,
    component: selection.component === "none" ? null : selection.component,
    props: selection.component === "none" ? null : selection.props,
    protocolPayload: selection,
  });
}

"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import { ChatWindow, Message } from "@/components/chat/ChatWindow";
import { ComponentRegistry } from "@/components/classic/ComponentRegistry";
import { ProtocolInspector } from "@/components/chat/ProtocolInspector";

const SUGGESTIONS = [
  "Show me the weather in Tokyo and London 🌏",
  "Display the top 5 tech stocks 📈",
  "Analyse Q1 sales data by region 📊",
  "Launch the enterprise onboarding form 📝",
];

export default function MCPDemoPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const sendMessage = useCallback(
    async (text: string) => {
      if (!text.trim() || isLoading) return;

      const userMsg: Message = {
        id: Date.now().toString(),
        role: "user",
        content: text,
      };

      const history = [...messages, { role: "user" as const, content: text }];
      setMessages((prev) => [...prev, userMsg]);
      setInput("");
      setIsLoading(true);

      try {
        const res = await fetch("/api/chat/mcp", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: history }),
        });
        const data = await res.json();

        const aiMsg: Message = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: data.text,
          ui: data.component ? (
            <div className="space-y-2 mt-1">
              <ComponentRegistry component={data.component} props={data.props} />
              {data.protocolPayload && (
                <ProtocolInspector
                  label={`tools/call → ${data.protocolPayload.params?.name}`}
                  data={data.protocolPayload}
                  protocol="MCP"
                />
              )}
            </div>
          ) : undefined,
        };

        setMessages((prev) => [...prev, aiMsg]);
      } catch (err) {
        console.error(err);
        setMessages((prev) => [
          ...prev,
          {
            id: (Date.now() + 2).toString(),
            role: "assistant",
            content: "Something went wrong. Please try again.",
          },
        ]);
      } finally {
        setIsLoading(false);
      }
    },
    [messages, isLoading]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col">
      <header className="border-b border-gray-800 px-6 py-4 flex items-center gap-4">
        <Link href="/" className="text-gray-400 hover:text-white text-sm transition-colors">
          ← Back
        </Link>
        <div>
          <h1 className="text-white font-bold flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-orange-500 inline-block" />
            MCP-Apps Technology
          </h1>
          <p className="text-gray-400 text-xs mt-0.5">
            AI model calls tools served by an MCP server; tool results contain the UI component payload.
          </p>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden max-w-6xl mx-auto w-full gap-6 p-6">
        <div className="flex-1 flex flex-col min-h-0">
          <ChatWindow
            messages={messages}
            isLoading={isLoading}
            input={input}
            onInputChange={setInput}
            onSubmit={handleSubmit}
            placeholder="e.g. Show me the weather in Tokyo and London"
          />
        </div>

        <aside className="w-72 shrink-0 flex flex-col gap-4">
          <div className="bg-gray-900 border border-gray-700 rounded-2xl p-4">
            <h2 className="text-white font-semibold text-sm mb-3">💡 Try these prompts</h2>
            <div className="space-y-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => sendMessage(s)}
                  disabled={isLoading}
                  className="w-full text-left text-xs text-gray-300 hover:text-white bg-gray-800 hover:bg-gray-700 rounded-lg px-3 py-2 transition-colors disabled:opacity-50"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-gray-900 border border-gray-700 rounded-2xl p-4">
            <h2 className="text-white font-semibold text-sm mb-2">🔧 How it works</h2>
            <ol className="text-xs text-gray-400 space-y-2 list-decimal list-inside">
              <li>An <strong className="text-orange-400">MCP server</strong> exposes tools like <code className="text-orange-400">render_weather_widget</code>.</li>
              <li>The AI model calls the tool with parameters.</li>
              <li>The MCP server returns a typed component payload.</li>
              <li>The front-end renders the corresponding React component.</li>
            </ol>
            <p className="text-xs text-gray-500 mt-3">
              Click the <span className="text-orange-400">[MCP]</span> badge to inspect the full JSON-RPC tool-call trace.
            </p>
          </div>

          <div className="bg-gray-900 border border-gray-700 rounded-2xl p-4">
            <h2 className="text-white font-semibold text-sm mb-2">📡 MCP Flow</h2>
            <pre className="text-[10px] text-gray-400 leading-relaxed overflow-x-auto">
{`User → Chat API
  → AI model
    → tools/call
      → MCP server
        → returns { component, props }
  → Chat API renders component`}
            </pre>
          </div>

          <div className="bg-gray-900 border border-orange-900/40 rounded-2xl p-4">
            <h2 className="text-orange-400 font-semibold text-sm mb-2">📦 Key packages</h2>
            <ul className="text-xs text-gray-400 space-y-1 font-mono">
              <li>@modelcontextprotocol/sdk</li>
              <li>ai (experimental_createMCPClient)</li>
              <li>@ai-sdk/openai</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}

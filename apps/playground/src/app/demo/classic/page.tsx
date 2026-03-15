"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import { ChatWindow, Message } from "@/components/chat/ChatWindow";
import { ComponentRegistry } from "@/components/classic/ComponentRegistry";
import { ProtocolInspector } from "@/components/chat/ProtocolInspector";

const SUGGESTIONS = [
  "Show me the weather forecast for Tokyo 🌤️",
  "Display the top 5 tech stocks 📈",
  "Analyse Q1 sales data by region 📊",
  "Launch the enterprise onboarding wizard 🚀",
];

export default function ClassicDemoPage() {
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

      const history = [
        ...messages,
        { role: "user" as const, content: text },
      ];

      setMessages((prev) => [...prev, userMsg]);
      setInput("");
      setIsLoading(true);

      try {
        const res = await fetch("/api/chat/classic", {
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
                  label={`component: "${data.component}"`}
                  data={data.protocolPayload}
                  protocol="Classic"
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
      {/* Top bar */}
      <header className="border-b border-gray-800 px-6 py-4 flex items-center gap-4">
        <Link href="/" className="text-gray-400 hover:text-white text-sm transition-colors">
          ← Back
        </Link>
        <div>
          <h1 className="text-white font-bold flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-green-500 inline-block" />
            Classic Conditional Rendering
          </h1>
          <p className="text-gray-400 text-xs mt-0.5">
            LLM receives a component catalog in the system prompt and returns structured JSON selecting a component.
          </p>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden max-w-6xl mx-auto w-full gap-6 p-6">
        {/* Left: chat */}
        <div className="flex-1 flex flex-col min-h-0">
          <ChatWindow
            messages={messages}
            isLoading={isLoading}
            input={input}
            onInputChange={setInput}
            onSubmit={handleSubmit}
            placeholder="e.g. Show me the weather in Tokyo"
          />
        </div>

        {/* Right: sidebar */}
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
              <li>System prompt includes a catalog of available components with their JSON schemas.</li>
              <li>User sends a message.</li>
              <li>LLM returns a JSON object: <code className="text-green-400">{"{ component, props }"}</code></li>
              <li>Front-end looks up <code className="text-green-400">component</code> in the registry and renders it with the given props.</li>
            </ol>
            <p className="text-xs text-gray-500 mt-3">
              Click the <span className="text-green-400">[Classic]</span> badge under any AI response to inspect the raw JSON payload.
            </p>
          </div>

          <div className="bg-gray-900 border border-green-900/40 rounded-2xl p-4">
            <h2 className="text-green-400 font-semibold text-sm mb-2">📦 Key packages</h2>
            <ul className="text-xs text-gray-400 space-y-1 font-mono">
              <li>ai (Vercel AI SDK)</li>
              <li>@ai-sdk/openai</li>
              <li>zod</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}

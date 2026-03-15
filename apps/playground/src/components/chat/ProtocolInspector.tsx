"use client";

import { useState } from "react";

interface ProtocolInspectorProps {
  label: string;
  data: unknown;
  protocol: "MCP" | "A2UI" | "Classic";
}

const PROTOCOL_COLORS = {
  MCP: "border-orange-500/40 bg-orange-950/30 text-orange-400",
  A2UI: "border-blue-500/40 bg-blue-950/30 text-blue-400",
  Classic: "border-green-500/40 bg-green-950/30 text-green-400",
};

export function ProtocolInspector({ label, data, protocol }: ProtocolInspectorProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className={`rounded-xl border ${PROTOCOL_COLORS[protocol]} text-xs mt-2`}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between px-3 py-2 font-mono font-medium"
      >
        <span>
          <span className="opacity-60">[{protocol}]</span> {label}
        </span>
        <span className="ml-2 opacity-60">{open ? "▲" : "▼"}</span>
      </button>
      {open && (
        <pre className="border-t border-current/20 px-3 py-2 overflow-x-auto text-[11px] leading-relaxed opacity-80 max-h-60">
          {JSON.stringify(data, null, 2)}
        </pre>
      )}
    </div>
  );
}

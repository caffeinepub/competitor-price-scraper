import { useEffect, useState } from "react";

interface Agent {
  name: string;
  status: "active" | "idle";
}

export function AgentStatusBar({ compact = false }: { compact?: boolean }) {
  const [agents, setAgents] = useState<Agent[]>([
    { name: "Scraper", status: "active" },
    { name: "Extraction", status: "active" },
    { name: "Normalization", status: "idle" },
    { name: "Analysis", status: "active" },
    { name: "Alert", status: "active" },
  ]);

  useEffect(() => {
    const interval = setInterval(() => {
      setAgents((prev) =>
        prev.map((a, i) =>
          i === 0
            ? { ...a, status: a.status === "active" ? "idle" : "active" }
            : a,
        ),
      );
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  if (compact) {
    return (
      <div className="flex flex-wrap gap-1.5 px-3 py-2">
        {agents.map((agent) => (
          <div
            key={agent.name}
            className="flex items-center gap-1 rounded-full px-2 py-0.5 text-xs"
            style={{
              background:
                agent.status === "active"
                  ? "oklch(0.3 0.06 262 / 0.6)"
                  : "oklch(0.28 0.01 255 / 0.6)",
              color:
                agent.status === "active"
                  ? "oklch(0.8 0.12 218)"
                  : "oklch(0.55 0.015 255)",
            }}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full flex-shrink-0 ${
                agent.status === "active" ? "agent-pulse" : ""
              }`}
              style={{
                background:
                  agent.status === "active"
                    ? "oklch(0.72 0.2 168)"
                    : "oklch(0.45 0.01 255)",
              }}
            />
            {agent.name}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="px-3 py-3">
      <p
        className="text-xs font-semibold uppercase tracking-wider mb-2"
        style={{ color: "oklch(0.5 0.015 255)" }}
      >
        Agent Status
      </p>
      <div className="flex flex-col gap-1.5">
        {agents.map((agent) => (
          <div
            key={agent.name}
            className="flex items-center justify-between rounded-md px-2.5 py-1.5"
            style={{
              background:
                agent.status === "active"
                  ? "oklch(0.27 0.05 262 / 0.5)"
                  : "oklch(0.25 0.01 255 / 0.4)",
            }}
          >
            <div className="flex items-center gap-2">
              <span
                className={`h-2 w-2 rounded-full flex-shrink-0 ${
                  agent.status === "active" ? "agent-pulse" : ""
                }`}
                style={{
                  background:
                    agent.status === "active"
                      ? "oklch(0.72 0.2 168)"
                      : "oklch(0.45 0.01 255)",
                  boxShadow:
                    agent.status === "active"
                      ? "0 0 6px oklch(0.72 0.2 168 / 0.7)"
                      : "none",
                }}
              />
              <span
                className="text-xs"
                style={{ color: "oklch(0.78 0.01 255)" }}
              >
                {agent.name} Agent
              </span>
            </div>
            <span
              className="text-xs font-medium"
              style={{
                color:
                  agent.status === "active"
                    ? "oklch(0.72 0.2 168)"
                    : "oklch(0.5 0.01 255)",
              }}
            >
              {agent.status === "active" ? "Active" : "Idle"}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

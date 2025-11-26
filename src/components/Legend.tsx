// src/components/Legend.tsx
"use client";

import React, { useMemo } from "react";
import { useServers } from "../hooks/useLatency";

/**
 * Legend - minimal, client-only component that reads servers via hook
 * and displays provider counts + latency color legend.
 * Kept intentionally simple to avoid any SSR/client mismatch.
 */

export default function Legend() {
  const servers = useServers();

  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const s of servers) {
      c[s.provider] = (c[s.provider] || 0) + 1;
    }
    return c;
  }, [servers]);

  return (
    <div className="panel" style={{ width: "100%" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ fontWeight: 700 }}>Legend</div>
        <div style={{ color: "var(--muted)", fontSize: 12 }}>Servers: {servers.length}</div>
      </div>

      <div style={{ marginTop: 12 }}>
        <div className="legend-item">
          <div className="legend-dot" style={{ background: "#FB923C" }} /> AWS {counts["AWS"] ? <span style={{ marginLeft: 8, color: "var(--muted)" }}>{counts["AWS"]}</span> : null}
        </div>
        <div className="legend-item">
          <div className="legend-dot" style={{ background: "#38BDF8" }} /> GCP {counts["GCP"] ? <span style={{ marginLeft: 8, color: "var(--muted)" }}>{counts["GCP"]}</span> : null}
        </div>
        <div className="legend-item">
          <div className="legend-dot" style={{ background: "#6366F1" }} /> Azure {counts["Azure"] ? <span style={{ marginLeft: 8, color: "var(--muted)" }}>{counts["Azure"]}</span> : null}
        </div>

        <div style={{ marginTop: 12, color: "var(--muted)", fontSize: 13 }}>
          <div style={{ marginBottom: 6 }}>Latency color</div>
          <div style={{ display: "flex", gap: 12 }}>
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <div style={{ width: 12, height: 12, borderRadius: 6, background: "#16a34a" }} /> <div className="muted">Low</div>
            </div>
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <div style={{ width: 12, height: 12, borderRadius: 6, background: "#f59e0b" }} /> <div className="muted">Medium</div>
            </div>
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <div style={{ width: 12, height: 12, borderRadius: 6, background: "#ef4444" }} /> <div className="muted">High</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

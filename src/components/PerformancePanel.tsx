// src/components/PerformancePanel.tsx
"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRealtimeLatency } from "../hooks/useLatency";

/**
 * Robust PerformancePanel:
 * - Renders deterministic placeholders on the server (avoid hydration mismatch)
 * - Shows live stats only after client mount
 * - Logs samples for debugging
 */

export default function PerformancePanel() {
  const { samples } = useRealtimeLatency();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // Mark mounted only on client — ensures SSR output is identical to initial client DOM
    setMounted(true);
  }, []);

  // Debug: logs samples on the client after mount
  useEffect(() => {
    if (mounted) {
      // eslint-disable-next-line no-console
      console.debug("[PerformancePanel] samples (preview):", samples?.slice?.(0, 8) ?? samples);
    }
  }, [samples, mounted]);

  const stats = useMemo(() => {
    if (!samples || !samples.length) return { count: 0, min: 0, avg: 0, max: 0 };
    const vals = samples.map((s) => (typeof s.latencyMs === "number" ? s.latencyMs : 0));
    const min = Math.min(...vals);
    const max = Math.max(...vals);
    const avg = Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
    return { count: vals.length, min, avg, max };
  }, [samples]);

  // ---------- Server/initial-client output: placeholders ----------
  if (!mounted) {
    return (
      <div className="panel" style={{ width: "100%" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ fontWeight: 700 }}>Performance</div>
          <div style={{ color: "var(--muted)", fontSize: 13 }}>waiting</div>
        </div>

        <div style={{ marginTop: 10, display: "flex", justifyContent: "space-between", color: "var(--muted)" }}>
          <div>Min: --</div>
          <div>Avg: --</div>
          <div>Max: --</div>
        </div>

        <div style={{ marginTop: 10, color: "var(--muted)", fontSize: 13 }}>
          FPS (approx): --
        </div>
      </div>
    );
  }

  // ---------- Client-only (after mount): live values ----------
  return (
    <div className="panel" style={{ width: "100%" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ fontWeight: 700 }}>Performance</div>
        <div style={{ color: "var(--muted)", fontSize: 13 }}>
          {stats.count ? `${stats.count} samples` : "waiting"}
        </div>
      </div>

      <div style={{ marginTop: 10, display: "flex", justifyContent: "space-between", color: "var(--muted)" }}>
        <div>Min: {stats.count ? `${stats.min} ms` : "--"}</div>
        <div>Avg: {stats.count ? `${stats.avg} ms` : "--"}</div>
        <div>Max: {stats.count ? `${stats.max} ms` : "--"}</div>
      </div>

      <div style={{ marginTop: 10, color: "var(--muted)", fontSize: 13 }}>
        FPS (approx): --
      </div>
    </div>
  );
}

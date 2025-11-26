// src/components/LatencyChart.tsx
"use client";

import React, { useEffect, useMemo, useState } from "react";
import { getHistoricalForPair } from "../hooks/useLatency";

type Props = { selectedPair?: { from: string; to: string } | null };

function computeStats(data: { ts: number; v: number }[]) {
  if (!data || !data.length) return { min: 0, max: 0, avg: 0 };
  const vals = data.map((d) => d.v);
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  const avg = Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
  return { min, max, avg };
}

function Sparkline({
  data,
  width = 300,
  height = 90,
}: {
  data: number[];
  width?: number;
  height?: number;
}) {
  if (!data || data.length === 0) return null;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = Math.max(1, max - min);
  const step = width / Math.max(1, data.length - 1);

  const points = data.map((v, i) => {
    const x = i * step;
    const y = height - ((v - min) / range) * height;
    return `${x},${y}`;
  });

  return (
    <svg
      width="100%"
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      style={{ display: "block" }}
    >
      <polyline
        fill="none"
        stroke="#60a5fa"
        strokeWidth={2}
        points={points.join(" ")}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function LatencyChart({ selectedPair }: Props) {
  const [range, setRange] = useState<"1h" | "24h" | "7d" | "30d">("1h");
  const [series, setSeries] = useState<{ ts: number; v: number }[]>([]);
  const [loading, setLoading] = useState(false);

  // Load / reload historical data when pair or range changes
  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      try {
        // no pair selected → just clear
        if (!selectedPair) {
          if (!cancelled) {
            setSeries([]);
          }
          return;
        }

        const data = await getHistoricalForPair(
          selectedPair.from,
          selectedPair.to,
          range
        );
        if (cancelled) return;

        setSeries(data.map((d) => ({ ts: d.ts, v: d.latencyMs })));
      } catch (err) {
        console.error("Failed to load historical latency", err);
        if (!cancelled) {
          setSeries([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [selectedPair, range]);

  // ✅ Always called, every render, after useState/useEffect
  const stats = useMemo(() => computeStats(series), [series]);
  const flat = series.map((s) => s.v);

  return (
    <div className="panel" style={{ width: "100%" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div style={{ fontWeight: 700 }}>Latency (historical)</div>
        <div style={{ display: "flex", gap: 6 }}>
          {(["1h", "24h", "7d", "30d"] as const).map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              style={{
                padding: "6px 8px",
                borderRadius: 8,
                border:
                  r === range
                    ? "1px solid rgba(255,255,255,0.12)"
                    : "1px solid rgba(255,255,255,0.06)",
                background:
                  r === range
                    ? "linear-gradient(90deg,#06b6d4,#0ea5e9)"
                    : "transparent",
                color: r === range ? "#fff" : "var(--fg)",
                cursor: "pointer",
                fontSize: 12,
              }}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <div style={{ marginTop: 12 }}>
        {loading ? (
          <div style={{ color: "var(--muted)" }}>Loading historical data…</div>
        ) : !selectedPair ? (
          <div style={{ color: "var(--muted)" }}>
            Select a connection on the globe to view historical latency.
          </div>
        ) : series.length ? (
          <>
            <div style={{ width: "100%", height: 90 }}>
              <Sparkline data={flat} width={300} height={90} />
            </div>
            <div
              style={{
                marginTop: 12,
                display: "flex",
                justifyContent: "space-between",
                color: "var(--muted)",
              }}
            >
              <div>Min: {stats.min} ms</div>
              <div>Avg: {stats.avg} ms</div>
              <div>Max: {stats.max} ms</div>
            </div>
          </>
        ) : (
          <div style={{ color: "var(--muted)" }}>
            No historical data available for the selected pair.
          </div>
        )}
      </div>
    </div>
  );
}

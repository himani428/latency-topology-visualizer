// src/app/page.tsx
"use client";

import React, { useState, useCallback } from "react";
import Header from "../components/Header";
import ControlPanel, { Filters } from "../components/ControlPanel";
import Legend from "../components/Legend";
import LatencyChart from "../components/LatencyChart";
import GlobeScene from "../components/GlobeScene";
import PerformancePanel from "../components/PerformancePanel";
import { useServers, useRealtimeLatency } from "../hooks/useLatency";
import type { ServerInfo, LatencySample } from "../types";

export default function Page() {
  const servers: ServerInfo[] = useServers();
  const { samples } = useRealtimeLatency();

  const [selectedPair, setSelectedPair] = useState<{ from: string; to: string } | null>(null);
  const [filters, setFilters] = useState<Filters>({
    query: "",
    providers: [],
    layers: { realtime: true, historical: true, regions: true, heatmap: false },
    latencyRange: 1000,
  });

  const onFilterChange = useCallback((f: Filters) => {
    setFilters(f);
  }, []);

  const handleExport = useCallback(() => {
    if (!samples || !samples.length) {
      alert("No realtime samples available to export yet.");
      return;
    }

    const exportedAt = new Date().toISOString();
    const header = "fromId,fromName,toId,toName,latencyMs,exportedAt\n";
    const lines: string[] = [];

    samples.forEach((s: LatencySample) => {
      const from = servers.find((x) => x.id === s.from);
      const to = servers.find((x) => x.id === s.to);
      const fromName = from ? `${from.exchange} (${from.provider})` : s.from;
      const toName = to ? `${to.exchange} (${to.provider})` : s.to;
      lines.push(`${s.from},${fromName},${s.to},${toName},${s.latencyMs},${exportedAt}`);
    });

    const csv = header + lines.join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "latency-export.csv";
    a.click();
    URL.revokeObjectURL(url);
  }, [samples, servers]);

  return (
    <>
      <div className="header-row">
        <Header />
      </div>

      <div className="app-grid">
        <div className="left-col">
          <div className="col-stack">
            <ControlPanel onFilterChange={onFilterChange} initial={filters} onExport={handleExport} />
            <PerformancePanel />
          </div>
        </div>

        <div className="center-col">
          <div className="canvas-card">
            <GlobeScene
              onSelectPair={(p) => setSelectedPair(p)}
              filters={filters}
            />
          </div>
        </div>

        <div className="right-col">
          <div className="col-stack right-stack">
            <div className="panel w-72">
              <Legend />
            </div>
            <div className="panel w-72">
              <LatencyChart selectedPair={selectedPair || undefined} />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

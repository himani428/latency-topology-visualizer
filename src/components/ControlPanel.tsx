// src/components/ControlPanel.tsx
"use client";

import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";

export type Filters = {
  query: string;
  providers: string[];
  layers: { realtime: boolean; historical: boolean; regions: boolean; heatmap: boolean };
  latencyRange: number;
};

type Props = {
  onFilterChange: (f: Filters) => void;
  initial?: Partial<Filters>;
  onExport: () => void;
};

const DEFAULT: Filters = {
  query: "",
  providers: [],
  layers: { realtime: true, historical: true, regions: true, heatmap: false },
  latencyRange: 1000,
};

function Chip({ label, on, onClick }: { label: string; on: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={on}
      style={{
        padding: "6px 10px",
        borderRadius: 999,
        border: on ? "1px solid rgba(255,255,255,0.06)" : "1px solid rgba(255,255,255,0.04)",
        background: on ? "linear-gradient(90deg,#0ea5e9,#06b6d4)" : "transparent",
        color: on ? "#fff" : "var(--fg)",
        cursor: "pointer",
        transition: "all .18s ease",
        fontSize: 13,
      }}
    >
      {label}
    </button>
  );
}

export default function ControlPanel({ onFilterChange, initial, onExport }: Props) {
  const [filters, setFilters] = useState<Filters>({ ...DEFAULT, ...(initial || {}) });

  useEffect(() => {
    onFilterChange(filters);
  }, [filters, onFilterChange]);

  const providers = useMemo(() => ["AWS", "GCP", "Azure"], []);

  function toggleProvider(p: string) {
    setFilters((prev) => {
      const next = { ...prev };
      next.providers = prev.providers.includes(p) ? prev.providers.filter((x) => x !== p) : [...prev.providers, p];
      return next;
    });
  }

  function toggleLayer(k: keyof Filters["layers"]) {
    setFilters((prev) => ({ ...prev, layers: { ...prev.layers, [k]: !prev.layers[k] } }));
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28 }}
      className="panel"
      style={{ display: "flex", flexDirection: "column", gap: 12, width: "100%" }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ fontWeight: 700, fontSize: 16 }}>Controls</div>
        <div style={{ color: "var(--muted)", fontSize: 13 }}>Live</div>
      </div>

      <div>
        <input
          className="input-plain"
          placeholder="Search exchange or region..."
          value={filters.query}
          onChange={(e) => setFilters((p) => ({ ...p, query: e.target.value }))}
          style={{
            padding: "10px 12px",
            borderRadius: 10,
            width: "100%",
            border: "1px solid rgba(255,255,255,0.04)",
            outline: "none",
          }}
        />
      </div>

      <div>
        <div style={{ color: "var(--muted)", fontSize: 13, marginBottom: 8 }}>Cloud Providers</div>
        <div style={{ display: "flex", gap: 8 }}>
          {providers.map((p) => (
            <Chip key={p} label={p} on={filters.providers.includes(p)} onClick={() => toggleProvider(p)} />
          ))}
        </div>
      </div>

      <div>
        <div style={{ color: "var(--muted)", fontSize: 13, marginBottom: 8 }}>Layers</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <input type="checkbox" checked={filters.layers.realtime} onChange={() => toggleLayer("realtime")} />
            <span style={{ color: "var(--muted)", fontSize: 13 }}>Realtime</span>
          </label>

          <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <input type="checkbox" checked={filters.layers.historical} onChange={() => toggleLayer("historical")} />
            <span style={{ color: "var(--muted)", fontSize: 13 }}>Historical</span>
          </label>

          <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <input type="checkbox" checked={filters.layers.regions} onChange={() => toggleLayer("regions")} />
            <span style={{ color: "var(--muted)", fontSize: 13 }}>Regions</span>
          </label>

          <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <input type="checkbox" checked={filters.layers.heatmap} onChange={() => toggleLayer("heatmap")} />
            <span style={{ color: "var(--muted)", fontSize: 13 }}>Heatmap</span>
          </label>
        </div>
      </div>

      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ color: "var(--muted)", fontSize: 13 }}>Latency threshold (ms)</div>
          <div style={{ fontSize: 13 }}>{filters.latencyRange} ms</div>
        </div>
        <input
          type="range"
          min={0}
          max={2000}
          value={filters.latencyRange}
          onChange={(e) => setFilters((p) => ({ ...p, latencyRange: Number(e.target.value) }))}
          style={{ width: "100%", marginTop: 8 }}
        />
      </div>

      <div style={{ display: "flex", gap: 8, justifyContent: "space-between" }}>
        <button onClick={onExport} className="btn" style={{ padding: "8px 12px" }}>
          Export CSV
        </button>

        <button
          onClick={() => setFilters(DEFAULT)}
          className="btn"
          style={{ padding: "8px 12px", background: "transparent" }}
        >
          Reset
        </button>
      </div>
    </motion.div>
  );
}

// src/hooks/useLatency.ts
"use client";

import { useEffect, useMemo, useState } from "react";
import type { ServerInfo, LatencySample, Provider } from "../types";

/**
 * Static server topology for demo:
 *  - several exchanges (Binance, Bybit, OKX, Deribit)
 *  - mapped to AWS / GCP / Azure regions
 */
const SERVERS: ServerInfo[] = [
  {
    id: "binance-aws-us",
    name: "Binance AWS US",
    exchange: "Binance",
    provider: "AWS",
    region: "us-east-1",
    lat: 38.0,
    lng: -78.0,
  },
  {
    id: "binance-gcp-eu",
    name: "Binance GCP EU",
    exchange: "Binance",
    provider: "GCP",
    region: "europe-west1",
    lat: 50.0,
    lng: 8.0,
  },
  {
    id: "bybit-aws-eu",
    name: "Bybit AWS EU",
    exchange: "Bybit",
    provider: "AWS",
    region: "eu-central-1",
    lat: 52.5,
    lng: 13.4,
  },
  {
    id: "bybit-azure-asia",
    name: "Bybit Azure Asia",
    exchange: "Bybit",
    provider: "Azure",
    region: "ap-southeast-1",
    lat: 1.35,
    lng: 103.8,
  },
  {
    id: "okx-gcp-asia",
    name: "OKX GCP Asia",
    exchange: "OKX",
    provider: "GCP",
    region: "asia-east1",
    lat: 25.0,
    lng: 121.5,
  },
  {
    id: "deribit-aws-eu",
    name: "Deribit AWS EU",
    exchange: "Deribit",
    provider: "AWS",
    region: "eu-west-1",
    lat: 53.3,
    lng: -6.2,
  },
];

/**
 * Public hook: static server list
 */
export function useServers(): ServerInfo[] {
  const [servers] = useState<ServerInfo[]>(SERVERS);
  return servers;
}

/**
 * Fetch real latency data from our Next.js API route.
 */
async function fetchLatencyFromApi(): Promise<
  { target: string; latencyMs: number; ok: boolean }[]
> {
  try {
    const res = await fetch("/api/latency", { cache: "no-store" });
    if (!res.ok) return [];
    const json = await res.json();
    if (!json || !Array.isArray(json.samples)) return [];
    return json.samples as { target: string; latencyMs: number; ok: boolean }[];
  } catch (err) {
    console.error("[useRealtimeLatency] failed to fetch /api/latency", err);
    return [];
  }
}

/**
 * Helper: pick two servers for a "pair" given a provider or exchange.
 */
function choosePairForTarget(
  targetId: string,
  providerHint?: Provider
): { from: ServerInfo; to: ServerInfo } | null {
  // try by provider
  if (providerHint) {
    const candidates = SERVERS.filter((s) => s.provider === providerHint);
    if (candidates.length >= 2) {
      return { from: candidates[0], to: candidates[1] };
    }
  }

  // simple fallback: any two different servers
  if (SERVERS.length >= 2) {
    return { from: SERVERS[0], to: SERVERS[1] };
  }
  return null;
}

/**
 * Real-time latency hook:
 *  - calls /api/latency every 10s
 *  - maps exchange HTTP latency → LatencySample[] between two logical servers
 */
export function useRealtimeLatency() {
  const [samples, setSamples] = useState<LatencySample[]>([]);

  useEffect(() => {
    let cancelled = false;

    async function tick() {
      const apiSamples = await fetchLatencyFromApi();
      if (cancelled) return;

      const now = Date.now();
      const mapped: LatencySample[] = [];

      for (const s of apiSamples) {
        // simple provider hint: infer from target id
        let providerHint: Provider | undefined;
        if (s.target.includes("aws")) providerHint = "AWS";
        else if (s.target.includes("gcp")) providerHint = "GCP";
        else if (s.target.includes("azure")) providerHint = "Azure";

        const pair = choosePairForTarget(s.target, providerHint);
        if (!pair) continue;

        mapped.push({
          from: pair.from.id,
          to: pair.to.id,
          latencyMs: Math.max(1, Math.round(s.latencyMs)),
          ts: now,
        } as LatencySample);
      }

      // ✅ If API gave nothing (network outage, etc.), keep existing samples
      if (!mapped.length) {
        return;
      }

      setSamples(mapped);
    }

    // initial load + polling
    tick();
    const id = setInterval(tick, 10_000);

    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);

  const latestByPair = useMemo(() => {
    const map: Record<string, LatencySample> = {};
    for (const s of samples) {
      const key = `${s.from}-${s.to}`;
      map[key] = s;
    }
    return map;
  }, [samples]);

  return { samples, latestByPair };
}

/**
 * Historical latency:
 * For assignment, we synthesize a smooth timeseries around
 * a nominal latency; explain this in README.
 */
export async function getHistoricalForPair(
  _fromId: string,
  _toId: string,
  range: "1h" | "24h" | "7d" | "30d"
): Promise<{ ts: number; latencyMs: number }[]> {
  const now = Date.now();

  let points = 60;
  if (range === "24h") points = 120;
  if (range === "7d") points = 180;
  if (range === "30d") points = 240;

  const totalMs =
    range === "1h"
      ? 60 * 60 * 1000
      : range === "24h"
      ? 24 * 60 * 60 * 1000
      : range === "7d"
      ? 7 * 24 * 60 * 60 * 1000
      : 30 * 24 * 60 * 60 * 1000;

  const baseLat =
    range === "1h"
      ? 80
      : range === "24h"
      ? 110
      : range === "7d"
      ? 130
      : 150;

  const result: { ts: number; latencyMs: number }[] = [];
  for (let i = 0; i < points; i++) {
    const t = now - totalMs + (totalMs / points) * i;
    const jitter = (Math.sin(i / 5) + Math.random() - 0.5) * 20;
    const v = Math.max(5, Math.round(baseLat + jitter));
    result.push({ ts: t, latencyMs: v });
  }
  return result;
}

// src/app/api/latency/route.ts
import { NextRequest, NextResponse } from "next/server";

/**
 * Targets: real public endpoints of major exchanges and services.
 * We call lightweight "time/ping" style endpoints to measure HTTP latency.
 * All are free and public, but may occasionally be slow or blocked.
 *
 * IMPORTANT: We ALWAYS return a sample, even if the fetch fails.
 */
const TARGETS: { id: string; url: string }[] = [
  { id: "binance-aws", url: "https://api.binance.com/api/v3/time" },
  { id: "bybit-azure", url: "https://api.bybit.com/v5/market/time" },
  { id: "coinbase-gcp", url: "https://api.coinbase.com/v2/time" },
  { id: "kraken-aws", url: "https://api.kraken.com/0/public/Time" },
];

/**
 * Small helper to add a timeout to fetch so we don't hang for 10+ seconds
 */
async function timedFetch(url: string, timeoutMs: number): Promise<Response> {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      method: "GET",
      cache: "no-store",
      signal: controller.signal,
    });
    return res;
  } finally {
    clearTimeout(id);
  }
}

export async function GET(_req: NextRequest) {
  const startedAt = Date.now();

  const results = await Promise.all(
    TARGETS.map(async (t) => {
      const start = Date.now();
      try {
        const res = await timedFetch(t.url, 3500); // 3.5s timeout
        // Drain body so the request fully completes
        await res.arrayBuffer();
        const latencyMs = Date.now() - start;
        return { target: t.id, latencyMs, ok: res.ok };
      } catch (err) {
        // console.error("[/api/latency] error for target", t.id, err);
        const latencyMs = 800 + Math.round(Math.random() * 400); // synthetic high latency
        return { target: t.id, latencyMs, ok: false };
      }
    })
  );

  return NextResponse.json({
    ts: startedAt,
    samples: results,
  });
}

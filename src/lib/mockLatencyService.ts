// src/lib/mockLatencyService.ts
import { ServerInfo, LatencySample, HistoricalSeriesPoint } from "../types";

// Static server list (example major exchanges + cloud provider info)
export const SERVERS: ServerInfo[] = [
  { id: "binance-us", exchange: "Binance", name: "Binance NY", provider: "AWS", lat: 40.7128, lng: -74.0060, region: "us-east-1" },
  { id: "binance-eu", exchange: "Binance", name: "Binance EU", provider: "GCP", lat: 50.1109, lng: 8.6821, region: "europe-west1" },
  { id: "bybit", exchange: "Bybit", name: "Bybit SG", provider: "Azure", lat: 1.3521, lng: 103.8198, region: "asia-southeast2" },
  { id: "deribit", exchange: "Deribit", name: "Deribit NL", provider: "AWS", lat: 52.3676, lng: 4.9041, region: "eu-west-1" },
  { id: "okx", exchange: "OKX", name: "OKX HK", provider: "GCP", lat: 22.3964, lng: 114.1095, region: "asia-east1" },
  // add more as needed
];

// Utility - get random latency based on distance and random noise
function computeLatency(a: ServerInfo, b: ServerInfo) {
  const R = 6371;
  const toRad = (deg:number) => deg * Math.PI / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat), lat2 = toRad(b.lat);
  const sinDLat = Math.sin(dLat/2), sinDLon = Math.sin(dLon/2);
  const hav = sinDLat*sinDLat + Math.cos(lat1)*Math.cos(lat2)*sinDLon*sinDLon;
  const c = 2 * Math.atan2(Math.sqrt(hav), Math.sqrt(1-hav));
  const dist = R * c; // km
  const baseMs = 0.6 * dist + 30; // base propagation + overhead
  const jitter = (Math.random() - 0.5) * 40;
  return Math.max(5, Math.round(baseMs + jitter));
}

// Generate real-time samples for demo; every call returns snapshot of samples
export function generateRealtimeSamples(): LatencySample[] {
  const samples: LatencySample[] = [];
  for (let i=0;i<SERVERS.length;i++) {
    for (let j=i+1;j<SERVERS.length;j++) {
      const from = SERVERS[i], to = SERVERS[j];
      const latencyMs = computeLatency(from, to);
      samples.push({ from: from.id, to: to.id, latencyMs, ts: Date.now() });
    }
  }
  // shuffle and return subset to mimic active flows
  samples.sort(() => Math.random()-0.5);
  return samples.slice(0, Math.min(samples.length, 20));
}

// Historical generator - returns evenly spaced points for a pair
export function getHistoricalForPair(fromId: string, toId: string, minutes: number = 60): HistoricalSeriesPoint[] {
  const points: HistoricalSeriesPoint[] = [];
  const now = Date.now();
  const steps = Math.min(200, Math.max(12, Math.floor(minutes)));
  for (let i = steps; i >= 0; i--) {
    const ts = now - i * (minutes*60*1000 / steps);
    // base latency derived from static servers if available
    const a = SERVERS.find(s => s.id === fromId);
    const b = SERVERS.find(s => s.id === toId);
    const base = a && b ? computeLatency(a,b) : 80;
    const noise = Math.sin(ts/60000 + (a?.id.length||0)) * 8 + (Math.random()-0.5)*20;
    const val = Math.max(5, Math.round(base + noise));
    points.push({ ts, latencyMs: val });
  }
  return points;
}

export function getServers(): ServerInfo[] {
  return SERVERS;
}
